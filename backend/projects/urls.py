from django.urls import path
from . import views

urlpatterns = [
    path('', views.ProjectListCreateView.as_view()),
    path('<int:pk>/', views.ProjectDetailView.as_view()),
    path('<int:pk>/add-member/', views.AddMemberView.as_view()),
    path('<int:pk>/remove-member/', views.RemoveMemberView.as_view()),
]
