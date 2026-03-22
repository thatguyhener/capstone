from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import hello_w, login_view, RegisterView, StudentViewSet

router = DefaultRouter()
router.register(r'students', StudentViewSet, basename='student')

urlpatterns = [
    path('hello/', hello_w),
    path('login/', login_view),
    path('register/', RegisterView.as_view(), name='register'),
    path('', include(router.urls)),
]
