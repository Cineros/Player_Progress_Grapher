from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .forms import CustomUserCreationForm, CustomUserChangeForm
from .models import CustomUser

class CustomUserAdmin(UserAdmin):
    add_form = CustomUserCreationForm
    form = CustomUserChangeForm
    model = CustomUser
    list_display = ["id", "username", "email", "is_staff", "is_active"]
    list_filter = ["is_staff", "is_active"]
    ordering = ["id"]

admin.site.register(CustomUser, CustomUserAdmin)