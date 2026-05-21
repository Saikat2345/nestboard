# NestBoard — Project Management App

A full-stack Kanban project management app built with **Django REST Framework** + **React 18 (CRA)**.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Django 4.x, DRF, JWT (SimpleJWT), PostgreSQL |
| Frontend | React 18 (CRA / npx), React Router, dnd-kit, Recharts, Axios |
| Auth | JWT Tokens (access + refresh), Role-based (Admin / Member) |
| DB | PostgreSQL (`nest` database) |

---

## Project Structure

```
nestboard/
├── backend/                 # Django project
│   ├── backend/             # Settings, URLs, WSGI
│   ├── accounts/            # User auth (AbstractUser, JWT)
│   ├── projects/            # Project CRUD + member management
│   └── tasks/               # Task CRUD + Kanban + Dashboard
├── frontend/                # React CRA app
│   └── src/
│       ├── api/             # Axios instance (auto-JWT headers)
│       ├── context/         # AuthContext (user state)
│       ├── pages/           # Login, Register, Dashboard, Projects, Board
│       └── components/      # Layout (sidebar)
├── start_backend.sh
└── start_frontend.sh
```

---

## Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL running with:
  - Database: `nest`
  - User: `postgres`
  - Password: `saikatan123`

### 1. Start Backend

```bash
bash start_backend.sh
```

This will:
- Install Python deps
- Run migrations
- Create a default admin user (`admin` / `admin123`)
- Start Django on `http://localhost:8000`

### 2. Start Frontend

```bash
bash start_frontend.sh
```

Starts React on `http://localhost:3000`

---

## Features

### Authentication
- **Register** — create account with role (Admin/Member)
- **Login** — JWT access + refresh tokens
- **Auto refresh** — axios interceptor handles token refresh silently
- **Protected routes** — redirect to login if unauthenticated

### User Roles
| Feature | Admin | Member |
|---------|-------|--------|
| Create/Edit/Delete Projects | ✅ | ❌ |
| Add/Remove Members | ✅ | ❌ |
| Create/Edit/Delete Tasks | ✅ | ✅ |
| View assigned projects | ✅ | ✅ |
| Dashboard | ✅ | ✅ |

### Projects
- Create, edit, delete projects
- Color labels (6 color choices)
- Add/remove members
- Member avatars with overlap display

### Kanban Board
- 3 columns: **To Do** → **In Progress** → **Done**
- **Drag & Drop** tasks between columns (dnd-kit)
- Task fields: title, description, priority, status, due date, assignee
- Priority badges: Low 🟢 / Medium 🟡 / High 🔴
- Overdue date highlighting
- Per-column task counts
- Filters by priority and assignee

### Dashboard
- Stats: Total Projects, Tasks, Completed, Pending
- Overall progress bar
- Donut chart — tasks by status
- Bar chart — tasks by priority

---

## API Endpoints

### Auth
```
POST /api/auth/register/       Register new user
POST /api/auth/login/          Login (returns JWT)
GET  /api/auth/me/             Current user info
GET  /api/auth/users/          List all users
POST /api/auth/token/refresh/  Refresh access token
```

### Projects
```
GET    /api/projects/              List projects
POST   /api/projects/              Create project
GET    /api/projects/:id/          Get project
PUT    /api/projects/:id/          Update project
DELETE /api/projects/:id/          Delete project
POST   /api/projects/:id/add-member/    Add member
POST   /api/projects/:id/remove-member/ Remove member
```

### Tasks
```
GET    /api/tasks/             List tasks (filters: project, status, priority, assignee)
POST   /api/tasks/             Create task
GET    /api/tasks/:id/         Get task
PATCH  /api/tasks/:id/         Update task
DELETE /api/tasks/:id/         Delete task
POST   /api/tasks/:id/move/    Move task to new status
GET    /api/tasks/dashboard/   Dashboard stats
```

---

## Default Admin Account

After running `start_backend.sh`:
- Username: `admin`
- Password: `admin123`
- Role: Admin

---

## Environment Notes

- CORS is set to `CORS_ALLOW_ALL_ORIGINS = True` for development.
- For production: set `DEBUG=False`, use env vars for secrets, restrict CORS.
