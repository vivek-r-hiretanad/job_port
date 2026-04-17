const express=require('express');
const router=express.Router();

const {
    applyForJob,
    getAllApplications,
    getApplicationById,
    updateApplicationStatus,
    deleteApplication
}=require('../controllers/applicationController');


router.get('/applied',getAllApplications);
router.post('/apply',applyForJob);
router.get('/applied/:id',getApplicationById);
router.patch('/applied/:id',updateApplicationStatus);
router.delete('/applied/:id',deleteApplication);

module.exports = router;