
from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'phone', 'address', 'state', 'avatar_url',
            'is_active', 'is_deleted'
        )
        read_only_fields = ('id', 'is_active', 'is_deleted', 'role')


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    # Public registration is limited to farmers and buyers.
    role = serializers.ChoiceField(
        choices=[
            ('farmer', 'Farmer'),
            ('buyer', 'Buyer'),
        ],
        default='farmer'
    )

    class Meta:
        model = User
        fields = (
            'username', 'email', 'password', 'first_name',
            'last_name', 'role', 'phone', 'state', 'avatar_url'
        )

    def create(self, validated_data):
        password = validated_data.pop('password')

        return User.objects.create_user(
            password=password,
            **validated_data
        )
