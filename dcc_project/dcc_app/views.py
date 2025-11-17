from rest_framework import viewsets
from .models import CustomUser, Folder, Document
from .serializers import CustomUserSerializer, FolderSerializer, DocumentSerializer

from rest_framework import viewsets, mixins
from rest_framework.permissions import IsAuthenticated
from .permissions import IsOwnerOrAdmin

class CustomUserViewSet(mixins.CreateModelMixin,
                        mixins.RetrieveModelMixin,
                        mixins.ListModelMixin,
                        viewsets.GenericViewSet):
    queryset = CustomUser.objects.all()
    serializer_class = CustomUserSerializer

class FolderViewSet(viewsets.ModelViewSet):
    queryset = Folder.objects.all()
    serializer_class = FolderSerializer
    permission_classes = [IsAuthenticated]

class DocumentViewSet(viewsets.ModelViewSet):
    queryset = Document.objects.all()
    serializer_class = DocumentSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def perform_update(self, serializer):
        # Create a new version
        instance = serializer.instance
        new_version = Document.objects.create(
            name=instance.name,
            file=instance.file,
            folder=instance.folder,
            owner=instance.owner,
            version=instance.version + 1,
            previous_version=instance,
            metadata=instance.metadata
        )
        serializer.instance = new_version
        serializer.save()
