const express = require('express');
const router = express.Router();
const { getWorkers, getNearbyWorkers, getWorkerById, createWorkerProfile, updateWorkerProfile, updateAvailability } = require('../controllers/workerController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getWorkers);
router.get('/nearby', getNearbyWorkers);
router.post('/profile', protect, authorize('worker'), createWorkerProfile);
router.put('/profile', protect, authorize('worker'), updateWorkerProfile);
router.put('/availability', protect, authorize('worker'), updateAvailability);
router.get('/:id', getWorkerById);

module.exports = router;

