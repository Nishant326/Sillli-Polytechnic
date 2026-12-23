require("dotenv").config();
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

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

function isCloudinaryConfigured() {
  return isConfigured;
}

function getMimeType(filePath) {
  const ext = path.extname(filePath || "").toLowerCase();
  const map = {
    ".pdf": "application/pdf",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".avif": "image/avif",
  };
  return map[ext] || "application/octet-stream";
}

function buildSignature(params) {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== "")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${sorted}${apiSecret}`)
    .digest("hex");
}

async function performSignedUpload(localFilePath, folder, resourceType) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signParams = { folder, timestamp };
  const signature = buildSignature(signParams);

  const fileBuffer = fs.readFileSync(localFilePath);
  const filename = path.basename(localFilePath);
  const mimeType = getMimeType(localFilePath);

  const formData = new FormData();
  formData.append("file", new Blob([fileBuffer], { type: mimeType }), filename);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", folder);
  formData.append("signature", signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    cloudName
  )}/${resourceType}/upload`;

  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });

  const rawText = await response.text();
  let data = null;
  try {
    data = JSON.parse(rawText);
  } catch {
    data = null;
  }

  if (!response.ok) {
    const cloudMsg =
      data?.error?.message ||
      rawText.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220) ||
      "Unknown Cloudinary error";

    console.error("Cloudinary upload failed:", {
      status: response.status,
      resourceType,
      folder,
      cloudName,
      message: cloudMsg,
    });

    const err = new Error(
      `Cloudinary error (HTTP ${response.status}): ${cloudMsg}`
    );
    err.http_code = response.status;
    throw err;
  }

  return {
    secure_url: data.secure_url,
    public_id: data.public_id,
    resource_type: data.resource_type,
    bytes: data.bytes,
  };
}

/**
 * Uploads a local file to Cloudinary using the signed REST API (native fetch + crypto).
 * Avoids legacy cloudinary v1.29.0 UnexpectedResponse bugs and surfaces real error messages.
 */
async function uploadToCloudinary(localFilePath, folder, resourceType = "auto") {
  if (!isConfigured) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  // Try requested resource type first; for PDFs fall back between "auto" and "raw" if rejected
  try {
    return await performSignedUpload(localFilePath, folder, resourceType);
  } catch (firstErr) {
    if (resourceType === "raw" || resourceType === "auto") {
      const altType = resourceType === "raw" ? "auto" : "raw";
      if (firstErr.http_code === 400 || firstErr.http_code === 403) {
        try {
          return await performSignedUpload(localFilePath, folder, altType);
        } catch {
          throw firstErr;
        }
      }
    }
    throw firstErr;
  }
}

module.exports = {
  isCloudinaryConfigured,
  uploadToCloudinary,
};
