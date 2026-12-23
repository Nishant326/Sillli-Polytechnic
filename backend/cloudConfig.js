require("dotenv").config();
const cloudinary = require("cloudinary").v2;

function cleanEnv(val) {
  return String(val || "")
    .trim()
    .replace(/^['"]|['"]$/g, "");
}

const cloudName = cleanEnv(
  process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUD_NAME
);
const apiKey = cleanEnv(
  process.env.CLOUDINARY_API_KEY || process.env.CLOUD_API_KEY
);
const apiSecret = cleanEnv(
  process.env.CLOUDINARY_API_SECRET || process.env.CLOUD_API_SECRET
);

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

  try {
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
  } catch (err) {
    console.error("Cloudinary upload failed:", {
      http_code: err?.http_code,
      name: err?.name,
      message: err?.message,
      cloudNameSet: Boolean(cloudName),
      cloudName,
      resourceType,
      folder,
    });
    if (err?.http_code === 403 || err?.http_code === 401) {
      throw new Error(
        `Cloudinary rejected upload (HTTP ${err.http_code}). Check CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET in Render and enable "Allow delivery of PDF and ZIP files" in Cloudinary Settings -> Security.`
      );
    }
    throw err;
  }
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadToCloudinary,
};
