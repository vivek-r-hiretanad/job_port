// ============================================================
// JOB RECOMMENDER COMPONENT
// FILE: frontend/src/components/JobRecommender.js
//
// REACT CONCEPTS DEMONSTRATED:
// - useState for form input, loading state, AI response
// - Controlled input (value + onChange)
// - Axios POST request to our backend AI route
// - Conditional rendering (loading spinner, error, results)
//
// WHAT IT DOES:
// User types skills → clicks "Get Recommendations" →
// Axios sends POST to /ai/recommend →
// Backend calls OpenAI →
// AI response is displayed beautifully
// ============================================================

import React, { useState } from 'react';
import axios from 'axios';

// This component receives apiBase as prop (e.g. "http://localhost:5000")
function JobRecommender({ apiBase }) {

  // ── STATE VARIABLES ──────────────────────────────────────
  const [skills, setSkills]               = useState('');           // What user typed
  const [recommendations, setRecommendations] = useState(null);     // AI's response text
  const [loading, setLoading]             = useState(false);         // Show spinner?
  const [error, setError]                 = useState(null);          // Error message
  const [jobsAnalyzed, setJobsAnalyzed]   = useState(0);            // How many jobs AI checked

  // ── EXAMPLE SKILL TAGS ───────────────────────────────────
  // Quick-click buttons so users can easily fill in skills
  const exampleSkills = ['React', 'Node.js', 'Python', 'SQL', 'Java', 'DevOps', 'React Native', 'UI/UX'];

  // Add a skill tag to the input when clicked
  const addSkillTag = (skill) => {
    setSkills(prev => {
      // Don't add duplicate skills
      if (prev.includes(skill)) return prev;
      return prev ? `${prev}, ${skill}` : skill;
    });
  };

  // ── MAIN FUNCTION: Call AI API ───────────────────────────
  const getRecommendations = async () => {
    if (!skills.trim()) {
      setError('Please enter at least one skill!');
      return;
    }

    setLoading(true);
    setError(null);
    setRecommendations(null);

    try {
      // POST request to our backend
      // Backend will call OpenAI and return recommendations
      const response = await axios.post(`${apiBase}/ai/recommend`, {
        skills: skills  // Send the user's skills as request body
      });

      if (response.data.success) {
        setRecommendations(response.data.recommendations); // Store AI text
        setJobsAnalyzed(response.data.totalJobsAnalyzed);
      }

    } catch (err) {
      // Handle different error types clearly for beginners
      if (err.response?.status === 401) {
        setError('❌ OpenAI API key is invalid. Check your backend .env file.');
      } else if (err.response?.status === 429) {
        setError('⏳ Too many AI requests. Please wait 30 seconds and try again.');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Something went wrong. Is the backend server running?');
      }
    } finally {
      setLoading(false); // Always stop loading
    }
  };

  // ── JSX / UI ─────────────────────────────────────────────
  return (
    <div style={styles.container}>

      {/* ── HEADER ─────────────────────────────────────── */}
      <div style={styles.header}>
        <span style={styles.aiIcon}>🤖</span>
        <div>
          <h2 style={styles.title}>AI Job Recommender</h2>
          <p style={styles.subtitle}>Enter your skills and AI will suggest the best matching jobs</p>
        </div>
      </div>

      {/* ── SKILL TAGS (quick-add buttons) ─────────────── */}
      <div style={styles.tagRow}>
        <span style={styles.tagLabel}>Quick add:</span>
        {exampleSkills.map(skill => (
          <button
            key={skill}
            onClick={() => addSkillTag(skill)}
            style={{
              ...styles.tag,
              // Highlight tag if already added
              background: skills.includes(skill) ? '#4f46e5' : '#f3f4f6',
              color:      skills.includes(skill) ? 'white'   : '#374151'
            }}
          >
            {skill}
          </button>
        ))}
      </div>

      {/* ── SKILLS INPUT ───────────────────────────────── */}
      <div style={styles.inputRow}>
        <input
          type="text"
          value={skills}                              // Controlled input — state drives value
          onChange={(e) => setSkills(e.target.value)} // Update state on every keystroke
          placeholder="e.g. React, Node.js, SQL, Python..."
          style={styles.input}
          onKeyDown={(e) => e.key === 'Enter' && getRecommendations()} // Allow Enter key
        />
        <button
          onClick={getRecommendations}
          disabled={loading || !skills.trim()}
          style={{
            ...styles.button,
            opacity: (loading || !skills.trim()) ? 0.6 : 1
          }}
        >
          {loading ? '⏳ Thinking...' : '✨ Get Recommendations'}
        </button>
      </div>

      {/* ── CLEAR BUTTON ───────────────────────────────── */}
      {skills && (
        <button
          onClick={() => { setSkills(''); setRecommendations(null); setError(null); }}
          style={styles.clearBtn}
        >
          Clear
        </button>
      )}

      {/* ── LOADING STATE ──────────────────────────────── */}
      {loading && (
        <div style={styles.loadingBox}>
          <div style={styles.spinner}></div>
          <p style={{ color: '#6b7280', marginTop: '10px', fontSize: '14px' }}>
            AI is analyzing {jobsAnalyzed || 'all'} jobs for your skills...
          </p>
        </div>
      )}

      {/* ── ERROR STATE ────────────────────────────────── */}
      {error && (
        <div style={styles.errorBox}>
          {error}
        </div>
      )}

      {/* ── AI RECOMMENDATIONS RESULT ──────────────────── */}
      {recommendations && !loading && (
        <div style={styles.resultBox}>
          {/* Header row */}
          <div style={styles.resultHeader}>
            <span style={{ fontSize: '16px' }}>🎯</span>
            <span style={styles.resultTitle}>
              AI Recommendations for: <strong>{skills}</strong>
            </span>
            <span style={styles.analyzedBadge}>
              {jobsAnalyzed} jobs analyzed
            </span>
          </div>

          {/* AI response text — render line breaks as separate paragraphs */}
          <div style={styles.resultText}>
            {recommendations.split('\n').map((line, index) => (
              <p key={index} style={{
                marginBottom: '8px',
                // Bold lines that look like headings (start with numbers or #)
                fontWeight: (line.match(/^\d+\./) || line.startsWith('#')) ? '600' : '400',
                color: (line.match(/^\d+\./) || line.startsWith('#')) ? '#1e1b4b' : '#374151'
              }}>
                {line}
              </p>
            ))}
          </div>

          {/* Try again button */}
          <button
            onClick={() => { setRecommendations(null); setSkills(''); }}
            style={styles.tryAgainBtn}
          >
            Try Different Skills
          </button>
        </div>
      )}

    </div>
  );
}

