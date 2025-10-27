from mongoengine import (
    Document,
    EmbeddedDocument,
    StringField,
    EmailField,
    DateTimeField,
    BooleanField,
    DecimalField,
    IntField,
    ListField,
    EmbeddedDocumentField,
    ReferenceField,
)
from datetime import datetime


class User(Document):
    email = EmailField(required=True, unique=True)
    name = StringField(required=True)
    password_hash = StringField(required=True)
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {"collection": "users"}


class Seat(EmbeddedDocument):
    section = StringField(required=True)
    row = IntField(required=True)
    number = IntField(required=True)
    price = DecimalField(min_value=0, precision=2, required=True)
    is_available = BooleanField(default=True)


class Event(Document):
    name = StringField(required=True)
    description = StringField()
    date_time = DateTimeField(required=True)
    venue = StringField(required=True)
    base_price = DecimalField(min_value=0, precision=2, required=True)
    tags = ListField(StringField())
    seats = ListField(EmbeddedDocumentField(Seat))
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {"collection": "events"}


class Booking(Document):
    STATUS_CONFIRMED = "CONFIRMED"
    STATUS_CANCELLED = "CANCELLED"

    user = ReferenceField(User, required=True)
    event = ReferenceField(Event, required=True)
    seats = ListField(EmbeddedDocumentField(Seat))
    status = StringField(choices=[STATUS_CONFIRMED, STATUS_CANCELLED], default=STATUS_CONFIRMED)
    total_amount = DecimalField(min_value=0, precision=2, required=True)
    qr_token = StringField(required=True)
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {"collection": "bookings"}


