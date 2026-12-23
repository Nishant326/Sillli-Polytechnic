require("dotenv").config();
const cloudinary = require("cloudinary").v2;

const cloudName =
  process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUD_NAME || "";
const apiKey =
  process.env.CLOUDINARY_API_KEY || process.env.CLOUD_API_KEY || "";
const apiSecret =
  process.env.CLOUDINARY_API_SECRET || process.env.CLOUD_API_SECRET || "";

const isConfigured = Boolean(cloudName && apiKey && apiSecret);

if (isConfigured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

function isCloudinaryConfigured() {
  return isConfigured;
}

/**
 * Uploads a local file path to Cloudinary.
 * Uses resource_type "raw" for PDFs so viewing/downloading preserves original bytes & filename.
 */
async function uploadToCloudinary(localFilePath, folder, resourceType = "auto") {
  if (!isConfigured) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  const result = await cloudinary.uploader.upload(localFilePath, {
    folder,
    resource_type: resourceType,
    use_filename: true,
    unique_filename: true,
  });

  return {
    secure_url: result.secure_url,
    public_id: result.public_id,
    resource_type: result.resource_type,
    bytes: result.bytes,
  };
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadToCloudinary,
};
