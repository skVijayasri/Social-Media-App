const express = require("express");

const {
  createPost,
  getPosts,
  getPost,
  deletePost,
  toggleLike,
  addComment,
} = require("../controllers/postController");

const {
  protect,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/",
  getPosts
);

router.get(
  "/:id",
  getPost
);

router.post(
  "/",
  protect,
  createPost
);

router.delete(
  "/:id",
  protect,
  deletePost
);

router.put(
  "/:id/like",
  protect,
  toggleLike
);

router.post(
  "/:id/comment",
  protect,
  addComment
);

module.exports = router;