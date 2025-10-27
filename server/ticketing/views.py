from uuid import uuid4
import base64
from io import BytesIO
from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User, Event, Booking, Seat
from .serializers import UserSerializer, EventSerializer, BookingSerializer, SeatEmbeddedSerializer
from .auth import RegisterSerializer, LoginSerializer
import qrcode


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        # Issue tokens with user_id claim consumable by our custom auth
        dummy = type("DUser", (), {"id": str(user.id), "pk": str(user.id)})()
        refresh = RefreshToken.for_user(dummy)
        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh)
        })


class TokenRefreshViewProxy(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        # SimpleJWT requires its own view; to avoid extra import complexity here,
        # expect frontend to call /api/auth/login again when near expiry. Optionally,
        # you can wire rest_framework_simplejwt.views.TokenRefreshView.
        return Response({"detail": "Use login to obtain a fresh token."}, status=200)


class MeView(APIView):
    def get(self, request):
        user_id = getattr(request.user, "id", None)
        if not user_id:
            return Response({"detail": "Unauthorized"}, status=401)
        user = User.objects(id=str(user_id)).first()
        if not user:
            return Response({"detail": "Unauthorized"}, status=401)
        return Response(UserSerializer(user).data)


class EventListCreateView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        search = request.query_params.get("search", "").strip()
        sort_by = request.query_params.get("sortBy", "date_time")
        sort_dir = request.query_params.get("sortDir", "asc")
        page = int(request.query_params.get("page", 1))
        page_size = int(request.query_params.get("pageSize", 10))

        qs = Event.objects
        if search:
            qs = qs.filter(__raw__={
                "$or": [
                    {"name": {"$regex": search, "$options": "i"}},
                    {"venue": {"$regex": search, "$options": "i"}},
                    {"tags": {"$elemMatch": {"$regex": search, "$options": "i"}}},
                ]
            })

        sort_key = f"{'-' if sort_dir == 'desc' else ''}{sort_by}"
        qs = qs.order_by(sort_key)

        total = qs.count()
        start = (page - 1) * page_size
        items = list(qs.skip(start).limit(page_size))

        return Response({
            "items": EventSerializer(items, many=True).data,
            "total": total,
            "page": page,
            "pageSize": page_size,
        })

    def post(self, request):
        serializer = EventSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        event = Event(**serializer.validated_data)
        event.save()
        return Response(EventSerializer(event).data, status=201)


class EventDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get_object(self, event_id):
        return Event.objects(id=event_id).first()

    def get(self, request, event_id):
        event = self.get_object(event_id)
        if not event:
            return Response({"detail": "Not found"}, status=404)
        return Response(EventSerializer(event).data)

    def put(self, request, event_id):
        event = self.get_object(event_id)
        if not event:
            return Response({"detail": "Not found"}, status=404)
        serializer = EventSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        for k, v in serializer.validated_data.items():
            setattr(event, k, v)
        event.save()
        return Response(EventSerializer(event).data)

    def delete(self, request, event_id):
        event = self.get_object(event_id)
        if not event:
            return Response({"detail": "Not found"}, status=404)
        event.delete()
        return Response(status=204)


class BookingListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_user(self, request):
        # SimpleJWT provides user id in token's user field; we attached a dummy user.
        user_id = request.user.id if hasattr(request.user, "id") else None
        if not user_id:
            return None
        return User.objects(id=str(user_id)).first()

    def get(self, request):
        user = self.get_user(request)
        if not user:
            return Response({"detail": "Unauthorized"}, status=401)
        page = int(request.query_params.get("page", 1))
        page_size = int(request.query_params.get("pageSize", 10))
        qs = Booking.objects(user=user).order_by("-created_at")
        total = qs.count()
        start = (page - 1) * page_size
        items = list(qs.skip(start).limit(page_size))
        return Response({
            "items": BookingSerializer(items, many=True).data,
            "total": total,
            "page": page,
            "pageSize": page_size,
        })

    def post(self, request):
        user = self.get_user(request)
        if not user:
            return Response({"detail": "Unauthorized"}, status=401)
        event_id = request.data.get("eventId")
        selected_seats = request.data.get("seats", [])
        event = Event.objects(id=event_id).first()
        if not event:
            return Response({"detail": "Event not found"}, status=404)

        # Validate and mark seats unavailable
        seat_serializer = SeatEmbeddedSerializer(data=selected_seats, many=True)
        seat_serializer.is_valid(raise_exception=True)
        seats_to_book = seat_serializer.validated_data

        # Check availability
        event_seats = event.seats or []
        seat_map = {(s.section, s.row, s.number): s for s in event_seats}
        for s in seats_to_book:
            key = (s["section"], s["row"], s["number"])
            if key not in seat_map or not seat_map[key].is_available:
                return Response({"detail": "One or more seats unavailable"}, status=400)

        # Mark unavailable and compute total
        total_amount = 0
        for s in seats_to_book:
            key = (s["section"], s["row"], s["number"])
            seat = seat_map[key]
            seat.is_available = False
            total_amount += float(s.get("price") or event.base_price)

        event.seats = list(seat_map.values())
        event.save()

        booking = Booking(
            user=user,
            event=event,
            seats=[Seat(**s) for s in seats_to_book],
            total_amount=total_amount,
            qr_token=str(uuid4()),
        )
        booking.save()
        return Response(BookingSerializer(booking).data, status=201)


class BookingDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, booking_id):
        booking = Booking.objects(id=booking_id).first()
        if not booking:
            return Response({"detail": "Not found"}, status=404)
        return Response(BookingSerializer(booking).data)


class BookingQRView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, booking_id):
        booking = Booking.objects(id=booking_id).first()
        if not booking:
            return Response({"detail": "Not found"}, status=404)
        payload = {"bookingId": str(booking.id), "token": booking.qr_token}
        img = qrcode.make(str(payload))
        buf = BytesIO()
        img.save(buf, format="PNG")
        b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
        return Response({"image": f"data:image/png;base64,{b64}"})


