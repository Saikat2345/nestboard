from django.urls import path
from . import views

urlpatterns = [
    path('', views.TaskListCreateView.as_view()),
    path('<int:pk>/', views.TaskDetailView.as_view()),
    path('<int:pk>/move/', views.MoveTaskView.as_view()),
    path('dashboard/', views.DashboardView.as_view()),
]
