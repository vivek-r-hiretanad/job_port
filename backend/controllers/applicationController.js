const db = require('../db/connection');

const applyForJob = async (req, res) => {
    try {
        const { job_id, applicant_name, email, resume_link, cover_letter } = req.body;
        if (!job_id || !applicant_name || !email) {
            return res.status(400).json({ success: false, message: "Job ID ,name and email are required" });
        }
        if (!email.includes('@')) {
            return res.status(400).json({
                success: false,
                message: "Invalid email"
            });
        }
        const [job] = await db.execute("SELECT id FROM jobs WHERE id=?", [job_id]);
        if (job.length === 0) {
            return res.status(404).json({ success: false, message: "Job not found" });
        }
        const [existing] = await db.execute('SELECT id FROM applications WHERE job_id= ? AND email = ?', [job_id, email]);
        if (existing.length > 0) {
            return res.status(409).json({ success: false, message: "You already applied for this job" });
        }
        const [result] = await db.execute('INSERT INTO applications  (job_id, applicant_name, email, resume_link, cover_letter) VALUES (?, ?, ?, ?, ?)', [job_id, applicant_name, email, resume_link || null, cover_letter || null]);
        res.status(201).json({ success: true, message: 'Application submitted successfully!', data: { id: result.insertId, job_id, applicant_name, email } });
    } catch (error) {
        console.error('Error submitting application:', error);
        res.status(500).json({ success: false, message: 'Failed to submit application' });
    }
}


const getAllApplications = async (req, res) => {
    try {
        // SQL JOIN: combines data from two tables using job_id
        const [rows] = await db.execute(`
      SELECT 
        a.id, a.applicant_name, a.email, a.resume_link, 
        a.cover_letter, a.status, a.applied_at,
        j.title AS job_title, j.company, j.location
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      ORDER BY a.applied_at DESC
    `);

        res.json({ success: true, data: rows, count: rows.length });

    } catch (error) {
        console.error('Error fetching applications:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch applications' });
    }
};

const getApplicationById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.execute(`
      SELECT a.*, j.title AS job_title, j.company, j.location
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      WHERE a.id = ?
    `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        res.json({ success: true, data: rows[0] });

    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch application' });
    }
};

const updateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const validStatuses = ['pending', 'accepted', 'rejected', 'reviewing'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status value" });
        }
        const [result] = await db.execute("UPDATE applications SET status =? WHERE id = ?", [status, id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }
        res.json({ success: true, message: `Application status updated to "${status}"` });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update status' });
    }
}

const deleteApplication = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.execute("DELETE  FROM applications WHERE id=?", [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }
        res.json({ success: true, message: "Application withdrawn successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete application' });
    }

}


module.exports = {
    applyForJob,
    getAllApplications,
    getApplicationById,
    updateApplicationStatus,
    deleteApplication
};