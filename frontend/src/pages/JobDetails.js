// ============================================================
// JOB DETAILS PAGE
//
// REACT CONCEPTS:
// - useParams: get the :id from the URL (/job/3 → id = "3")
// - useEffect: fetch job data when component mounts
// - useState: local state for job, loading, apply form
// ============================================================

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ApplyForm from '../components/ApplyForm';

function JobDetails({ apiBase, onApplied }) {
  const { id }       = useParams();   // Get job ID from URL
  const navigate     = useNavigate(); // For back navigation

  const [job, setJob]                 = useState(null);  // Job data
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [showApplyForm, setShowApplyForm] = useState(false);

  // ──────────────────────────────────────────────────────────
  // useEffect with dependency [id]
  // Runs when component mounts AND whenever id changes.
  // This fetches the specific job from the backend.
  // ──────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        // GET /jobs/3  — fetch job with this specific ID
        const response = await axios.get(`${apiBase}/jobs/${id}`);
        setJob(response.data.data);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Job not found. It may have been removed.');
        } else {
          setError('Failed to load job details.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, apiBase]); // Re-run if id or apiBase changes

  if (loading) return <div className="loading">⏳ Loading job details...</div>;
  if (error)   return <div className="alert alert-error">❌ {error}</div>;
  if (!job)    return null;

  return (
    <div style={styles.page}>

      {/* Back Button */}
      <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '20px' }}>
        ← Back to Jobs
      </button>

      {/* Job Header Card */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={styles.header}>
          <div style={styles.avatar}>{job.company.charAt(0)}</div>
          <div style={{ flex: 1 }}>
            <h1 style={styles.title}>{job.title}</h1>
            <p style={styles.company}>{job.company}</p>
          </div>
          <span className="badge badge-blue">{job.type || 'Full-time'}</span>
        </div>

        {/* Job Meta */}
        <div style={styles.meta}>
          <div style={styles.metaItem}>
            <span style={styles.metaIcon}>📍</span>
            <div>
              <div style={styles.metaLabel}>Location</div>
              <div style={styles.metaVal}>{job.location}</div>
            </div>
          </div>
          {job.salary && (
            <div style={styles.metaItem}>
              <span style={styles.metaIcon}>💰</span>
              <div>
                <div style={styles.metaLabel}>Salary</div>
                <div style={styles.metaVal}>{job.salary}</div>
              </div>
            </div>
          )}
          <div style={styles.metaItem}>
            <span style={styles.metaIcon}>📅</span>
            <div>
              <div style={styles.metaLabel}>Posted On</div>
              <div style={styles.metaVal}>
                {new Date(job.created_at).toLocaleDateString('en-IN', {
                  year: 'numeric', month: 'long', day: 'numeric'
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Apply Button */}
        <button
          className="btn btn-success"
          onClick={() => setShowApplyForm(true)}
          style={{ width: '100%', padding: '14px', fontSize: '16px' }}
        >
          🚀 Apply for this Job
        </button>
      </div>

      {/* Job Description */}
      {job.description && (
        <div className="card">
          <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>
            Job Description
          </h2>
          {/* Split description by newlines for formatted display */}
          {job.description.split('\n').map((line, i) => (
            <p key={i} style={{ marginBottom: '8px', color: '#374151', lineHeight: '1.7' }}>
              {line}
            </p>
          ))}
        </div>
      )}

      {/* Apply Form Modal */}
      {showApplyForm && (
        <ApplyForm
          job={job}
          apiBase={apiBase}
          onApplied={onApplied}
          onClose={() => setShowApplyForm(false)}
        />
      )}
    </div>
  );
}

const styles = {
  page:    { maxWidth: '800px', margin: '0 auto' },
  header:  { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' },
  avatar:  {
    width: '64px', height: '64px', borderRadius: '16px',
    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    color: 'white', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: '28px', fontWeight: '700', flexShrink: 0
  },
  title:   { fontSize: '24px', fontWeight: '800', color: '#111827' },
  company: { fontSize: '15px', color: '#6b7280', marginTop: '4px' },
  meta: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '16px', padding: '20px', background: '#f9fafb',
    borderRadius: '12px', marginBottom: '20px'
  },
  metaItem:  { display: 'flex', alignItems: 'center', gap: '10px' },
  metaIcon:  { fontSize: '24px' },
  metaLabel: { fontSize: '11px', color: '#9ca3af', fontWeight: '600', textTransform: 'uppercase' },
  metaVal:   { fontSize: '14px', color: '#111827', fontWeight: '600', marginTop: '2px' }
};

export default JobDetails;