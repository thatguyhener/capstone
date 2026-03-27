from django.contrib import admin
from django.urls import path, include
from adminreg.views import root_redirect

urlpatterns = [
    path('', root_redirect, name='root'),
    path('admin/', admin.site.urls),
    path('api/', include('adminreg.urls')),
]
