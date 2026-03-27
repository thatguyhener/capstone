from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import hello_w, login_view, RegisterView, StudentViewSet, EnrolleeViewSet, AlumniViewSet, CreateRegistrarAccountView, download_grade_template

router = DefaultRouter()
router.register(r'students', StudentViewSet, basename='student')
router.register(r'enrollees', EnrolleeViewSet, basename='enrollee')
router.register(r'alumni', AlumniViewSet, basename='alumni')

urlpatterns = [
    path('hello/', hello_w),
    path('login/', login_view),
    path('register/', RegisterView.as_view(), name='register'),
    path('admin/create-registrar/', CreateRegistrarAccountView.as_view(), name='create-registrar'),
    path('templates/download/', download_grade_template, name='download-grade-template'),
]

urlpatterns += router.urls