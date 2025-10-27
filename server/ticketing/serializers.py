from rest_framework_mongoengine import serializers
from .models import User, Event, Booking, Seat


class SeatEmbeddedSerializer(serializers.EmbeddedDocumentSerializer):
    class Meta:
        model = Seat
        fields = ("section", "row", "number", "price", "is_available")


class UserSerializer(serializers.DocumentSerializer):
    class Meta:
        model = User
        fields = ("id", "email", "name", "created_at")


class EventSerializer(serializers.DocumentSerializer):
    seats = SeatEmbeddedSerializer(many=True)

    class Meta:
        model = Event
        fields = (
            "id",
            "name",
            "description",
            "date_time",
            "venue",
            "base_price",
            "tags",
            "seats",
            "created_at",
        )


class BookingSerializer(serializers.DocumentSerializer):
    seats = SeatEmbeddedSerializer(many=True)
    user = UserSerializer(read_only=True)
    event_name = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = (
            "id",
            "user",
            "event",
            "event_name",
            "seats",
            "status",
            "total_amount",
            "qr_token",
            "created_at",
        )
        read_only_fields = ("status", "total_amount", "qr_token")

    def get_event_name(self, obj):
        try:
            return getattr(obj.event, "name", None)
        except Exception:
            return None

