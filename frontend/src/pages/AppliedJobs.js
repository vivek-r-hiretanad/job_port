// ============================================================
// APPLIED JOBS PAGE
//
// Shows all submitted applications with their status.
// Allows withdrawing (deleting) applications.
// Demonstrates: GET and DELETE API calls, useEffect, mapping
// ============================================================

import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AppliedJobs({ apiBase }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);

  // Fetch applications when page loads
  useEffect(() => {
    fetchApplications();
  }, []); // Empty array = run once on mount

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${apiBase}/applied`);
      setApplications(response.data.data);
    } catch (err) {
      setError('Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  // DELETE /applied/:id — Withdraw an application
  const handleWithdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;

    try {
      await axios.delete(`${apiBase}/applied/${id}`);
      // Update local state without re-fetching — remove from array
      setApplications(prev => prev.filter(app => app.id !== id));
    } catch (err) {
      alert('Failed to withdraw application.');
    }
  };

  // PATCH /applied/:id — Update application status
  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await axios.patch(`${apiBase}/applied/${id}`, { status: newStatus });
      // Update just that application's status in local state
      setApplications(prev =>
        prev.map(app => app.id === id ? { ...app, status: newStatus } : app)
      );
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  // Map status to colors
  const statusStyle = (status) => {
    const map = {
      pending:   { background: '#fef3c7', color: '#92400e' },
      accepted:  { background: '#d1fae5', color: '#065f46' },
      rejected:  { background: '#fee2e2', color: '#991b1b' },
      reviewing: { background: '#dbeafe', color: '#1d4ed8' }
    };
    return map[status] || map.pending;
  };

  if (loading) return <div className="loading">⏳ Loading applications...</div>;
  if (error)   return <div className="alert alert-error">❌ {error}</div>;

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '4px' }}>
          My Applications
        </h1>
        <p style={{ color: '#6b7280' }}>
          {applications.length} application{applications.length !== 1 ? 's' : ''} submitted
        </p>
      </div>

      {applications.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
          <h3>No applications yet</h3>
          <p>Start applying for jobs to see them here!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {applications.map(app => (
            <div key={app.id} className="card" style={styles.appCard}>
              <div style={styles.appHeader}>
                <div>
                  <h3 style={styles.jobTitle}>{app.job_title}</h3>
                  <p style={styles.company}>{app.company} · {app.location}</p>
                  <p style={styles.applicant}>
                    👤 {app.applicant_name} &nbsp;|&nbsp; ✉️ {app.email}
                  </p>
                  {app.resume_link && (
                    <a href={app.resume_link} target="_blank" rel="noreferrer"
                       style={{ fontSize: '13px', color: '#4f46e5' }}>
                      📄 View Resume
                    </a>
                  )}
                </div>
                <div style={{ textAlign: 'right' }}>
                  {/* Status Badge */}
                  <span style={{ ...styles.statusBadge, ...statusStyle(app.status) }}>
                    {app.status}
                  </span>
                  <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '6px' }}>
                    Applied: {new Date(app.applied_at).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div style={styles.actions}>
                {/* Update status dropdown */}
                <select
                  value={app.status}
                  onChange={(e) => handleStatusUpdate(app.id, e.target.value)}
                  style={styles.select}
                >
                  <option value="pending">Pending</option>
                  <option value="reviewing">Reviewing</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                </select>

                <button
                  onClick={() => handleWithdraw(app.id)}
                  className="btn btn-danger"
                  style={{ padding: '6px 14px', fontSize: '13px' }}
                >
                  Withdraw
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  appCard: { border: '1px solid #e5e7eb' },
  appHeader: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: '14px', flexWrap: 'wrap', gap: '12px'
  },
  jobTitle:   { fontSize: '18px', fontWeight: '700', color: '#111827', marginBottom: '4px' },
  company:    { fontSize: '14px', color: '#6b7280', marginBottom: '4px' },
  applicant:  { fontSize: '13px', color: '#6b7280', marginBottom: '4px' },
  statusBadge: {
    display: 'inline-block', padding: '4px 14px',
    borderRadius: '20px', fontSize: '12px', fontWeight: '700',
    textTransform: 'capitalize'
  },
  actions: { display: 'flex', gap: '10px', alignItems: 'center', paddingTop: '14px', borderTop: '1px solid #f3f4f6' },
  select: {
    padding: '6px 10px', border: '2px solid #e2e8f0',
    borderRadius: '8px', fontSize: '13px', background: 'white', cursor: 'pointer'
  }
};

export default AppliedJobs;