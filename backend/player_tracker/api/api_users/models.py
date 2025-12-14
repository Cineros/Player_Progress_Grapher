from django.contrib.auth.models import AbstractUser
from django.db import models

class CustomUser(AbstractUser):
    """
    Minimal custom user. Extend this later with profile fields (avatar, bio, etc.)
    """

    def __str__(self):
        return self.username