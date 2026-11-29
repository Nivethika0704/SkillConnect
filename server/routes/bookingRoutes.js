const express = require('express');
const router = express.Router();
const { estimateCost, createBooking, getMyBookings, getWorkerBookings, getBookingById, updateBookingStatus, cancelBooking } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.post('/estimate', estimateCost);
router.post('/', protect, authorize('customer', 'admin'), createBooking);
router.get('/my', protect, getMyBookings);
router.get('/worker', protect, authorize('worker'), getWorkerBookings);
router.get('/:id', protect, getBookingById);
router.put('/:id/status', protect, authorize('worker', 'admin'), updateBookingStatus);
router.put('/:id/cancel', protect, cancelBooking);

module.exports = router;

