from django.urls import path
from .views import hello_w, login_view
from .views import RegisterView

urlpatterns = [
    path('hello/', hello_w),
    path('login/', login_view),
    path('register/', RegisterView.as_view(), name='register'),
]