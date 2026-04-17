

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import axios from 'axios';

import Navbar        from './components/Navbar';
import Home          from './pages/Home';
import JobDetails    from './pages/JobDetails';
import AppliedJobs   from './pages/AppliedJobs';
import PostJob       from './pages/PostJob';
import JobRecommender from './components/JobRecommender'; // AI feature 1
import ChatAssistant  from './components/ChatAssistant';  // AI feature 2

const API_BASE = 'http://localhost:5000';

// ============================================================
// App Component
// This is the ROOT component — the top of the component tree.
// All shared state lives here so it can be passed down
// as props to any child component that needs it.
//
// Component Tree:
// App
// ├── Navbar          (gets appliedCount)
// ├── Home            (gets jobs, loading, error, callbacks)
// ├── JobDetails      (gets apiBase, onApplied callback)
// ├── AppliedJobs     (gets apiBase)
// ├── PostJob         (gets apiBase, onJobAdded callback)
// ├── AIPage          (gets apiBase → passes to JobRecommender)
// └── ChatAssistant   (gets apiBase, always visible)
// ============================================================
function App() {



  const [jobs, setJobs]           = useState([]);    
  const [loading, setLoading]     = useState(false); 
  const [error, setError]         = useState(null);  
  const [searchTerm, setSearchTerm] = useState(''); 
  const [appliedCount, setAppliedCount] = useState(0); 

  useEffect(() => {
    fetchJobs();         
    fetchAppliedCount(); 
  }, []); 

  
  const fetchJobs = async (search = '') => {
    setLoading(true); 
    setError(null);   

    try {
     
      const url = search
        ? `${API_BASE}/jobs?search=${encodeURIComponent(search)}` 
        : `${API_BASE}/jobs`;

      const response = await axios.get(url); 
      setJobs(response.data.data);          
    } catch (err) {
     
      setError('Failed to load jobs. Make sure the backend is running on port 5000.');
      console.error('fetchJobs error:', err);

    } finally {
      
      setLoading(false);
    }
  };

  
  const fetchAppliedCount = async () => {
    try {
      const response = await axios.get(`${API_BASE}/applied`);

      setAppliedCount(response.data.count || 0); 
    } catch (err) {
     
      console.warn('Could not fetch applied count:', err.message);
    }
  };

 
  const handleSearch = (term) => {
    setSearchTerm(term);
    fetchJobs(term); // Re-fetch with the search term
  };

  const handleJobAdded = () => {
    fetchJobs(); // Refresh job list to include the newly posted job
  };

 
  const handleApplied = () => {
    setAppliedCount(prev => prev + 1); // Increment navbar badge count
  };

  
  return (
    <Router>

      <Navbar appliedCount={appliedCount} />

      <main style={{ minHeight: '100vh', paddingTop: '20px', paddingBottom: '40px' }}>
        <div className="container">

          <Routes>

            {/* ── HOME PAGE ─────────────────────────────────
                Path: /
                Props passed DOWN (parent → child):
                  jobs, loading, error, searchTerm → display data
                Callbacks passed DOWN (for child → parent comms):
                  onSearch   → child calls this to trigger re-fetch
                  onApplied  → child calls this after applying
            ─────────────────────────────────────────────── */}
            <Route
              path="/"
              element={
                <Home
                  jobs={jobs}
                  loading={loading}
                  error={error}
                  searchTerm={searchTerm}
                  onSearch={handleSearch}   // Callback: child notifies parent
                  onApplied={handleApplied} // Callback: child notifies parent
                  apiBase={API_BASE}
                />
              }
            />

            {/* ── JOB DETAILS PAGE ──────────────────────────
                Path: /job/3  (useParams grabs the "3")
                onApplied lets this page also increment the badge
            ─────────────────────────────────────────────── */}
            <Route
              path="/job/:id"
              element={
                <JobDetails
                  apiBase={API_BASE}
                  onApplied={handleApplied}
                />
              }
            />

            {/* ── APPLIED JOBS PAGE ─────────────────────────
                Path: /applied
                Only needs apiBase to make its own API calls
            ─────────────────────────────────────────────── */}
            <Route
              path="/applied"
              element={<AppliedJobs apiBase={API_BASE} />}
            />

            {/* ── POST A JOB PAGE ───────────────────────────
                Path: /post-job
                onJobAdded refreshes the home page job list
            ─────────────────────────────────────────────── */}
            <Route
              path="/post-job"
              element={
                <PostJob
                  apiBase={API_BASE}
                  onJobAdded={handleJobAdded}
                />
              }
            />

            {/* ── AI ASSISTANT PAGE ─────────────────────────
                Path: /ai
                FIX: This route was MISSING — added now.
                JobRecommender is rendered here as the page body.
                ChatAssistant is the floating bot (outside Routes).
            ─────────────────────────────────────────────── */}
            <Route
              path="/ai"
              element={
                <div>
                  {/* Page header */}
                  <div style={aiPageStyles.header}>
                    <h1 style={aiPageStyles.title}>🤖 AI Career Assistant</h1>
                    <p style={aiPageStyles.subtitle}>
                      Enter your skills and let AI recommend the best matching jobs from our portal
                    </p>
                  </div>

                  {/* How it works — beginner-friendly explainer */}
                  <div style={aiPageStyles.howItWorks}>
                    <span style={aiPageStyles.step}>1️⃣ Type your skills</span>
                    <span style={aiPageStyles.arrow}>→</span>
                    <span style={aiPageStyles.step}>2️⃣ AI reads all jobs from DB</span>
                    <span style={aiPageStyles.arrow}>→</span>
                    <span style={aiPageStyles.step}>3️⃣ GPT-4o-mini picks best matches</span>
                    <span style={aiPageStyles.arrow}>→</span>
                    <span style={aiPageStyles.step}>4️⃣ Results shown instantly</span>
                  </div>

                  {/* The actual AI recommender component */}
                  {/* apiBase is passed as prop so it knows where the backend is */}
                  <JobRecommender apiBase={API_BASE} />
                </div>
              }
            />

            {/* ── 404 FALLBACK ──────────────────────────────
                Catches any URL that didn't match above routes
            ─────────────────────────────────────────────── */}
            <Route
              path="*"
              element={
                <div style={aiPageStyles.notFound}>
                  <p style={{ fontSize: '48px', marginBottom: '12px' }}>🔍</p>
                  <h2>Page not found</h2>
                  <p style={{ color: '#6b7280' }}>The URL you visited doesn't exist.</p>
                </div>
              }
            />

          </Routes>
        </div>
      </main>

      {/* ── CHAT ASSISTANT ──────────────────────────────────
          Placed OUTSIDE <Routes> and OUTSIDE <main> so it
          floats over every page — the /ai route, the home
          page, job details — everywhere.

          FIX: This was imported but never placed in JSX.
          Now it's here and will appear on all pages.
      ─────────────────────────────────────────────────── */}
      <ChatAssistant apiBase={API_BASE} />

    </Router>
  );
}

// ── Styles for the AI page layout ────────────────────────────
const aiPageStyles = {
  header: {
    marginBottom: '20px'
  },
  title: {
    fontSize: '28px',
    fontWeight: '800',
    color: '#111827',
    marginBottom: '6px'
  },
  subtitle: {
    fontSize: '15px',
    color: '#6b7280'
  },
  howItWorks: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexWrap: 'wrap',
    background: '#f0f4ff',
    border: '1px solid #c7d2fe',
    borderRadius: '12px',
    padding: '14px 18px',
    marginBottom: '24px'
  },
  step: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#3730a3'
  },
  arrow: {
    color: '#a5b4fc',
    fontWeight: '700'
  },
  notFound: {
    textAlign: 'center',
    padding: '80px 20px',
    color: '#111827'
  }
};

export default App;