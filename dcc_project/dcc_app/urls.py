from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CustomUserViewSet, FolderViewSet, DocumentViewSet

router = DefaultRouter()
router.register(r'users', CustomUserViewSet)
router.register(r'folders', FolderViewSet)
router.register(r'documents', DocumentViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
