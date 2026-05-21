import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './ProjectsPage.css';

const PROJECT_COLORS = ['#7c6aff','#ff6a9e','#6affb8','#ffa040','#6ab8ff','#ff9e6a'];

function ProjectModal({ project, onClose, onSave }) {
  const [form, setForm] = useState(
    project || { name: '', description: '', color: PROJECT_COLORS[0] }
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (project) {
        await api.put(`/projects/${project.id}/`, form);
      } else {
        await api.post('/projects/', form);
      }
      onSave();
      onClose();
    } catch (err) {
      alert(err.response?.data ? JSON.stringify(err.response.data) : 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3 className="modal-title">{project ? 'Edit Project' : 'New Project'}</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Project Name</label>
            <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="e.g. Website Redesign" />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What is this project about?" />
          </div>
          <div className="form-group">
            <label className="form-label">Color</label>
            <div className="color-picker">
              {PROJECT_COLORS.map(c => (
                <button key={c} type="button" className={`color-dot ${form.color === c ? 'selected' : ''}`}
                  style={{ background: c }} onClick={() => setForm({ ...form, color: c })} />
              ))}
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : project ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProject, setEditProject] = useState(null);

  const fetchProjects = () => {
    api.get('/projects/').then(res => setProjects(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchProjects(); }, []);

  const deleteProject = async (id) => {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    await api.delete(`/projects/${id}/`);
    fetchProjects();
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="projects-page">
      <div className="projects-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => { setEditProject(null); setShowModal(true); }}>
            ＋ New Project
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">◫</div>
          <h3>No projects yet</h3>
          <p>Create your first project to get started</p>
          {user?.role === 'admin' && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>Create Project</button>
          )}
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(p => (
            <div key={p.id} className="project-card" onClick={() => navigate(`/projects/${p.id}`)}>
              <div className="project-color-bar" style={{ background: p.color }} />
              <div className="project-card-body">
                <div className="project-card-header">
                  <h3 className="project-name">{p.name}</h3>
                  {user?.role === 'admin' && (
                    <div className="project-actions" onClick={e => e.stopPropagation()}>
                      <button className="btn-icon btn-sm" onClick={() => { setEditProject(p); setShowModal(true); }}>✎</button>
                      <button className="btn-icon btn-sm" onClick={() => deleteProject(p.id)} style={{ color: 'var(--danger)' }}>✕</button>
                    </div>
                  )}
                </div>
                {p.description && <p className="project-desc">{p.description}</p>}
                <div className="project-meta">
                  <div className="project-members">
                    {p.members?.slice(0, 4).map(m => (
                      <div key={m.id} className="member-avatar" title={m.username}
                        style={{ background: `hsl(${m.id * 47 % 360}, 60%, 40%)` }}>
                        {m.username[0].toUpperCase()}
                      </div>
                    ))}
                    {p.members?.length > 4 && <div className="member-more">+{p.members.length - 4}</div>}
                  </div>
                  <span className="task-count">{p.task_count} tasks</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <ProjectModal
          project={editProject}
          onClose={() => setShowModal(false)}
          onSave={fetchProjects}
        />
      )}
    </div>
  );
}
