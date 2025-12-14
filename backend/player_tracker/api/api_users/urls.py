from django.urls import path
from .views import register_user, profile_view, EmailOrUsernameTokenObtainPairView
from rest_framework_simplejwt.views import TokenRefreshView

app_name = "api_users"

urlpatterns = [
    path("auth/register/", register_user, name="register"),
    path("auth/token/", EmailOrUsernameTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("profiles/me/", profile_view, name="profile"),
]