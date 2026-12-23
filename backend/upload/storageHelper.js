const fs = require("fs");
const path = require("path");
const {
  isCloudinaryConfigured,
  uploadToCloudinary,
} = require("../cloudConfig");

/**
 * Persists a multer-uploaded file.
 * - If Cloudinary credentials are configured: uploads to Cloudinary and removes the temp local copy.
 * - Otherwise: keeps the local file under /uploads/<localFolder>/<filename>.
 */
async function persistUploadedFile(file, { folder, localFolder, isPdf = false }) {
  if (!file) return { url: null, publicId: null };

  const localRelativePath = `/uploads/${localFolder}/${file.filename}`;

  if (!isCloudinaryConfigured()) {
    return { url: localRelativePath, publicId: null };
  }

  const diskPath = file.path || path.join(__dirname, "..", "uploads", localFolder, file.filename);
  const resourceType = isPdf ? "auto" : "image";

  const uploaded = await uploadToCloudinary(
    diskPath,
    `silli-polytechnic/${folder}`,
    resourceType
  );

  // Remove ephemeral local copy on cloud hosts once safely uploaded to Cloudinary
  try {
    if (fs.existsSync(diskPath)) {
      fs.unlinkSync(diskPath);
    }
  } catch (cleanupErr) {
    console.warn("Could not remove temp upload:", cleanupErr.message);
  }

  return {
    url: uploaded.secure_url,
    publicId: uploaded.public_id,
  };
}

module.exports = { persistUploadedFile };
