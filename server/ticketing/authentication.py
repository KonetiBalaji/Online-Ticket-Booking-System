from typing import Optional, Tuple
from django.conf import settings
from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework import exceptions
from rest_framework.request import Request
from rest_framework_simplejwt.backends import TokenBackend


class SimpleUser:
    def __init__(self, user_id: str):
        self.id = user_id
        self.is_authenticated = True


class MongoJWTAuthentication(BaseAuthentication):
    keyword = b"Bearer"

    def authenticate(self, request: Request) -> Optional[Tuple[SimpleUser, None]]:
        auth = get_authorization_header(request).split()
        if not auth or auth[0].lower() != self.keyword.lower():
            return None
        if len(auth) == 1:
            raise exceptions.AuthenticationFailed("Invalid Authorization header")
        token = auth[1].decode("utf-8")
        try:
            backend = TokenBackend(
                algorithm=getattr(settings, "SIMPLE_JWT", {}).get("ALGORITHM", "HS256"),
                signing_key=settings.SIMPLE_JWT.get("SIGNING_KEY", settings.SECRET_KEY),
            )
            payload = backend.decode(token, verify=True)
            user_id = payload.get("user_id")
            if not user_id:
                raise exceptions.AuthenticationFailed("Invalid token")
            return SimpleUser(user_id), None
        except Exception as exc:
            raise exceptions.AuthenticationFailed("Invalid token") from exc


