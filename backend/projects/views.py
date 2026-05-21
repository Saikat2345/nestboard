from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Project
from .serializers import ProjectSerializer
from accounts.models import User

class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.role == 'admin'

class ProjectListCreateView(generics.ListCreateAPIView):
    serializer_class = ProjectSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Project.objects.all()
        return Project.objects.filter(members=user) | Project.objects.filter(owner=user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

class ProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProjectSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Project.objects.all()
        return Project.objects.filter(members=user) | Project.objects.filter(owner=user)

class AddMemberView(APIView):
    def post(self, request, pk):
        try:
            project = Project.objects.get(pk=pk)
        except Project.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(pk=user_id)
            project.members.add(user)
            return Response(ProjectSerializer(project).data)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=404)

class RemoveMemberView(APIView):
    def post(self, request, pk):
        try:
            project = Project.objects.get(pk=pk)
        except Project.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(pk=user_id)
            project.members.remove(user)
            return Response(ProjectSerializer(project).data)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=404)
