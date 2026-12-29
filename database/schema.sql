-- ============================================================
-- Animal Rescue & Shelter Management System — Database Schema
-- Incremental schema: tables are added module-by-module
-- ============================================================

CREATE DATABASE IF NOT EXISTS animal_rescue_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE animal_rescue_db;

-- ============================================================
-- Sprint 2: User Management & Authentication
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  address VARCHAR(255) DEFAULT NULL,
  avatar_url VARCHAR(500) DEFAULT NULL,
  role ENUM('user', 'volunteer', 'shelter_staff', 'admin') NOT NULL DEFAULT 'user',
  status ENUM('active', 'suspended', 'banned') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Sprint 3: Lost & Found Module
-- ============================================================
CREATE TABLE IF NOT EXISTS lost_found_posts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  post_type ENUM('lost', 'found') NOT NULL,
  title VARCHAR(150) NOT NULL,
  pet_name VARCHAR(80) DEFAULT NULL,
  species VARCHAR(50) NOT NULL,
  breed VARCHAR(80) DEFAULT NULL,
  color VARCHAR(80) DEFAULT NULL,
  gender ENUM('male', 'female', 'unknown') NOT NULL DEFAULT 'unknown',
  age_estimate VARCHAR(50) DEFAULT NULL,
  location VARCHAR(255) NOT NULL,
  city VARCHAR(100) DEFAULT NULL,
  event_date DATE NOT NULL,
  description TEXT NOT NULL,
  contact_phone VARCHAR(30) DEFAULT NULL,
  reward VARCHAR(80) DEFAULT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  image_public_id VARCHAR(255) DEFAULT NULL,
  status ENUM('active', 'resolved') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_lost_found_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_lf_post_type (post_type),
  INDEX idx_lf_species (species),
  INDEX idx_lf_status (status),
  INDEX idx_lf_city (city),
  INDEX idx_lf_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Sprint 4: Ownership Claim & Verification
