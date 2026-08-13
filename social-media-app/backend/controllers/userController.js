const User = require("../models/User");

const getProfile = async (req, res) => {
  try {
    const user =
      await User.findById(req.params.id)
        .select("-password")
        .populate(
          "followers",
          "name email"
        )
        .populate(
          "following",
          "name email"
        );

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const {
      name,
      bio,
      profileImage,
    } = req.body;

    const user =
      await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (name !== undefined) {
      user.name = name.trim();
    }

    if (bio !== undefined) {
      user.bio = bio.trim();
    }

    if (profileImage !== undefined) {
      user.profileImage =
        profileImage.trim();
    }

    await user.save();

    res.json({
      message: "Profile updated successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const toggleFollow = async (req, res) => {
  try {
    const targetUser =
      await User.findById(req.params.id);

    const currentUser =
      await User.findById(req.user._id);

    if (!targetUser || !currentUser) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (
      targetUser._id.toString() ===
      currentUser._id.toString()
    ) {
      return res.status(400).json({
        message: "You cannot follow yourself.",
      });
    }

    const targetId =
      targetUser._id.toString();

    const alreadyFollowing =
      currentUser.following.some(
        (id) => id.toString() === targetId
      );

    if (alreadyFollowing) {
      currentUser.following =
        currentUser.following.filter(
          (id) => id.toString() !== targetId
        );

      targetUser.followers =
        targetUser.followers.filter(
          (id) =>
            id.toString() !==
            currentUser._id.toString()
        );
    } else {
      currentUser.following.push(
        targetUser._id
      );

      targetUser.followers.push(
        currentUser._id
      );
    }

    await currentUser.save();
    await targetUser.save();

    res.json({
      message: alreadyFollowing
        ? "Unfollowed successfully."
        : "Followed successfully.",
      following: !alreadyFollowing,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  toggleFollow,
};