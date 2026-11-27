const express = require('express');
const {
  createPost,
  getPosts,
  getUserPosts,
  toggleLike,
  addComment,
  deleteComment,
  deletePost,
} = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', protect, getPosts);
router.post('/', protect, upload.single('image'), createPost);
router.get('/user/:userId', protect, getUserPosts);
router.put('/:id/like', protect, toggleLike);
router.post('/:id/comments', protect, addComment);
router.delete('/:id/comments/:commentId', protect, deleteComment);
router.delete('/:id', protect, deletePost);

module.exports = router;
