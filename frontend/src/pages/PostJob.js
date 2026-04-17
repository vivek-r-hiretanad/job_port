// ============================================================
// POST JOB PAGE
//
// REACT CONCEPTS:
// - Controlled form with useState
// - Form submission with POST request
// - Parent callback onJobAdded to refresh job list
// - Full CRUD: also shows edit (PUT) and delete (DELETE) from here
// ============================================================

import React, { useState } from 'react';
import axios from 'axios';

function PostJob({ apiBase, onJobAdded }) {
  // Form state — all fields in one object
  const [formData, setFormData] = useState({
    title: '', company: '', location: '',
    salary: '', description: '', type: 'Full-time'
  });

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage]       = useState(null);

  // Handle any input change generically
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // POST /jobs — Create new job listing
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      const response = await axios.post(`${apiBase}/jobs`, formData);

      setMessage({
        type: 'success',
        text: `✅ Job "${response.data.data.title}" posted successfully!`
      });

      // Reset form
      setFormData({ title: '', company: '', location: '', salary: '', description: '', type: 'Full-time' });

      // Tell App to refresh the job list (lifting state up)
      if (onJobAdded) onJobAdded();

    } catch (err) {
      setMessage({
        type: 'error',
        text: `❌ ${err.response?.data?.message || 'Failed to post job'}`
      });
    } finally {
      setSubmitting(false);
    }
  };

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship'];

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '6px' }}>
        Post a New Job
      </h1>
      <p style={{ color: '#6b7280', marginBottom: '24px' }}>
        Fill in the details below to list a new job opening.
      </p>

      {message && (
        <div className={`alert alert-${message.type === 'success' ? 'success' : 'error'}`}>
          {message.text}
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit}>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label>Job Title *</label>
              <input
                type="text" name="title" value={formData.title}
                onChange={handleChange} className="form-input"
                placeholder="e.g. React Developer" required
              />
            </div>
            <div className="form-group">
              <label>Company Name *</label>
              <input
                type="text" name="company" value={formData.company}
                onChange={handleChange} className="form-input"
                placeholder="e.g. TechCorp" required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label>Location *</label>
              <input
                type="text" name="location" value={formData.location}
                onChange={handleChange} className="form-input"
                placeholder="e.g. Bangalore or Remote" required
              />
            </div>
            <div className="form-group">
              <label>Salary Range</label>
              <input
                type="text" name="salary" value={formData.salary}
                onChange={handleChange} className="form-input"
                placeholder="e.g. ₹8-12 LPA"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Job Type</label>
            <select
              name="type" value={formData.type}
              onChange={handleChange} className="form-input"
            >
              {jobTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Job Description</label>
            <textarea
              name="description" value={formData.description}
              onChange={handleChange} className="form-input"
              rows="5" placeholder="Describe the role, responsibilities, and requirements..."
              style={{ resize: 'vertical' }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ width: '100%', padding: '14px', fontSize: '15px' }}
          >
            {submitting ? 'Posting...' : '📢 Post Job'}
          </button>
        </form>
      </div>

     
    </div>
  );
}

const methodColor = (m) => ({
  GET:    { background: '#d1fae5', color: '#065f46' },
  POST:   { background: '#dbeafe', color: '#1d4ed8' },
  PUT:    { background: '#fef3c7', color: '#92400e' },
  PATCH:  { background: '#ede9fe', color: '#5b21b6' },
  DELETE: { background: '#fee2e2', color: '#991b1b' },
}[m] || {});

const styles = {
  apiRow: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '6px 0', borderBottom: '1px solid #e5e7eb', fontSize: '13px'
  },
  methodBadge: {
    padding: '2px 8px', borderRadius: '4px',
    fontSize: '11px', fontWeight: '700', minWidth: '56px', textAlign: 'center'
  },
  path: { fontFamily: 'monospace', color: '#4f46e5', flex: 1 },
  desc: { color: '#6b7280' }
};

export default PostJob;