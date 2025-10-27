from django.core.management.base import BaseCommand
from datetime import datetime, timedelta
from mongoengine import disconnect
from ticketing.models import User, Event, Seat
from django.contrib.auth.hashers import make_password


class Command(BaseCommand):
    help = "Seed demo users, events and seats for development"

    def handle(self, *args, **options):
        # Do not let Django's default ORM interfere; we're using MongoEngine
        try:
            # Create a demo user
            if not User.objects(email="demo@yougo.dev").first():
                User(email="demo@yougo.dev", name="Demo User", password_hash=make_password("password")).save()
                self.stdout.write(self.style.SUCCESS("Created demo user demo@yougo.dev / password"))
            else:
                self.stdout.write("Demo user already exists")

            # Create a couple of events with seats
            def make_seats(section: str, rows: int, per_row: int, price: float):
                seats = []
                for r in range(1, rows + 1):
                    for n in range(1, per_row + 1):
                        seats.append(Seat(section=section, row=r, number=n, price=price, is_available=True))
                return seats

            now = datetime.utcnow()
            demo_events = [
                {
                    "name": "Tech Conference 2026",
                    "description": "Talks, workshops, and networking.",
                    "date_time": now + timedelta(days=7),
                    "venue": "Convention Center Hall A",
                    "base_price": 99.0,
                    "tags": ["tech", "conference"],
                    "seats": make_seats("A", 3, 8, 99.0) + make_seats("B", 3, 8, 79.0),
                },
                {
                    "name": "Jazz Night",
                    "description": "An evening of smooth jazz.",
                    "date_time": now + timedelta(days=14),
                    "venue": "City Theater",
                    "base_price": 49.0,
                    "tags": ["music", "jazz"],
                    "seats": make_seats("Main", 4, 10, 49.0),
                },
            ]

            for ev in demo_events:
                if not Event.objects(name=ev["name"], venue=ev["venue"]).first():
                    Event(**ev).save()
                    self.stdout.write(self.style.SUCCESS(f"Created event: {ev['name']}"))
                else:
                    self.stdout.write(f"Event already exists: {ev['name']}")

            self.stdout.write(self.style.SUCCESS("Seeding complete."))
        finally:
            try:
                disconnect()
            except Exception:
                pass