// ── STYLES ───────────────────────────────────────────────────
const styles = {
  container: {
    background: 'white',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid #e5e7eb',
    boxShadow: '0 4px 20px rgba(79,70,229,0.08)',
    marginBottom: '24px'
  },
  header: {
    display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '20px'
  },
  aiIcon: { fontSize: '32px' },
  title: {
    fontSize: '20px', fontWeight: '700', color: '#111827', marginBottom: '4px'
  },
  subtitle: { fontSize: '13px', color: '#6b7280' },
  tagRow: {
    display: 'flex', flexWrap: 'wrap', gap: '8px',
    alignItems: 'center', marginBottom: '14px'
  },
  tagLabel: { fontSize: '12px', color: '#9ca3af', fontWeight: '500' },
  tag: {
    padding: '4px 12px', borderRadius: '20px', border: 'none',
    fontSize: '12px', fontWeight: '500', cursor: 'pointer', transition: 'all 0.15s'
  },
  inputRow: { display: 'flex', gap: '10px', marginBottom: '8px' },
  input: {
    flex: 1, padding: '11px 14px', border: '2px solid #e5e7eb',
    borderRadius: '10px', fontSize: '14px', outline: 'none',
    transition: 'border-color 0.2s'
  },
  button: {
    padding: '11px 20px', background: '#4f46e5', color: 'white',
    border: 'none', borderRadius: '10px', fontSize: '14px',
    fontWeight: '600', cursor: 'pointer', whiteSpace: 'nowrap'
  },
  clearBtn: {
    background: 'none', border: 'none', color: '#9ca3af',
    fontSize: '12px', cursor: 'pointer', marginBottom: '12px'
  },
  loadingBox: {
    textAlign: 'center', padding: '32px 20px',
    background: '#f9fafb', borderRadius: '10px', marginTop: '14px'
  },
  spinner: {
    width: '32px', height: '32px',
    border: '3px solid #e5e7eb', borderTop: '3px solid #4f46e5',
    borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto'
  },
  errorBox: {
    background: '#fef2f2', border: '1px solid #fecaca',
    borderRadius: '10px', padding: '14px 16px',
    color: '#991b1b', fontSize: '14px', marginTop: '12px'
  },
  resultBox: {
    background: 'linear-gradient(135deg, #f0f0ff 0%, #faf5ff 100%)',
    border: '1px solid #c4b5fd', borderRadius: '12px',
    padding: '20px', marginTop: '16px'
  },
  resultHeader: {
    display: 'flex', alignItems: 'center', gap: '10px',
    marginBottom: '16px', flexWrap: 'wrap'
  },
  resultTitle: { fontSize: '14px', color: '#374151', flex: 1 },
  analyzedBadge: {
    background: '#ede9fe', color: '#5b21b6',
    padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600'
  },
  resultText: { lineHeight: '1.7' },
  tryAgainBtn: {
    marginTop: '16px', background: 'none', border: '1px solid #a78bfa',
    color: '#5b21b6', padding: '7px 16px', borderRadius: '8px',
    fontSize: '13px', cursor: 'pointer'
  }
};

// Add spinner keyframe animation to document
const styleEl = document.createElement('style');
styleEl.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
document.head.appendChild(styleEl);

export default JobRecommender;