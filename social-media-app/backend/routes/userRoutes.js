const express = require('express');
const {
  searchUsers,
  getUserProfile,
  updateProfile,
  toggleFollow,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// NOTE: /search and /profile must be declared before /:id
router.get('/search', protect, searchUsers);
router.put('/profile', protect, upload.single('profileImage'), updateProfile);
router.get('/:id', protect, getUserProfile);
router.put('/:id/follow', protect, toggleFollow);

module.exports = router;
