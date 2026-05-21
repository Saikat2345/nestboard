import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
  DragOverlay, useDroppable
} from '@dnd-kit/core';
import { useDraggable } from '@dnd-kit/core';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './ProjectDetailPage.css';

const COLUMNS = [
  { id: 'todo', label: 'To Do', color: '#9090b0' },
  { id: 'in_progress', label: 'In Progress', color: '#7c6aff' },
  { id: 'done', label: 'Done', color: '#40d090' },
];

function formatDate(d) {
  if (!d) return null;
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function isOverdue(due) {
  if (!due) return false;
  return new Date(due) < new Date();
}

// ── Task Card ──────────────────────────────────────────
function TaskCard({ task, onEdit, onDelete, isDragging }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: String(task.id) });
  const style = transform ? { transform: `translate(${transform.x}px, ${transform.y}px)`, zIndex: 999, opacity: 0.85 } : {};

  return (
    <div ref={setNodeRef} style={style} className={`task-card ${isDragging ? 'dragging' : ''}`}>
      <div className="task-drag-handle" {...listeners} {...attributes}>⠿</div>
      <div className="task-body">
        <div className="task-header">
          <span className={`badge badge-${task.priority}`}>{task.priority}</span>
          <div className="task-card-actions">
            <button className="btn-icon" style={{ fontSize: 13 }} onClick={() => onEdit(task)}>✎</button>
            <button className="btn-icon" style={{ fontSize: 13, color: 'var(--danger)' }} onClick={() => onDelete(task.id)}>✕</button>
          </div>
        </div>
        <h4 className="task-title">{task.title}</h4>
        {task.description && <p className="task-desc">{task.description}</p>}
        <div className="task-footer">
          {task.assignee && (
            <div className="task-assignee" style={{ background: `hsl(${task.assignee.id * 47 % 360}, 60%, 30%)` }}>
              {task.assignee.username[0].toUpperCase()}
              <span className="task-assignee-name">{task.assignee.first_name || task.assignee.username}</span>
            </div>
          )}
          {task.due_date && (
            <span className={`task-due ${isOverdue(task.due_date) && task.status !== 'done' ? 'overdue' : ''}`}>
              📅 {formatDate(task.due_date)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Droppable Column ──────────────────────────────────
function KanbanColumn({ column, tasks, onEdit, onDelete, onAdd, activeId }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div className={`kanban-column ${isOver ? 'drag-over' : ''}`}>
      <div className="column-header">
        <div className="column-title">
          <span className="column-dot" style={{ background: column.color }} />
          <span>{column.label}</span>
          <span className="column-count">{tasks.length}</span>
        </div>
        <button className="btn-icon" onClick={() => onAdd(column.id)} title="Add task">＋</button>
      </div>
      <div ref={setNodeRef} className="column-tasks">
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} isDragging={String(task.id) === activeId} />
        ))}
        {tasks.length === 0 && (
          <div className="column-empty">Drop tasks here</div>
        )}
      </div>
    </div>
  );
}

