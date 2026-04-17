import React from 'react';
import JobCard from './JobCard';

function JobList({jobs,loading,error,onSelectJob}){
    if(loading){
        return (
            <div className ='loading'>
                <div style={{fontSize : '36px',marginBottom :'10px'}}>⏳</div>
                <p>Loading jobs ...</p>
            </div>
        );
    }

    if(error){
        return (
            <div className ='alert alert-error'>
                ❌ {error}
            </div>
        );
    }

    if(jobs.length === 0){
        return(
            <div style={styles.empty}>
                <div style={{fontSize :'48px',marginBottom:'12px'}}>🔍</div>
                <h3>No jobs found</h3>
                <p>Try different search terms or check back later.</p>
            </div>
        );
    }

    return (
        <div>
            <p style={styles.count}>
                Showing <strong>{jobs.length}</strong> job{jobs.length !== 1?'s':''}
            </p>
            <div style={styles.grid}>
                 {/*
          .map() iterates over the jobs array and returns JSX for each job.
          key={job.id} is REQUIRED by React for list items — it helps React
          track which items changed, added, or removed efficiently.
        */}
            {
                jobs.map((job)=>(
                    <JobCard key={job.id} job={job} onSelect={onSelectJob} />
                ))
            }
            </div>
        </div>
    );
}


const styles = {
  count: {
    color: '#6b7280',
    fontSize: '14px',
    marginBottom: '16px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '20px'
  },
  empty: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#6b7280'
  }
};

export default JobList;