from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from .models import CustomUser, Folder, Document

class ModelTests(TestCase):

    def test_create_custom_user(self):
        user = CustomUser.objects.create_user(username='testuser', password='password', role='user')
        self.assertEqual(user.username, 'testuser')
        self.assertEqual(user.role, 'user')

    def test_create_folder(self):
        folder = Folder.objects.create(name='Test Folder')
        self.assertEqual(folder.name, 'Test Folder')

    def test_create_document(self):
        user = CustomUser.objects.create_user(username='testuser', password='password')
        folder = Folder.objects.create(name='Test Folder')
        document = Document.objects.create(name='Test Doc', folder=folder, owner=user)
        self.assertEqual(document.name, 'Test Doc')

class APITests(APITestCase):

    def test_get_users(self):
        url = reverse('customuser-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
