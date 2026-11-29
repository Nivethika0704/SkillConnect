const express = require('express');
const router = express.Router();
const { getDashboard, getUsers, getPendingWorkers, verifyWorker, rejectWorker, getAllBookings, getComplaints, updateComplaint } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.get('/workers/pending', getPendingWorkers);
router.put('/workers/:id/verify', verifyWorker);
router.put('/workers/:id/reject', rejectWorker);
router.get('/bookings', getAllBookings);
router.get('/complaints', getComplaints);
router.put('/complaints/:id', updateComplaint);

module.exports = router;

