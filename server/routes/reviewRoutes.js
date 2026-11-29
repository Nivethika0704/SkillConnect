const express = require('express');
const router = express.Router();
const { createReview, getWorkerReviews, getMyReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('customer'), createReview);
router.get('/my', protect, getMyReviews);
router.get('/worker/:id', getWorkerReviews);

module.exports = router;

