-- Non-destructive schema additions for Silli Polytechnic Platform
-- Existing tables (students, notices, syllabus, notes, pyq, toppers) are preserved.

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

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
);

CREATE TABLE IF NOT EXISTS gallery_albums (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL DEFAULT 'Other College Activities',
  description TEXT,
  event_id INT NULL,
  event_date DATE NULL,
  cover_path VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_album_event (event_id),
  INDEX idx_album_category (category)
);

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
    ON DELETE SET NULL,
  INDEX idx_photo_album (album_id),
  INDEX idx_photo_category (category)
);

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
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_alumni_status (status),
  INDEX idx_alumni_branch (branch),
  INDEX idx_alumni_year (graduation_year)
);
