from rest_framework import viewsets
from .models import CustomUser, Folder, Document
from .serializers import CustomUserSerializer, FolderSerializer, DocumentSerializer
from rest_framework.response import Response
from .ocr_utils import extract_text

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

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset()).filter(parent__isnull=True)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        data = serializer.data
        data['documents'] = DocumentSerializer(instance.documents.all(), many=True).data
        data['subfolders'] = FolderSerializer(instance.subfolders.all(), many=True).data
        return Response(data)

from rest_framework import filters

class DocumentViewSet(viewsets.ModelViewSet):
    queryset = Document.objects.all()
    serializer_class = DocumentSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'content']

    def perform_create(self, serializer):
        document = serializer.save(owner=self.request.user)
        if document.file:
            text = extract_text(document.file.path)
            document.content = text
            document.save()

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
        if new_version.file:
            text = extract_text(new_version.file.path)
            new_version.content = text
            new_version.save()

        serializer.instance = new_version
        serializer.save()
