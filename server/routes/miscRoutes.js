const express = require('express');
const router = express.Router();
const { getConversations, getMessagesWithUser, sendMessage, createComplaint, getMyComplaints } = require('../controllers/chatAndComplaintController');
const { protect } = require('../middleware/auth');

router.get('/messages', protect, getConversations);
router.get('/messages/:peerUserId', protect, getMessagesWithUser);
router.post('/messages', protect, sendMessage);
router.post('/complaints', protect, createComplaint);
router.get('/complaints/my', protect, getMyComplaints);

module.exports = router;

