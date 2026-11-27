const Post = require('../models/Post');
const asyncHandler = require('../utils/asyncHandler');
const deleteFile = require('../utils/deleteFile');

const populateOpts = [
  { path: 'user', select: 'username profileImage' },
  { path: 'comments.user', select: 'username profileImage' },
];

// POST /api/posts  (multipart: text, image)
exports.createPost = asyncHandler(async (req, res) => {
  const text = (req.body.text || '').trim();
  const image = req.file ? `/uploads/${req.file.filename}` : '';
  if (!text && !image) {
    return res.status(400).json({ message: 'Write something or add an image' });
  }
  let post = await Post.create({ user: req.user._id, text, image });
  post = await post.populate(populateOpts);
  res.status(201).json(post);
});

// GET /api/posts?scope=all|following
exports.getPosts = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.scope === 'following') {
    filter.user = { $in: [...req.user.following, req.user._id] };
  }
  const posts = await Post.find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .populate(populateOpts);
  res.json(posts);
});

// GET /api/posts/user/:userId
exports.getUserPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find({ user: req.params.userId })
    .sort({ createdAt: -1 })
    .populate(populateOpts);
  res.json(posts);
});

// PUT /api/posts/:id/like  (toggle)
exports.toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const liked = post.likes.some((id) => id.equals(req.user._id));
  if (liked) post.likes.pull(req.user._id);
  else post.likes.push(req.user._id);
  await post.save();
  res.json({ likes: post.likes });
});

// POST /api/posts/:id/comments
exports.addComment = asyncHandler(async (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text) return res.status(400).json({ message: 'Comment cannot be empty' });

  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  post.comments.push({ user: req.user._id, text });
  await post.save();
  await post.populate(populateOpts);
  res.status(201).json(post);
});

// DELETE /api/posts/:id/comments/:commentId  (comment author or post owner)
exports.deleteComment = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const comment = post.comments.id(req.params.commentId);
  if (!comment) return res.status(404).json({ message: 'Comment not found' });

  const isAuthor = comment.user.equals(req.user._id);
  const isPostOwner = post.user.equals(req.user._id);
  if (!isAuthor && !isPostOwner) {
    return res.status(403).json({ message: 'Not allowed to delete this comment' });
  }

  post.comments.pull({ _id: req.params.commentId });
  await post.save();
  await post.populate(populateOpts);
  res.json(post);
});

// DELETE /api/posts/:id
exports.deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (!post.user.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only delete your own posts' });
  }
  deleteFile(post.image);
  await post.deleteOne();
  res.json({ message: 'Post deleted' });
});
