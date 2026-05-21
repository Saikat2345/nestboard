from rest_framework import serializers
from .models import Task
from accounts.serializers import UserSerializer

class TaskSerializer(serializers.ModelSerializer):
    assignee = UserSerializer(read_only=True)
    created_by = UserSerializer(read_only=True)
    assignee_id = serializers.PrimaryKeyRelatedField(
        write_only=True, source='assignee',
        queryset=__import__('accounts.models', fromlist=['User']).User.objects.all(),
        required=False, allow_null=True
    )

    class Meta:
        model = Task
        fields = ['id', 'title', 'description', 'status', 'priority', 'due_date',
                  'project', 'assignee', 'assignee_id', 'created_by', 'created_at', 'updated_at', 'position']
        read_only_fields = ['created_by', 'created_at', 'updated_at']

    def create(self, validated_data):
        return Task.objects.create(**validated_data)
