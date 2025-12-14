from django.urls import reverse
from django.conf import settings
from django.core.mail import send_mail
from .tokens import account_activation_token
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes

def send_activation_email(request, user):
    if not user.email:
        return

    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = account_activation_token.make_token(user)

    activation_path = reverse('api_users:activate', kwargs={'uidb64': uid, 'token': token})
    activation_link = request.build_absolute_uri(activation_path)
    subject = 'Activate your account'
    message = f'Hi {user.username}, click the link to activate your account:\n\n{activation_link}'
    send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [user.email])