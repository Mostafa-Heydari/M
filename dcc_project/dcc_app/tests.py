from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from .models import CustomUser, Folder, Document
from django.core.files.uploadedfile import SimpleUploadedFile

class ModelTests(TestCase):

    def setUp(self):
        self.user = CustomUser.objects.create_user(username='testuser', password='password', role='user')
        self.folder = Folder.objects.create(name='Test Folder')

    def test_create_custom_user(self):
        self.assertEqual(self.user.username, 'testuser')
        self.assertEqual(self.user.role, 'user')

    def test_create_folder(self):
        self.assertEqual(self.folder.name, 'Test Folder')

    def test_create_document(self):
        document = Document.objects.create(name='Test Doc', folder=self.folder, owner=self.user)
        self.assertEqual(document.name, 'Test Doc')

class APITests(APITestCase):

    def setUp(self):
        self.user = CustomUser.objects.create_user(username='testuser', password='password', role='user')
        self.admin = CustomUser.objects.create_user(username='admin', password='password', role='admin')
        self.folder = Folder.objects.create(name='Test Folder')
        self.document = Document.objects.create(name='Test Doc', folder=self.folder, owner=self.user, content="This is a test document.")

    def test_user_registration(self):
        url = reverse('customuser-list')
        data = {'username': 'newuser', 'password': 'password'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_token_obtain(self):
        url = reverse('token_obtain_pair')
        data = {'username': 'testuser', 'password': 'password'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_document_access_unauthenticated(self):
        url = reverse('document-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_document_versioning(self):
        self.client.force_authenticate(user=self.user)
        url = reverse('document-detail', kwargs={'pk': self.document.pk})
        data = {'name': 'Updated Doc'}
        response = self.client.patch(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(Document.objects.count(), 2)
        new_doc = Document.objects.get(version=2)
        self.assertEqual(new_doc.previous_version, self.document)

    def test_search_document_by_content(self):
        self.client.force_authenticate(user=self.user)
        url = reverse('document-list')
        response = self.client.get(url, {'search': 'test'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Test Doc')
