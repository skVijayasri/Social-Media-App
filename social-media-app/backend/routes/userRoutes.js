const express = require("express");

const {
  getProfile,
  updateProfile,
  toggleFollow,
} = require("../controllers/userController");

const {
  protect,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/:id",
  getProfile
);

router.put(
  "/profile/update",
  protect,
  updateProfile
);

router.put(
  "/:id/follow",
  protect,
  toggleFollow
);

module.exports = router;