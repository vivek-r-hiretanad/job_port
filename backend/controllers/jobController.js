const db = require('../db/connection');

const getAllJobs = async (req, res) => {
    try {
        const { search, location, type } = req.query;
        let query = 'SELECT * FROM jobs WHERE 1=1';
        const params = [];
        if (search) {
            query += ' AND (title LIKE ? OR company LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);

        }
        if (location) {
            query += ' AND location LIKE ?';
            params.push(`%${location}%`);
        }
        if (type) {
            query += " AND type = ? ";
            params.push(type);
        }
        query += ' ORDER BY created_at DESC';

        const [rows] = await db.execute(query, params);
        res.json({
            success
                : true, data: rows, count: rows.length
        });

    }
    catch (error) {
        console.error("Error fetching jobs : ", error);
        res.status(500).json({
            success
                : false, message: "Failed to fetch jobs"
        });
    }
};

const getJobById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.execute('SELECT * FROM jobs WHERE id =?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Job not found' });

        }
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        console.error("Error fetching JObs", error);
        res.status(500).json({ success: false, message: 'Failed to fetch job' });
    }
}


const createJob = async (req, res) => {
    try {
        const { title, company, location, salary, description, type } = req.body;
        if (!title || !company || !location) {
            return res.status(400).json({
                success
                    : false, message: "Title,company,location are required"
            });
        }
        const [result] = await db.execute(
            'INSERT INTO jobs (title, company, location, salary, description, type) VALUES (?, ?, ?, ?, ?, ?)',
            [title, company, location, salary || null, description || null, type || 'Full-time']
        );
        res.status(201).json({
            success
                : true,
            message: 'Job created successfully',
            data: { id: result.insertId, title, company, location, salary, description, type }
        });
    } catch (error) {
        console.error("Error creating job : ", error);
        res.status(500).json({
            success
                : false, message: "Failed to create job"
        });
    }
}

const updateJob = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, company, location, salary, description, type } = req.body;
        if (!title || !company || !location) {
            return res.status(400).json({ success: false, message: 'Title,company ,location are required' });

        }
        const [result] = await db.execute(
            'UPDATE jobs SET title=?, company=?, location=?, salary=?, description=?, type=? WHERE id=?',
            [title, company, location, salary, description, type, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success
                    : false, message: 'JOBS is not updated'
            });
        }
        res.json({
            success
                : true, message: "Job updated successfully"
        });
    } catch (error) {
        console.error('Error updating job:', error);
        res.status(500).json({ success: false, message: 'Failed to update job' });
    }
}

const patchJob = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ success: false, message: 'No fields to update' });
        }
        const allowedFields = ['title', 'company', 'location', 'salary', 'description', 'type'];
        const fields = Object.keys(updates).filter(f => allowedFields.includes(f));
        const values = fields.map(f => updates[f]);
        if (fields.length === 0) {
            return res.status(400).json({ success: false, message: 'No valid fields provided' });
        }
        const setClause = fields.map(f => `${f}=?`).join(', ');
        values.push(id);
        const [result] = await db.execute(
            `UPDATE jobs SET ${setClause}  WHERE id=?`,
            values
        )
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }

        res.json({ success: true, message: 'Job partially updated' });

    } catch (error) {
        console.error('Error patching job:', error);
        res.status(500).json({ success: false, message: 'Failed to patch job' });
    }
}

const deleteJob = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.execute('DELETE FROM jobs WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }
        res.json({ success: true, message: 'Job deleted successfully' });
    } catch (error) {
        console.error('Error deleting job:', error);
        res.status(500).json({ success: false, message: 'Failed to delete job' });
    }
}

module.exports = {
    getAllJobs,
    getJobById,
    createJob,
    updateJob,
    patchJob,
    deleteJob
};