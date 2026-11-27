const Message = require('../models/Message');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const deleteFile = require('../utils/deleteFile');

// GET /api/messages/conversations
// One entry per person you have chatted with: { user, lastMessage, unread }
exports.getConversations = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const msgs = await Message.find({ $or: [{ sender: me }, { receiver: me }] })
    .sort({ createdAt: -1 })
    .populate('sender receiver', 'username profileImage');

  const map = new Map();
  for (const m of msgs) {
    if (!m.sender || !m.receiver) continue;
    const other = m.sender._id.equals(me) ? m.receiver : m.sender;
    const key = other._id.toString();
    if (!map.has(key)) {
      map.set(key, {
        user: other,
        lastMessage: {
          _id: m._id,
          text: m.text,
          image: m.image,
          sender: m.sender._id,
          createdAt: m.createdAt,
        },
        unread: 0,
      });
    }
    if (m.receiver._id.equals(me) && !m.read) map.get(key).unread += 1;
  }
  res.json([...map.values()]);
});

// GET /api/messages/:userId  (full thread; marks incoming messages as read)
exports.getMessages = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const other = req.params.userId;

  const messages = await Message.find({
    $or: [
      { sender: me, receiver: other },
      { sender: other, receiver: me },
    ],
  }).sort({ createdAt: 1 });

  await Message.updateMany(
    { sender: other, receiver: me, read: false },
    { $set: { read: true } }
  );
  res.json(messages);
});

// PUT /api/messages/:userId/read
exports.markRead = asyncHandler(async (req, res) => {
  await Message.updateMany(
    { sender: req.params.userId, receiver: req.user._id, read: false },
    { $set: { read: true } }
  );
  res.json({ ok: true });
});

// POST /api/messages/:userId  (multipart: text, image)
exports.sendMessage = asyncHandler(async (req, res) => {
  const text = (req.body.text || '').trim();
  const image = req.file ? `/uploads/${req.file.filename}` : '';
  const receiverId = req.params.userId;

  if (!text && !image) {
    return res.status(400).json({ message: 'Message cannot be empty' });
  }
  if (receiverId === req.user._id.toString()) {
    deleteFile(image);
    return res.status(400).json({ message: 'You cannot message yourself' });
  }
  const receiver = await User.findById(receiverId).select('_id');
  if (!receiver) {
    deleteFile(image);
    return res.status(404).json({ message: 'User not found' });
  }

  const message = await Message.create({
    sender: req.user._id,
    receiver: receiverId,
    text,
    image,
  });

  // Real-time delivery to the receiver (all of their open tabs/devices)
  const io = req.app.get('io');
  if (io) io.to(receiverId).emit('newMessage', JSON.parse(JSON.stringify(message)));

  res.status(201).json(message);
});
