const db = require("./db");

async function initTables() {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(80) NOT NULL DEFAULT 'Technical',
        description TEXT,
        event_date DATE NOT NULL,
        event_time VARCHAR(60),
        venue VARCHAR(255),
        status ENUM('Upcoming', 'Ongoing', 'Completed') NOT NULL DEFAULT 'Upcoming',
        registration_url VARCHAR(500),
        poster_path VARCHAR(500),
        banner_path VARCHAR(500),
        is_featured BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS gallery_albums (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL DEFAULT 'Other College Activities',
        description TEXT,
        event_id INT NULL,
        event_date DATE NULL,
        cover_path VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS gallery_photos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        album_id INT NULL,
        category VARCHAR(100) NOT NULL DEFAULT 'Other College Activities',
        caption VARCHAR(255),
        photo_date DATE NULL,
        file_path VARCHAR(500) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_gallery_album
          FOREIGN KEY (album_id) REFERENCES gallery_albums(id)
          ON DELETE SET NULL
      )
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS alumni (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        graduation_year INT NOT NULL,
        branch VARCHAR(100) NOT NULL,
        company VARCHAR(255),
        job_role VARCHAR(255),
        location VARCHAR(255),
        bio TEXT,
        achievements TEXT,
        photo_path VARCHAR(500),
        linkedin_url VARCHAR(500),
        is_featured BOOLEAN NOT NULL DEFAULT FALSE,
        status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Approved',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Safely add academic_year column to existing toppers table without modifying existing data
    try {
      const [cols] = await db.query(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'toppers' AND COLUMN_NAME = 'academic_year'`
      );
      if (cols.length === 0) {
        const [tableExists] = await db.query(
          `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
           WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'toppers'`
        );
        if (tableExists.length > 0) {
          await db.query(
            `ALTER TABLE toppers ADD COLUMN academic_year VARCHAR(20) NULL`
          );
          console.log("Added optional academic_year column to toppers table");
        }
      }
    } catch (colErr) {
      console.warn("Could not check/add toppers.academic_year:", colErr.message);
    }

    const schema = require("node:fs").readFileSync(require("node:path").join(__dirname, "academics.sql"), "utf8");
    await db.query(schema);
    console.log("Extended platform tables verified");
  } catch (err) {
    console.error("Table initialization warning:", err.message);
  }
}

module.exports = initTables;
