const express = require('express');
const {
  getConversations,
  getMessages,
  markRead,
  sendMessage,
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/conversations', protect, getConversations);
router.get('/:userId', protect, getMessages);
router.put('/:userId/read', protect, markRead);
router.post('/:userId', protect, upload.single('image'), sendMessage);

module.exports = router;
