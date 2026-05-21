#!/bin/bash
# Run from project root: bash start_backend.sh
cd backend
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers psycopg2-binary
python manage.py makemigrations
python manage.py migrate
echo "Creating superuser (admin/admin123)..."
echo "from accounts.models import User; User.objects.filter(username='admin').exists() or User.objects.create_superuser('admin','admin@example.com','admin123', role='admin', first_name='Admin')" | python manage.py shell
python manage.py runserver
