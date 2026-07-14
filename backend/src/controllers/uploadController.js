const cloudinary = require("../config/cloudinary");

function uploadBufferToCloudinary(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "rent-flatmate-finder/listings" },
      (err, result) => {
        if (err) return reject(err);
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

// Accepts one or more image files (multipart/form-data, field name "photos")
// and returns their Cloudinary URLs. The frontend merges these URLs with any
// manually entered URLs into a single `photos` array before creating/updating
// a listing — the database only ever stores URLs, never file data.
async function uploadPhotos(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "At least one image file is required" });
    }

    const urls = await Promise.all(req.files.map((file) => uploadBufferToCloudinary(file.buffer)));

    res.status(201).json({ urls });
  } catch (err) {
    next(err);
  }
}

module.exports = { uploadPhotos };
