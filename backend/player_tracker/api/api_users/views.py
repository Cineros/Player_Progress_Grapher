from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model
from .serializers import RegisterSerializer, ProfileSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()

# -------------------------
# Register
# -------------------------
@api_view(["POST"])
def register_user(request):
    """
    Register endpoint at: POST /api/auth/register/
    """
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        # optional send activation email logic: (Unused for local app)
        # from .utils import send_activation_email
        # send_activation_email(request, user)
        return Response({"message": "User created."}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# -------------------------
# Profile
# -------------------------
@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def profile_view(request):
    """
    GET /api/profiles/me/
    """
    serializer = ProfileSerializer(request.user)
    return Response(serializer.data)


# -------------------------
# Login 
# -------------------------
class EmailOrUsernameTokenObtainPairView(TokenObtainPairView):
    """
    Accepts { "email" | "emailOrUsername" | "username", "password" }
    Resolves email -> username when needed, then delegates to the standard serializer.
    Returns { access, refresh } in response (same shape as the frontend expects).
    """
    serializer_class = TokenObtainPairSerializer  # still use the standard serializer

    def post(self, request, *args, **kwargs):
        data = request.data.copy() if hasattr(request.data, "copy") else dict(request.data)
        email_or_username = data.get("email") or data.get("emailOrUsername") or data.get("username")
        password = data.get("password")

        if not email_or_username or not password:
            return Response(
                {"non_field_errors": ['Must include "email or username" and "password".']},
                status=status.HTTP_400_BAD_REQUEST
            )

        resolved_username = email_or_username
        if "@" in email_or_username:
            user = User.objects.filter(email__iexact=email_or_username).first()
            if user:
                resolved_username = user.username

        serializer_input = {"username": resolved_username, "password": password}
        serializer = self.get_serializer(data=serializer_input)
        serializer.is_valid(raise_exception=True)

        return Response({
            "access": serializer.validated_data["access"],
            "refresh": serializer.validated_data["refresh"]
        }, status=status.HTTP_200_OK)