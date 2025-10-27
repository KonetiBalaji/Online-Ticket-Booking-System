from django.contrib.auth.hashers import make_password, check_password
from rest_framework import serializers
from .models import User


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    name = serializers.CharField(max_length=200)
    password = serializers.CharField(write_only=True, min_length=6)

    def create(self, validated_data):
        email = validated_data["email"].lower()
        if User.objects(email=email).first():
            raise serializers.ValidationError({"email": "Email already in use"})
        user = User(
            email=email,
            name=validated_data["name"],
            password_hash=make_password(validated_data["password"]),
        )
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get("email").lower()
        password = attrs.get("password")
        user = User.objects(email=email).first()
        if not user or not check_password(password, user.password_hash):
            raise serializers.ValidationError("Invalid credentials")
        attrs["user"] = user
        return attrs


