import React from 'react';
import { useNavigate } from 'react-router-dom';
//onSelct is func from parent used when user clicks on it
function JobCard({ job, onSelect }) {
    const navigate = useNavigate();

    const getBadgeClass = (type) => {
        const map = {
            'Full -time': 'badge-blue',
            'Part-time': "badge-green",
            'Contract': "badge-yellow",
            "Internship": "badge-red"
        };
        return map[type] || 'badge-blue';
    };
// Date functions 
    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };
//Runs when button is clicked 
    const handleViewDetails = () => {
        if (onSelect) onSelect(job);//if parent sent func ,call it ..pass cur job....child ->parent comm
        navigate(`/job/${job.id}`);//dynamic route
    };

    return (
        <div style={styles.card}>
            <div style={styles.header}>
                <div style={styles.avatar}>
                    {job.company.charAt(0)}
                </div>

                <div style={{ flex: 1 }}>
                    <h3 style={styles.title}>{job.title}</h3>
                    <p style={styles.company}>{job.company}</p>
                </div>

                <span className={`badge ${getBadgeClass(job.type)}`}>
                    {job.type || 'Full-time'}
                </span>
            </div>
            <div style={styles.meta}>
                <span style={styles.metaItem}>📍 {job.location}</span>
                {/* //conditional rendering ...if salary present display it ..otherwise hide it */}
                {
                    job.salary && (
                        <span style={styles.metaItem}>💰  ₹  {job.salary}</span>
                    )
                }
                <span style={styles.metaItem}>📅 {formatDate(job.created_at)}</span>
            </div>
             
            {job.description && (
                <p style={styles.desc}>
                    {job.description.length > 120
                        ? job.description.substring(0, 120) + '...'
                        : job.description
                    }
                </p>
            )}
            {/* //action button  ...when clicked call onSelect..navigate to details page */}
            <button
                onClick={handleViewDetails}
                className='btn btn-primary'
                style={{ marginTop: '12px', width: "100%" }}
            >
                View Details & Apply
            </button>

        </div>
    );
}


const styles = {
    card: {
        background: 'white',
        borderRadius: '14px',
        padding: '20px',
        boxShadow: "0 2px 12px rgba(0,0,0,0.,7)",
        border: '1px solid #e5e7eb',
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'pointer'
    },
    header: {
        display: 'flex',
        alignItems: 'flex-start',
        gap: "14px",
        marginBottom: '12px'
    },
    avatar: {
        width: '48px',
        height: "48px",
        borderRadius: '12px',
        background: 'linear-gradient(135deg,#4f46e5,#7c3aed)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '20px',
        fontWeight: "700",
        flexShrink: 0
    },
    title: { fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '2px' },
    company: { fontSize: '13px', color: '#6b7280', fontWeight: '500' },
    meta: { display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '10px' },
    metaItem: { fontSize: '13px', color: '#6b7280' },
    desc: { fontSize: '13px', color: '#6b7280', lineHeight: '1.5' }
}




export default JobCard;