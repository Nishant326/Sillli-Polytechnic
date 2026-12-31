CREATE TABLE IF NOT EXISTS academic_records (
  student_id INT NOT NULL,
  semester TINYINT UNSIGNED NOT NULL,
  kind ENUM('attendance','marks') NOT NULL,
  subject VARCHAR(80) NOT NULL,
  item VARCHAR(80) NOT NULL,
  score DECIMAL(6,2) NOT NULL,
  maximum DECIMAL(6,2) NOT NULL,
  recorded_by INT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (student_id, semester, kind, subject, item),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
