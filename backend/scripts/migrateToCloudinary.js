/**
 * Safe, idempotent Cloudinary migration script.
 * Does NOT execute automatically and NEVER deletes original local files.
 *
 * Usage:
 *   node scripts/migrateToCloudinary.js --dry-run
 *   node scripts/migrateToCloudinary.js
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const fs = require("fs");
const path = require("path");
const db = require("../DbConfig/db");
const {
  isCloudinaryConfigured,
  uploadToCloudinary,
} = require("../cloudConfig");

const DRY_RUN = process.argv.includes("--dry-run");
const REPORT_PATH = path.join(__dirname, "migration-report.json");
const BACKEND_ROOT = path.join(__dirname, "..");

const TARGETS = [
  {
    table: "notices",
    idCol: "id",
    pathCol: "pdf_path",
    publicIdCol: "pdf_public_id",
    folder: "silli-polytechnic/notices",
    resourceType: "raw",
  },
  {
    table: "syllabus",
    idCol: "id",
    pathCol: "pdf_path",
    publicIdCol: "pdf_public_id",
    folder: "silli-polytechnic/syllabus",
    resourceType: "raw",
  },
  {
    table: "notes",
    idCol: "id",
    pathCol: "file_path",
    publicIdCol: "file_public_id",
    folder: "silli-polytechnic/notes",
    resourceType: "raw",
  },
  {
    table: "pyq",
    idCol: "id",
    pathCol: "file_path",
    publicIdCol: "file_public_id",
    folder: "silli-polytechnic/pyq",
    resourceType: "raw",
  },
  {
    table: "toppers",
    idCol: "id",
    pathCol: "file_path",
    publicIdCol: "file_public_id",
    folder: "silli-polytechnic/toppers",
    resourceType: "image",
  },
  {
    table: "events",
    idCol: "id",
    pathCol: "poster_path",
    publicIdCol: "poster_public_id",
    folder: "silli-polytechnic/events",
    resourceType: "image",
  },
  {
    table: "events",
    idCol: "id",
    pathCol: "banner_path",
    publicIdCol: "banner_public_id",
    folder: "silli-polytechnic/events",
    resourceType: "image",
  },
  {
    table: "gallery_albums",
    idCol: "id",
    pathCol: "cover_path",
    publicIdCol: "cover_public_id",
    folder: "silli-polytechnic/gallery/albums",
    resourceType: "image",
  },
  {
    table: "gallery_photos",
    idCol: "id",
    pathCol: "file_path",
    publicIdCol: "file_public_id",
    folder: "silli-polytechnic/gallery/photos",
    resourceType: "image",
  },
  {
    table: "alumni",
    idCol: "id",
    pathCol: "photo_path",
    publicIdCol: "photo_public_id",
    folder: "silli-polytechnic/alumni",
    resourceType: "image",
  },
];

async function tableExists(tableName) {
  const [rows] = await db.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`,
    [tableName]
  );
  return rows.length > 0;
}

async function ensurePublicIdColumn(tableName, columnName) {
  const [cols] = await db.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [tableName, columnName]
  );
  if (cols.length === 0) {
    if (DRY_RUN) {
      console.log(`[DRY RUN] Would add column ${tableName}.${columnName}`);
      return false;
    }
    await db.query(
      `ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` VARCHAR(255) NULL`
    );
    console.log(`Added column ${tableName}.${columnName}`);
  }
  return true;
}

async function run() {
  console.log(
    DRY_RUN
      ? "=== Cloudinary Migration (DRY RUN) ==="
      : "=== Cloudinary Migration ==="
  );

  if (!DRY_RUN && !isCloudinaryConfigured()) {
    console.error(
      "ERROR: Cloudinary credentials missing. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env."
    );
    process.exit(1);
  }

  const report = {
    startedAt: new Date().toISOString(),
    dryRun: DRY_RUN,
    summary: {
      migrated: 0,
      skippedAlreadyMigrated: 0,
      skippedEmpty: 0,
      missingLocalFile: 0,
      failed: 0,
    },
    details: [],
  };

  for (const target of TARGETS) {
    const exists = await tableExists(target.table);
    if (!exists) {
      console.log(`Skipping missing table: ${target.table}`);
      continue;
    }

    const hasPublicIdCol = await ensurePublicIdColumn(
      target.table,
      target.publicIdCol
    );

    const [rows] = await db.query(
      `SELECT \`${target.idCol}\` AS id, \`${target.pathCol}\` AS filePath FROM \`${target.table}\``
    );

    console.log(
      `\nProcessing ${target.table}.${target.pathCol} (${rows.length} rows)`
    );

    for (const row of rows) {
      const value = row.filePath ? String(row.filePath).trim() : "";

      if (!value) {
        report.summary.skippedEmpty++;
        continue;
      }

      if (/^https?:\/\/res\.cloudinary\.com\//i.test(value)) {
        report.summary.skippedAlreadyMigrated++;
        report.details.push({
          table: target.table,
          column: target.pathCol,
          id: row.id,
          status: "skipped_already_cloudinary",
          url: value,
        });
        continue;
      }

      if (/^https?:\/\//i.test(value)) {
        report.summary.skippedAlreadyMigrated++;
        continue;
      }

      const rel = value.replace(/^\/+/, "");
      const localAbsPath = path.join(BACKEND_ROOT, rel);

      if (!fs.existsSync(localAbsPath)) {
        report.summary.missingLocalFile++;
        report.details.push({
          table: target.table,
          column: target.pathCol,
          id: row.id,
          status: "missing_local_file",
          localPath: value,
        });
        console.warn(`  [MISSING] ${target.table}#${row.id}: ${value}`);
        continue;
      }

      if (DRY_RUN) {
        report.summary.migrated++;
        report.details.push({
          table: target.table,
          column: target.pathCol,
          id: row.id,
          status: "would_upload",
          localPath: value,
          folder: target.folder,
        });
        console.log(`  [DRY RUN] Would upload ${value} -> ${target.folder}`);
        continue;
      }

      try {
        const uploaded = await uploadToCloudinary(
          localAbsPath,
          target.folder,
          target.resourceType
        );

        if (hasPublicIdCol) {
          await db.query(
            `UPDATE \`${target.table}\` SET \`${target.pathCol}\` = ?, \`${target.publicIdCol}\` = ? WHERE \`${target.idCol}\` = ?`,
            [uploaded.secure_url, uploaded.public_id, row.id]
          );
        } else {
          await db.query(
            `UPDATE \`${target.table}\` SET \`${target.pathCol}\` = ? WHERE \`${target.idCol}\` = ?`,
            [uploaded.secure_url, row.id]
          );
        }

        report.summary.migrated++;
        report.details.push({
          table: target.table,
          column: target.pathCol,
          id: row.id,
          status: "migrated",
          localPath: value,
          secureUrl: uploaded.secure_url,
          publicId: uploaded.public_id,
        });
        console.log(`  [OK] ${target.table}#${row.id} -> ${uploaded.public_id}`);
      } catch (err) {
        report.summary.failed++;
        report.details.push({
          table: target.table,
          column: target.pathCol,
          id: row.id,
          status: "failed",
          localPath: value,
          error: err.message,
        });
        console.error(`  [FAIL] ${target.table}#${row.id}: ${err.message}`);
      }
    }
  }

  report.finishedAt = new Date().toISOString();
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2), "utf8");

  console.log("\n=== Migration Summary ===");
  console.log(JSON.stringify(report.summary, null, 2));
  console.log(`Report saved to: ${REPORT_PATH}`);
  console.log("Local files were NOT deleted.");
  process.exit(0);
}

run().catch((err) => {
  console.error("Fatal migration error:", err);
  process.exit(1);
});
