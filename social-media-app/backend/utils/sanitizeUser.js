// Safe user object to send to the client (never includes the password hash)
module.exports = (u) => ({
  _id: u._id,
  username: u.username,
  email: u.email,
  profileImage: u.profileImage,
  bio: u.bio,
  followers: u.followers,
  following: u.following,
  createdAt: u.createdAt,
});