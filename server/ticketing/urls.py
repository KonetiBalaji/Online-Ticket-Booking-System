from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path("auth/register", views.RegisterView.as_view(), name="register"),
    path("auth/login", views.LoginView.as_view(), name="login"),
    path("auth/refresh", TokenRefreshView.as_view(), name="token_refresh"),
    path("auth/me", views.MeView.as_view(), name="me"),

    path("events", views.EventListCreateView.as_view(), name="events"),
    path("events/<str:event_id>", views.EventDetailView.as_view(), name="event-detail"),

    path("bookings", views.BookingListCreateView.as_view(), name="bookings"),
    path("bookings/<str:booking_id>", views.BookingDetailView.as_view(), name="booking-detail"),
    path("bookings/<str:booking_id>/qr", views.BookingQRView.as_view(), name="booking-qr"),
]


