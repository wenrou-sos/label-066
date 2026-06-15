CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS animals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  species ENUM('cat', 'dog') NOT NULL,
  breed VARCHAR(100) NOT NULL,
  age_group ENUM('young', 'adult', 'senior') NOT NULL,
  gender ENUM('male', 'female') NOT NULL,
  health_status ENUM('healthy', 'treatment', 'disabled') NOT NULL DEFAULT 'healthy',
  size ENUM('small', 'medium', 'large') NOT NULL DEFAULT 'medium',
  found_location VARCHAR(255) NOT NULL,
  found_date DATE NOT NULL,
  description TEXT,
  status ENUM('sheltered', 'adopted', 'deceased') NOT NULL DEFAULT 'sheltered',
  intake_date DATE NOT NULL DEFAULT (CURRENT_DATE),
  is_overdue BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS animal_photos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  animal_id INT NOT NULL,
  url VARCHAR(500) NOT NULL,
  is_main BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS vaccinations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  animal_id INT NOT NULL,
  vaccine_name VARCHAR(100) NOT NULL,
  vaccinate_date DATE NOT NULL,
  next_due_date DATE NOT NULL,
  veterinarian VARCHAR(100),
  notes TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sterilizations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  animal_id INT NOT NULL UNIQUE,
  surgery_date DATE NOT NULL,
  veterinarian VARCHAR(100),
  notes TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS adoption_applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  animal_id INT NOT NULL,
  applicant_name VARCHAR(100) NOT NULL,
  applicant_phone VARCHAR(20) NOT NULL,
  applicant_email VARCHAR(100),
  housing_type ENUM('rent', 'own') NOT NULL,
  has_balcony BOOLEAN NOT NULL DEFAULT FALSE,
  balcony_sealed BOOLEAN NOT NULL DEFAULT FALSE,
  pet_experience TEXT,
  family_opinion TEXT,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  review_note TEXT,
  pickup_date DATE,
  follow_up_date DATE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE
);

CREATE INDEX idx_animals_status ON animals(status);
CREATE INDEX idx_animals_species ON animals(species);
CREATE INDEX idx_animals_is_overdue ON animals(is_overdue);
CREATE INDEX idx_vaccinations_next_due ON vaccinations(next_due_date);
CREATE INDEX idx_applications_status ON adoption_applications(status);
CREATE INDEX idx_applications_animal_id ON adoption_applications(animal_id);

INSERT INTO users (username, password, display_name, role) VALUES ('admin', 'admin123', '管理员', 'admin');