// ── Task Modal ────────────────────────────────────────
function TaskModal({ task, projectId, members, defaultStatus, onClose, onSave }) {
  const [form, setForm] = useState(task ? {
    title: task.title, description: task.description || '',
    priority: task.priority, status: task.status,
    due_date: task.due_date || '', assignee_id: task.assignee?.id || ''
  } : {
    title: '', description: '', priority: 'medium',
    status: defaultStatus || 'todo', due_date: '', assignee_id: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = { ...form, project: projectId, assignee_id: form.assignee_id || null };
    if (!payload.due_date) delete payload.due_date;
    try {
      if (task) {
        await api.patch(`/tasks/${task.id}/`, payload);
      } else {
        await api.post('/tasks/', payload);
      }
      onSave(); onClose();
    } catch (err) {
      alert(JSON.stringify(err.response?.data || 'Error'));
    } finally {
      setLoading(false);
    }
  };

  const set = k => e => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3 className="modal-title">{task ? 'Edit Task' : 'New Task'}</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" value={form.title} onChange={set('title')} required placeholder="Task title" />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-input" value={form.description} onChange={set('description')} placeholder="Details..." rows={3} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-input" value={form.priority} onChange={set('priority')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input" value={form.status} onChange={set('status')}>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Assignee</label>
              <select className="form-input" value={form.assignee_id} onChange={set('assignee_id')}>
                <option value="">Unassigned</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.first_name || m.username}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input className="form-input" type="date" value={form.due_date} onChange={set('due_date')} />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Member Manager ─────────────────────────────────────
function MembersPanel({ project, allUsers, onRefresh }) {
  const [adding, setAdding] = useState(false);
  const [selectedUser, setSelectedUser] = useState('');

  const addMember = async () => {
    if (!selectedUser) return;
    await api.post(`/projects/${project.id}/add-member/`, { user_id: selectedUser });
    setSelectedUser(''); setAdding(false); onRefresh();
  };

  const removeMember = async (uid) => {
    await api.post(`/projects/${project.id}/remove-member/`, { user_id: uid });
    onRefresh();
  };

  const nonMembers = allUsers.filter(u => !project.members.find(m => m.id === u.id));

  return (
    <div className="members-panel card">
      <div className="members-header">
        <h3 className="section-title">Members</h3>
        <button className="btn btn-secondary btn-sm" onClick={() => setAdding(!adding)}>＋ Add</button>
      </div>
      {adding && (
        <div className="add-member-row">
          <select className="form-input" value={selectedUser} onChange={e => setSelectedUser(e.target.value)}>
            <option value="">Select user...</option>
            {nonMembers.map(u => <option key={u.id} value={u.id}>{u.username} ({u.role})</option>)}
          </select>
          <button className="btn btn-primary btn-sm" onClick={addMember}>Add</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setAdding(false)}>✕</button>
        </div>
      )}
      <div className="members-list">
        {project.members.map(m => (
          <div key={m.id} className="member-row">
            <div className="member-avatar-lg" style={{ background: `hsl(${m.id * 47 % 360}, 60%, 35%)` }}>
              {m.username[0].toUpperCase()}
            </div>
            <div className="member-info">
              <div className="member-name">{m.first_name ? `${m.first_name} ${m.last_name}` : m.username}</div>
              <span className={`badge badge-${m.role}`}>{m.role}</span>
            </div>
            <button className="btn-icon" style={{ color: 'var(--danger)', marginLeft: 'auto' }}
              onClick={() => removeMember(m.id)}>✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Filters ────────────────────────────────────────────
function FilterBar({ filters, onChange, members }) {
  return (
    <div className="filter-bar">
      <select className="form-input filter-select" value={filters.priority} onChange={e => onChange({ ...filters, priority: e.target.value })}>
        <option value="">All Priorities</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <select className="form-input filter-select" value={filters.assignee} onChange={e => onChange({ ...filters, assignee: e.target.value })}>
        <option value="">All Members</option>
        {members.map(m => <option key={m.id} value={m.id}>{m.first_name || m.username}</option>)}
      </select>
      {(filters.priority || filters.assignee) && (
        <button className="btn btn-secondary btn-sm" onClick={() => onChange({ priority: '', assignee: '' })}>
          Clear Filters
        </button>
      )}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────
export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [defaultStatus, setDefaultStatus] = useState('todo');
  const [activeId, setActiveId] = useState(null);
  const [filters, setFilters] = useState({ priority: '', assignee: '' });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const fetchData = useCallback(async () => {
    try {
      const [projRes, taskParams] = await Promise.all([
        api.get(`/projects/${id}/`),
        Promise.resolve({ project: id, ...filters })
      ]);
      setProject(projRes.data);
      const tRes = await api.get('/tasks/', { params: { project: id, ...filters } });
      setTasks(tRes.data);
    } catch {
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, filters]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { api.get('/auth/users/').then(r => setAllUsers(r.data)); }, []);

  const handleDragStart = ({ active }) => setActiveId(active.id);

  const handleDragEnd = async ({ active, over }) => {
    setActiveId(null);
    if (!over) return;
    const taskId = active.id;
    const newStatus = over.id;
    if (!['todo', 'in_progress', 'done'].includes(newStatus)) return;
    const task = tasks.find(t => String(t.id) === taskId);
    if (!task || task.status === newStatus) return;
    setTasks(prev => prev.map(t => String(t.id) === taskId ? { ...t, status: newStatus } : t));
    try {
      await api.post(`/tasks/${taskId}/move/`, { status: newStatus });
    } catch {
      fetchData();
    }
  };

  const openAddTask = (status) => {
    setDefaultStatus(status);
    setEditTask(null);
    setShowTaskModal(true);
  };

  const openEditTask = (task) => {
    setEditTask(task);
    setShowTaskModal(true);
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    await api.delete(`/tasks/${taskId}/`);
    fetchData();
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const getColumnTasks = (status) => tasks.filter(t => t.status === status);
  const members = project?.members || [];
  const isAdmin = user?.role === 'admin';
  const activeTask = tasks.find(t => String(t.id) === activeId);

  return (
    <div className="project-detail">
      <div className="project-detail-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn-icon" onClick={() => navigate('/projects')}>←</button>
          <div className="project-dot" style={{ background: project?.color }} />
          <div>
            <h1 className="page-title">{project?.name}</h1>
            {project?.description && <p className="page-subtitle">{project.description}</p>}
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => openAddTask('todo')}>
          ＋ Add Task
        </button>
      </div>

      <FilterBar filters={filters} onChange={setFilters} members={members} />

      <div className="project-layout">
        <div className="kanban-board-wrapper">
          <DndContext sensors={sensors} collisionDetection={closestCenter}
            onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div className="kanban-board">
              {COLUMNS.map(col => (
                <KanbanColumn
                  key={col.id}
                  column={col}
                  tasks={getColumnTasks(col.id)}
                  onEdit={openEditTask}
                  onDelete={deleteTask}
                  onAdd={openAddTask}
                  activeId={activeId}
                />
              ))}
            </div>
            <DragOverlay>
              {activeTask && (
                <div className="task-card dragging-overlay">
                  <div className="task-body">
                    <span className={`badge badge-${activeTask.priority}`}>{activeTask.priority}</span>
                    <h4 className="task-title">{activeTask.title}</h4>
                  </div>
                </div>
              )}
            </DragOverlay>
          </DndContext>
        </div>

        {isAdmin && (
          <MembersPanel project={project} allUsers={allUsers} onRefresh={fetchData} />
        )}
      </div>

      {showTaskModal && (
        <TaskModal
          task={editTask}
          projectId={parseInt(id)}
          members={members}
          defaultStatus={defaultStatus}
          onClose={() => setShowTaskModal(false)}
          onSave={fetchData}
        />
      )}
    </div>
  );
}