-- ============================================================
CREATE TABLE IF NOT EXISTS ownership_claims (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  post_id INT UNSIGNED NOT NULL,
  claimant_id INT UNSIGNED NOT NULL,
  proof_description TEXT NOT NULL,
  identifying_marks VARCHAR(255) DEFAULT NULL,
  contact_phone VARCHAR(30) DEFAULT NULL,
  proof_image_url VARCHAR(500) DEFAULT NULL,
  proof_image_public_id VARCHAR(255) DEFAULT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  reviewer_id INT UNSIGNED DEFAULT NULL,
  reviewer_notes TEXT DEFAULT NULL,
  reviewed_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_claims_post FOREIGN KEY (post_id) REFERENCES lost_found_posts(id) ON DELETE CASCADE,
  CONSTRAINT fk_claims_claimant FOREIGN KEY (claimant_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_claims_reviewer FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_claims_post (post_id),
  INDEX idx_claims_claimant (claimant_id),
  INDEX idx_claims_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Sprint 5: Animal Adoption Module
-- ============================================================
CREATE TABLE IF NOT EXISTS adoption_animals (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  posted_by INT UNSIGNED NOT NULL,
  name VARCHAR(100) NOT NULL,
  species VARCHAR(50) NOT NULL,
  breed VARCHAR(100) DEFAULT NULL,
  age_group ENUM('baby', 'young', 'adult', 'senior') NOT NULL DEFAULT 'young',
  age_label VARCHAR(50) DEFAULT NULL,
  gender ENUM('male', 'female', 'unknown') NOT NULL DEFAULT 'unknown',
  size ENUM('small', 'medium', 'large') NOT NULL DEFAULT 'medium',
  color VARCHAR(80) DEFAULT NULL,
  location VARCHAR(200) NOT NULL,
  city VARCHAR(100) DEFAULT NULL,
  shelter_name VARCHAR(150) DEFAULT NULL,
  vaccinated TINYINT(1) NOT NULL DEFAULT 0,
  neutered TINYINT(1) NOT NULL DEFAULT 0,
  health_status VARCHAR(150) NOT NULL DEFAULT 'Healthy',
  temperament VARCHAR(200) DEFAULT NULL,
  adoption_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  description TEXT NOT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  image_public_id VARCHAR(255) DEFAULT NULL,
  status ENUM('available', 'pending', 'adopted') NOT NULL DEFAULT 'available',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_adoption_animal_poster FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_aa_species (species),
  INDEX idx_aa_age_group (age_group),
  INDEX idx_aa_gender (gender),
  INDEX idx_aa_status (status),
  INDEX idx_aa_city (city),
  INDEX idx_aa_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS adoption_requests (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  animal_id INT UNSIGNED NOT NULL,
  applicant_id INT UNSIGNED NOT NULL,
  applicant_phone VARCHAR(30) NOT NULL,
  applicant_address VARCHAR(255) NOT NULL,
  living_situation ENUM('apartment', 'house_with_yard', 'house_no_yard', 'other') NOT NULL DEFAULT 'apartment',
  has_other_pets TINYINT(1) NOT NULL DEFAULT 0,
  experience_notes TEXT DEFAULT NULL,
  reason TEXT NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
  reviewer_id INT UNSIGNED DEFAULT NULL,
  reviewer_notes TEXT DEFAULT NULL,
  reviewed_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_ar_animal FOREIGN KEY (animal_id) REFERENCES adoption_animals(id) ON DELETE CASCADE,
  CONSTRAINT fk_ar_applicant FOREIGN KEY (applicant_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_ar_reviewer FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_ar_animal (animal_id),
  INDEX idx_ar_applicant (applicant_id),
  INDEX idx_ar_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Sprint 6: Pet Marketplace Module
-- ============================================================
CREATE TABLE IF NOT EXISTS marketplace_listings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  seller_id INT UNSIGNED NOT NULL,
  title VARCHAR(160) NOT NULL,
  category ENUM('pet', 'food', 'accessories', 'medicine', 'other') NOT NULL DEFAULT 'pet',
  species VARCHAR(50) NOT NULL,
  breed VARCHAR(100) DEFAULT NULL,
  age_label VARCHAR(50) DEFAULT NULL,
  gender ENUM('male', 'female', 'unknown') NOT NULL DEFAULT 'unknown',
  vaccinated TINYINT(1) NOT NULL DEFAULT 0,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  negotiable TINYINT(1) NOT NULL DEFAULT 0,
  location VARCHAR(200) NOT NULL,
  city VARCHAR(100) DEFAULT NULL,
  contact_phone VARCHAR(30) DEFAULT NULL,
  description TEXT NOT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  image_public_id VARCHAR(255) DEFAULT NULL,
  status ENUM('active', 'sold', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_marketplace_seller FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_mp_seller (seller_id),
  INDEX idx_mp_category (category),
  INDEX idx_mp_species (species),
  INDEX idx_mp_status (status),
  INDEX idx_mp_price (price),
  INDEX idx_mp_city (city),
  INDEX idx_mp_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Sprint 7: Rescue Management Module
-- ============================================================
CREATE TABLE IF NOT EXISTS rescue_reports (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reporter_id INT UNSIGNED NOT NULL,
  assigned_volunteer_id INT UNSIGNED DEFAULT NULL,
  title VARCHAR(160) NOT NULL,
  animal_type VARCHAR(60) NOT NULL,
  animal_count TINYINT UNSIGNED NOT NULL DEFAULT 1,
  condition_summary VARCHAR(160) DEFAULT NULL,
  severity ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium',
  location VARCHAR(255) NOT NULL,
  city VARCHAR(100) DEFAULT NULL,
  landmark VARCHAR(200) DEFAULT NULL,
  contact_phone VARCHAR(30) NOT NULL,
  description TEXT NOT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  image_public_id VARCHAR(255) DEFAULT NULL,
  status ENUM('reported', 'dispatched', 'rescued', 'closed') NOT NULL DEFAULT 'reported',
  resolution_notes TEXT DEFAULT NULL,
  dispatched_at TIMESTAMP NULL DEFAULT NULL,
  rescued_at TIMESTAMP NULL DEFAULT NULL,
  closed_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_rescue_reporter FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_rescue_volunteer FOREIGN KEY (assigned_volunteer_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_rescue_status (status),
  INDEX idx_rescue_severity (severity),
  INDEX idx_rescue_reporter (reporter_id),
  INDEX idx_rescue_volunteer (assigned_volunteer_id),
  INDEX idx_rescue_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Sprint 8: Shelter Management & Medical Records Module
-- ============================================================
CREATE TABLE IF NOT EXISTS shelters (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  manager_id INT UNSIGNED NOT NULL,
  name VARCHAR(150) NOT NULL,
  address VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(150) DEFAULT NULL,
  capacity INT UNSIGNED NOT NULL DEFAULT 20,
  description TEXT DEFAULT NULL,
  is_verified TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('active', 'full', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_shelter_manager FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_shelter_city (city),
  INDEX idx_shelter_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS shelter_animals (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  shelter_id INT UNSIGNED NOT NULL,
  rescue_report_id INT UNSIGNED DEFAULT NULL,
  recorded_by INT UNSIGNED NOT NULL,
  name VARCHAR(100) NOT NULL,
  species VARCHAR(50) NOT NULL,
  breed VARCHAR(100) DEFAULT NULL,
  age_label VARCHAR(50) DEFAULT NULL,
  gender ENUM('male', 'female', 'unknown') NOT NULL DEFAULT 'unknown',
  color VARCHAR(80) DEFAULT NULL,
  intake_date DATE NOT NULL,
  health_status ENUM('healthy', 'under_treatment', 'recovering', 'critical') NOT NULL DEFAULT 'healthy',
  care_status ENUM('in_shelter', 'fostered', 'adopted', 'released') NOT NULL DEFAULT 'in_shelter',
  kennel_code VARCHAR(40) DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  image_public_id VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sa_shelter FOREIGN KEY (shelter_id) REFERENCES shelters(id) ON DELETE CASCADE,
  CONSTRAINT fk_sa_rescue FOREIGN KEY (rescue_report_id) REFERENCES rescue_reports(id) ON DELETE SET NULL,
  CONSTRAINT fk_sa_recorder FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_sa_shelter (shelter_id),
  INDEX idx_sa_rescue (rescue_report_id),
  INDEX idx_sa_species (species),
  INDEX idx_sa_care_status (care_status),
  INDEX idx_sa_health_status (health_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS medical_records (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  animal_id INT UNSIGNED NOT NULL,
  recorded_by INT UNSIGNED NOT NULL,
  record_type ENUM('vaccination', 'treatment', 'checkup', 'surgery', 'deworming') NOT NULL DEFAULT 'vaccination',
  title VARCHAR(160) NOT NULL,
  vet_name VARCHAR(120) NOT NULL,
  clinic_name VARCHAR(150) DEFAULT NULL,
  treatment_date DATE NOT NULL,
  next_due_date DATE DEFAULT NULL,
  medication VARCHAR(200) DEFAULT NULL,
  cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  notes TEXT DEFAULT NULL,
  status ENUM('completed', 'scheduled', 'ongoing') NOT NULL DEFAULT 'completed',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_mr_animal FOREIGN KEY (animal_id) REFERENCES shelter_animals(id) ON DELETE CASCADE,
  CONSTRAINT fk_mr_recorder FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_mr_animal (animal_id),
  INDEX idx_mr_type (record_type),
  INDEX idx_mr_due_date (next_due_date),
  INDEX idx_mr_treatment_date (treatment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
