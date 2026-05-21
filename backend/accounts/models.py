from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('member', 'Member'),
    ]
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='member')
    avatar = models.CharField(max_length=2, blank=True, help_text="Emoji avatar")

    def __str__(self):
        return f"{self.username} ({self.role})"
