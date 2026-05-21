import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './DashboardPage.css';

const COLORS = ['#9090b0', '#7c6aff', '#40d090'];
const PRIORITY_COLORS = ['#40d090', '#ffa040', '#ff4a6a'];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tasks/dashboard/').then(res => {
      setStats(res.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const statusData = stats ? [
    { name: 'To Do', value: stats.by_status.todo },
    { name: 'In Progress', value: stats.by_status.in_progress },
    { name: 'Done', value: stats.by_status.done },
  ] : [];

  const priorityData = stats ? [
    { name: 'Low', value: stats.by_priority.low },
    { name: 'Medium', value: stats.by_priority.medium },
    { name: 'High', value: stats.by_priority.high },
  ] : [];

  const name = user?.first_name || user?.username;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, {name} 👋</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/projects')}>
          ＋ New Project
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(124,106,255,0.15)', color: 'var(--accent)' }}>◫</div>
          <div>
            <div className="stat-value">{stats?.total_projects}</div>
            <div className="stat-label">Total Projects</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(255,160,64,0.15)', color: 'var(--warn)' }}>◷</div>
          <div>
            <div className="stat-value">{stats?.total_tasks}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(64,208,144,0.15)', color: 'var(--success)' }}>✓</div>
          <div>
            <div className="stat-value">{stats?.completed_tasks}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(255,74,106,0.15)', color: 'var(--danger)' }}>⏳</div>
          <div>
            <div className="stat-value">{stats?.pending_tasks}</div>
            <div className="stat-label">Pending</div>
          </div>
        </div>
      </div>

      <div className="progress-section card">
        <div className="progress-header">
          <span className="progress-label">Overall Progress</span>
          <span className="progress-pct">{stats?.progress}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${stats?.progress}%` }} />
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card card">
          <h3 className="chart-title">Tasks by Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                {statusData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip
                contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            {statusData.map((d, i) => (
              <div key={i} className="legend-item">
                <span className="legend-dot" style={{ background: COLORS[i] }} />
                <span>{d.name}</span>
                <span className="legend-val">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card card">
          <h3 className="chart-title">Tasks by Priority</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={priorityData} barSize={32}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text2)', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text2)', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {priorityData.map((_, i) => <Cell key={i} fill={PRIORITY_COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
