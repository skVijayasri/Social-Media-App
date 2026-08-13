const Post = require("../models/Post");

const createPost = async (req, res) => {
  try {
    const {
      content,
      image,
    } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        message: "Post content is required.",
      });
    }

    const post = await Post.create({
      content: content.trim(),
      image: image || "",
      author: req.user._id,
    });

    const populatedPost =
      await Post.findById(post._id)
        .populate(
          "author",
          "name email profileImage"
        );

    res.status(201).json({
      message: "Post created successfully.",
      post: populatedPost,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getPosts = async (req, res) => {
  try {
    const posts =
      await Post.find()
        .populate(
          "author",
          "name email profileImage"
        )
        .populate(
          "comments.user",
          "name"
        )
        .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getPost = async (req, res) => {
  try {
    const post =
      await Post.findById(req.params.id)
        .populate(
          "author",
          "name email profileImage"
        )
        .populate(
          "comments.user",
          "name"
        );

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const deletePost = async (req, res) => {
  try {
    const post =
      await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    if (
      post.author.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You can only delete your own posts.",
      });
    }

    await post.deleteOne();

    res.json({
      message: "Post deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const toggleLike = async (req, res) => {
  try {
    const post =
      await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    const userId =
      req.user._id.toString();

    const alreadyLiked =
      post.likes.some(
        (id) => id.toString() === userId
      );

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== userId
      );
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();

    res.json({
      message: alreadyLiked
        ? "Post unliked."
        : "Post liked.",
      likes: post.likes,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const addComment = async (req, res) => {
  try {
    const {
      text,
    } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Comment cannot be empty.",
      });
    }

    const post =
      await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    post.comments.push({
      user: req.user._id,
      text: text.trim(),
    });

    await post.save();

    const updatedPost =
      await Post.findById(post._id)
        .populate(
          "author",
          "name email profileImage"
        )
        .populate(
          "comments.user",
          "name"
        );

    res.json({
      message: "Comment added.",
      post: updatedPost,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createPost,
  getPosts,
  getPost,
  deletePost,
  toggleLike,
  addComment,
};