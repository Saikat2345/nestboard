from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q, Count
from .models import Task
from .serializers import TaskSerializer
from projects.models import Project

class TaskListCreateView(generics.ListCreateAPIView):
    serializer_class = TaskSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Task.objects.select_related('assignee', 'created_by', 'project')
        if user.role != 'admin':
            qs = qs.filter(Q(project__members=user) | Q(project__owner=user))
        
        project_id = self.request.query_params.get('project')
        status_filter = self.request.query_params.get('status')
        priority = self.request.query_params.get('priority')
        assignee_id = self.request.query_params.get('assignee')

        if project_id:
            qs = qs.filter(project_id=project_id)
        if status_filter:
            qs = qs.filter(status=status_filter)
        if priority:
            qs = qs.filter(priority=priority)
        if assignee_id:
            qs = qs.filter(assignee_id=assignee_id)

        return qs.distinct()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TaskSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Task.objects.all()
        return Task.objects.filter(
            Q(project__members=user) | Q(project__owner=user)
        ).distinct()

class MoveTaskView(APIView):
    def post(self, request, pk):
        try:
            task = Task.objects.get(pk=pk)
        except Task.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)
        new_status = request.data.get('status')
        if new_status not in ['todo', 'in_progress', 'done']:
            return Response({'error': 'Invalid status'}, status=400)
        task.status = new_status
        task.position = request.data.get('position', task.position)
        task.save()
        return Response(TaskSerializer(task).data)

class DashboardView(APIView):
    def get(self, request):
        user = request.user
        if user.role == 'admin':
            projects = Project.objects.all()
            tasks = Task.objects.all()
        else:
            projects = (Project.objects.filter(members=user) | Project.objects.filter(owner=user)).distinct()
            tasks = Task.objects.filter(
                Q(project__members=user) | Q(project__owner=user)
            ).distinct()

        total_projects = projects.count()
        total_tasks = tasks.count()
        completed_tasks = tasks.filter(status='done').count()
        pending_tasks = tasks.filter(status__in=['todo', 'in_progress']).count()
        progress = round((completed_tasks / total_tasks * 100) if total_tasks > 0 else 0)

        by_status = {
            'todo': tasks.filter(status='todo').count(),
            'in_progress': tasks.filter(status='in_progress').count(),
            'done': tasks.filter(status='done').count(),
        }
        by_priority = {
            'low': tasks.filter(priority='low').count(),
            'medium': tasks.filter(priority='medium').count(),
            'high': tasks.filter(priority='high').count(),
        }

        return Response({
            'total_projects': total_projects,
            'total_tasks': total_tasks,
            'completed_tasks': completed_tasks,
            'pending_tasks': pending_tasks,
            'progress': progress,
            'by_status': by_status,
            'by_priority': by_priority,
        })
