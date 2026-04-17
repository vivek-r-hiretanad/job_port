import React, { useState } from 'react';
import axios from 'axios';

function ApplyForm({ job, apiBase, onApplied, onClose }) {
    //    Form state ..each form field is stored instate.This ca.lled coontroller component 
    const [formData, setFormData] = useState({
        applicant_name: '',
        email: '',
        resume_link: '',
        cover_letter: ''
    });
    const [submitting, setSubmitting] = useState(false);//Loading stat during submit
    const [message, setMessage] = useState(null);//sucess / error message
    // event object
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,//prev data field
            [name]: value
        }));

    };

    const handleSubmit = async (e) => {
        e.preventDefault();//stops page refresh
        setSubmitting(true);
        setMessage(null);
        try {
            await axios.post(`${apiBase}/apply`, {
                job_id: job.id,
                ...formData
            });
            setMessage({ type: 'success', text: '🎉 Application submitted successfully!' });
            setFormData({ applicant_name: '', email: '', resume_link: '', cover_letter: '' });
            if (onApplied) onApplied();
            setTimeout(() => { if (onClose) onClose(); }, 2000);
        } catch (err) {
            const errMsg = err.response?.data?.message || 'Failed to submit application';
            setMessage({ type: 'error', text: `❌ ${errMsg}` });
        }
        finally {
            setSubmitting(false);
        }
    }
    return (
        <div style={styles.overlay}>
            <div style={styles.modal}>
                <div style={styles.header}>
                    <div>
                        <h2 style={styles.title}>Apply for this Position</h2>
                        <p style={styles.jobTitle}>{job.title} at {job.company}</p>
                    </div>
                    <button onClick={onClose} style={styles.closeBtn}>X</button>
                </div>
                {message && (
                    <div className={`alert alert-${message.type === 'success' ? 'success' : 'error'}`}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className='form-group'>
                        <label>Full Name * </label>
                        <input
                            type='text'
                            name='applicant_name'
                            value={formData.applicant_name}
                            onChange={handleChange}
                            className='form-input'
                            placeholder='Name'
                            required
                        ></input>
                    </div>
                    <div className='form-group'>
                        <label>Email Address *</label>
                        <input
                            type='email'
                            name='email'
                            value={formData.email}
                            onChange={handleChange}
                            className='form-input'
                            placeholder='rahul@example.com'
                            required
                        />
                    </div>
                    <div className='form-group'>
                        <label>Resume Link</label>
                        <input
                            type='url'
                            name='resume_link'
                            value={formData.resume_link}
                            onChange={handleChange}
                            className='form-input'
                            placeholder='https://drive.google.com/resume'
                        />
                    </div>

                    <div className='form-group'>
                        <label>Cover Letter</label>
                        <textarea
                            name='cover_letter'
                            value={formData.cover_letter}
                            onChange={handleChange}
                            className='form-input'
                            rows='4'
                            placeholder="Tell us how you're a great fit..."
                            style={{ resize: 'vertical' }}
                        ></textarea>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                        <button
                            type='submit'
                            className='btn btn-success'
                            disabled={submitting}
                            style={{ flex: 1 }}>
                            {submitting ? 'Submitting...' : '🚀 Submit Application'}
                        </button>
                        <button
                            type='button'
                            onClick={onClose}
                            className='btn btn-secondary'
                        >
                            Cancel
                        </button>
                    </div>
                </form>

            </div>
        </div>
    )
};


const styles = {
    overlay: {
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 200, padding: '20px'
    },
    modal: {
        background: 'white', borderRadius: '16px',
        padding: '28px', width: '100%', maxWidth: '520px',
        maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
    },
    header: {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'flex-start', marginBottom: '20px'
    },
    title: { fontSize: '20px', fontWeight: '700', color: '#111827' },
    jobTitle: { fontSize: '13px', color: '#6b7280', marginTop: '4px' },
    closeBtn: {
        background: '#f3f4f6', border: 'none',
        borderRadius: '8px', padding: '8px 12px',
        cursor: 'pointer', fontSize: '16px'
    }
};

export default ApplyForm;