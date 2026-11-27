const fs = require('fs');
const path = require('path');

// Deletes a file previously saved under /uploads (path stored in DB like "/uploads/abc.jpg")
module.exports = (filePath) => {
  if (!filePath || !filePath.startsWith('/uploads/')) return;
  const full = path.join(__dirname, '..', 'uploads', path.basename(filePath));
  fs.unlink(full, () => {});
};
