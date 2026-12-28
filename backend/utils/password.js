const bcrypt = require("bcryptjs");

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 12;

/**
 * Generates a unique cryptographic salt per user and hashes the password.
 * bcrypt embeds the salt and cost factor inside the resulting hash string.
 */
async function hashPassword(plainPassword) {
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  return bcrypt.hash(String(plainPassword), salt);
}

/**
 * Verifies a plaintext password against a stored salted bcrypt hash.
 */
async function verifyPassword(plainPassword, storedHash) {
  if (!plainPassword || !storedHash) return false;
  return bcrypt.compare(String(plainPassword), String(storedHash));
}

module.exports = {
  SALT_ROUNDS,
  hashPassword,
  verifyPassword,
};
