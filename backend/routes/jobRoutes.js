const express=require('express');
const router=express.Router();
const {
getAllJobs,
getJobById,
createJob,
updateJob,
patchJob,
deleteJob
} = require('../controllers/jobController');

router.route('/')
    .get(getAllJobs)
    .post(createJob);

router.route('/:id')
    .get(getJobById)
    .put(updateJob)
    .patch(patchJob)
    .delete(deleteJob);



module.exports = router;