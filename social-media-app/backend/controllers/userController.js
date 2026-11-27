const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const deleteFile = require('../utils/deleteFile');
const sanitizeUser = require('../utils/sanitizeUser');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/users/search?q=term  (no q => suggested people)
exports.searchUsers = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  const filter = { _id: { $ne: req.user._id } };
  if (q) filter.username = { $regex: escapeRegex(q), $options: 'i' };
  const users = await User.find(filter)
    .select('username profileImage bio')
    .sort({ createdAt: -1 })
    .limit(20);
  res.json(users);
});

// GET /api/users/:id
exports.getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password -email');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

// PUT /api/users/profile   (multipart: username, bio, profileImage, removeImage)
exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { username, bio, removeImage } = req.body;
  const newImage = req.file ? `/uploads/${req.file.filename}` : '';

  if (username && username.trim() && username.trim() !== user.username) {
    const taken = await User.findOne({ username: username.trim() });
    if (taken) {
      deleteFile(newImage);
      return res.status(400).json({ message: 'Username is already taken' });
    }
    user.username = username.trim();
  }
  if (bio !== undefined) user.bio = bio.trim().slice(0, 160);

  if (newImage) {
    deleteFile(user.profileImage);
    user.profileImage = newImage;
  } else if (removeImage === 'true') {
    deleteFile(user.profileImage);
    user.profileImage = '';
  }

  try {
    await user.save();
  } catch (err) {
    deleteFile(newImage);
    throw err;
  }
  res.json(sanitizeUser(user));
});

// PUT /api/users/:id/follow  (toggle follow / unfollow)
exports.toggleFollow = asyncHandler(async (req, res) => {
  const targetId = req.params.id;
  if (targetId === req.user._id.toString()) {
    return res.status(400).json({ message: 'You cannot follow yourself' });
  }
  const target = await User.findById(targetId);
  if (!target) return res.status(404).json({ message: 'User not found' });

  const isFollowing = target.followers.some((id) => id.equals(req.user._id));
  if (isFollowing) {
    await User.updateOne({ _id: targetId }, { $pull: { followers: req.user._id } });
    await User.updateOne({ _id: req.user._id }, { $pull: { following: target._id } });
  } else {
    await User.updateOne({ _id: targetId }, { $addToSet: { followers: req.user._id } });
    await User.updateOne({ _id: req.user._id }, { $addToSet: { following: target._id } });
  }

  const [updatedTarget, me] = await Promise.all([
    User.findById(targetId).select('followers'),
    User.findById(req.user._id).select('following'),
  ]);
  res.json({
    isFollowing: !isFollowing,
    followers: updatedTarget.followers,
    following: me.following,
  });
});
