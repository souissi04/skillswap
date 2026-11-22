from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('users.urls')),
    path('api/', include('skills.urls')),
    path('api/', include('chat.urls')),
    path('api/', include('exchanges.urls')),
    
]