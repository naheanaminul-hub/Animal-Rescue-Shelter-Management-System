-- ============================================================
-- PawRescue BD — Supabase (PostgreSQL) Database Schema
-- ============================================================
-- Run this entire script inside Supabase Dashboard -> SQL Editor.
-- Safe to re-run (uses IF NOT EXISTS).
-- ============================================================

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 1. Users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  address VARCHAR(255) DEFAULT NULL,
  avatar_url VARCHAR(500) DEFAULT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'volunteer', 'shelter_staff', 'admin')),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'banned')),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 2. Lost & Found Posts
-- ============================================================
CREATE TABLE IF NOT EXISTS lost_found_posts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_type VARCHAR(10) NOT NULL CHECK (post_type IN ('lost', 'found')),
  title VARCHAR(150) NOT NULL,
  pet_name VARCHAR(80) DEFAULT NULL,
  species VARCHAR(50) NOT NULL,
  breed VARCHAR(80) DEFAULT NULL,
  color VARCHAR(80) DEFAULT NULL,
  gender VARCHAR(10) NOT NULL DEFAULT 'unknown' CHECK (gender IN ('male', 'female', 'unknown')),
  age_estimate VARCHAR(50) DEFAULT NULL,
  location VARCHAR(255) NOT NULL,
  city VARCHAR(100) DEFAULT NULL,
  event_date DATE NOT NULL,
  description TEXT NOT NULL,
  contact_phone VARCHAR(30) DEFAULT NULL,
  reward VARCHAR(80) DEFAULT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  image_public_id VARCHAR(255) DEFAULT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved')),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_lf_post_type ON lost_found_posts(post_type);
CREATE INDEX IF NOT EXISTS idx_lf_species ON lost_found_posts(species);
CREATE INDEX IF NOT EXISTS idx_lf_status ON lost_found_posts(status);
CREATE INDEX IF NOT EXISTS idx_lf_city ON lost_found_posts(city);
CREATE INDEX IF NOT EXISTS idx_lf_created_at ON lost_found_posts(created_at);

DROP TRIGGER IF EXISTS trg_lost_found_updated_at ON lost_found_posts;
CREATE TRIGGER trg_lost_found_updated_at
  BEFORE UPDATE ON lost_found_posts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 3. Ownership Claims
-- ============================================================
CREATE TABLE IF NOT EXISTS ownership_claims (
  id SERIAL PRIMARY KEY,
  post_id INTEGER NOT NULL REFERENCES lost_found_posts(id) ON DELETE CASCADE,
  claimant_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  proof_description TEXT NOT NULL,
  identifying_marks VARCHAR(255) DEFAULT NULL,
  contact_phone VARCHAR(30) DEFAULT NULL,
  proof_image_url VARCHAR(500) DEFAULT NULL,
  proof_image_public_id VARCHAR(255) DEFAULT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewer_id INTEGER DEFAULT NULL REFERENCES users(id) ON DELETE SET NULL,
  reviewer_notes TEXT DEFAULT NULL,
  reviewed_at TIMESTAMP DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_claims_post ON ownership_claims(post_id);
CREATE INDEX IF NOT EXISTS idx_claims_claimant ON ownership_claims(claimant_id);
CREATE INDEX IF NOT EXISTS idx_claims_status ON ownership_claims(status);

DROP TRIGGER IF EXISTS trg_claims_updated_at ON ownership_claims;
CREATE TRIGGER trg_claims_updated_at
  BEFORE UPDATE ON ownership_claims
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 4. Adoption Animals
-- ============================================================
CREATE TABLE IF NOT EXISTS adoption_animals (
  id SERIAL PRIMARY KEY,
  posted_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  species VARCHAR(50) NOT NULL,
  breed VARCHAR(100) DEFAULT NULL,
  age_group VARCHAR(15) NOT NULL DEFAULT 'young' CHECK (age_group IN ('baby', 'young', 'adult', 'senior')),
  age_label VARCHAR(50) DEFAULT NULL,
  gender VARCHAR(10) NOT NULL DEFAULT 'unknown' CHECK (gender IN ('male', 'female', 'unknown')),
  size VARCHAR(15) NOT NULL DEFAULT 'medium' CHECK (size IN ('small', 'medium', 'large')),
  color VARCHAR(80) DEFAULT NULL,
  location VARCHAR(200) NOT NULL,
  city VARCHAR(100) DEFAULT NULL,
  shelter_name VARCHAR(150) DEFAULT NULL,
  vaccinated SMALLINT NOT NULL DEFAULT 0,
  neutered SMALLINT NOT NULL DEFAULT 0,
  health_status VARCHAR(150) NOT NULL DEFAULT 'Healthy',
  temperament VARCHAR(200) DEFAULT NULL,
  adoption_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  description TEXT NOT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  image_public_id VARCHAR(255) DEFAULT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'pending', 'adopted')),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_aa_species ON adoption_animals(species);
CREATE INDEX IF NOT EXISTS idx_aa_age_group ON adoption_animals(age_group);
CREATE INDEX IF NOT EXISTS idx_aa_gender ON adoption_animals(gender);
CREATE INDEX IF NOT EXISTS idx_aa_status ON adoption_animals(status);
CREATE INDEX IF NOT EXISTS idx_aa_city ON adoption_animals(city);
CREATE INDEX IF NOT EXISTS idx_aa_created_at ON adoption_animals(created_at);

DROP TRIGGER IF EXISTS trg_adoption_animals_updated_at ON adoption_animals;
CREATE TRIGGER trg_adoption_animals_updated_at
  BEFORE UPDATE ON adoption_animals
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 5. Adoption Requests
-- ============================================================
CREATE TABLE IF NOT EXISTS adoption_requests (
  id SERIAL PRIMARY KEY,
  animal_id INTEGER NOT NULL REFERENCES adoption_animals(id) ON DELETE CASCADE,
  applicant_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  applicant_phone VARCHAR(30) NOT NULL,
  applicant_address VARCHAR(255) NOT NULL,
  living_situation VARCHAR(30) NOT NULL DEFAULT 'apartment' CHECK (living_situation IN ('apartment', 'house_with_yard', 'house_no_yard', 'other')),
  has_other_pets SMALLINT NOT NULL DEFAULT 0,
  experience_notes TEXT DEFAULT NULL,
  reason TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  reviewer_id INTEGER DEFAULT NULL REFERENCES users(id) ON DELETE SET NULL,
  reviewer_notes TEXT DEFAULT NULL,
  reviewed_at TIMESTAMP DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ar_animal ON adoption_requests(animal_id);
CREATE INDEX IF NOT EXISTS idx_ar_applicant ON adoption_requests(applicant_id);
CREATE INDEX IF NOT EXISTS idx_ar_status ON adoption_requests(status);

DROP TRIGGER IF EXISTS trg_adoption_requests_updated_at ON adoption_requests;
CREATE TRIGGER trg_adoption_requests_updated_at
  BEFORE UPDATE ON adoption_requests
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 6. Marketplace Listings
-- ============================================================
CREATE TABLE IF NOT EXISTS marketplace_listings (
  id SERIAL PRIMARY KEY,
  seller_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(160) NOT NULL,
  category VARCHAR(20) NOT NULL DEFAULT 'pet' CHECK (category IN ('pet', 'food', 'accessories', 'medicine', 'other')),
  species VARCHAR(50) NOT NULL,
  breed VARCHAR(100) DEFAULT NULL,
  age_label VARCHAR(50) DEFAULT NULL,
  gender VARCHAR(10) NOT NULL DEFAULT 'unknown' CHECK (gender IN ('male', 'female', 'unknown')),
  vaccinated SMALLINT NOT NULL DEFAULT 0,
  price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  negotiable SMALLINT NOT NULL DEFAULT 0,
  location VARCHAR(200) NOT NULL,
  city VARCHAR(100) DEFAULT NULL,
  contact_phone VARCHAR(30) DEFAULT NULL,
  description TEXT NOT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  image_public_id VARCHAR(255) DEFAULT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'sold', 'inactive')),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_mp_seller ON marketplace_listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_mp_category ON marketplace_listings(category);
CREATE INDEX IF NOT EXISTS idx_mp_species ON marketplace_listings(species);
CREATE INDEX IF NOT EXISTS idx_mp_status ON marketplace_listings(status);
CREATE INDEX IF NOT EXISTS idx_mp_price ON marketplace_listings(price);
CREATE INDEX IF NOT EXISTS idx_mp_city ON marketplace_listings(city);
CREATE INDEX IF NOT EXISTS idx_mp_created_at ON marketplace_listings(created_at);

DROP TRIGGER IF EXISTS trg_marketplace_updated_at ON marketplace_listings;
CREATE TRIGGER trg_marketplace_updated_at
  BEFORE UPDATE ON marketplace_listings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 7. Rescue Reports
-- ============================================================
CREATE TABLE IF NOT EXISTS rescue_reports (
  id SERIAL PRIMARY KEY,
  reporter_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_volunteer_id INTEGER DEFAULT NULL REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(160) NOT NULL,
  animal_type VARCHAR(60) NOT NULL,
  animal_count SMALLINT NOT NULL DEFAULT 1,
  condition_summary VARCHAR(160) DEFAULT NULL,
  severity VARCHAR(15) NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  location VARCHAR(255) NOT NULL,
  city VARCHAR(100) DEFAULT NULL,
  landmark VARCHAR(200) DEFAULT NULL,
  contact_phone VARCHAR(30) NOT NULL,
  description TEXT NOT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  image_public_id VARCHAR(255) DEFAULT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'reported' CHECK (status IN ('reported', 'dispatched', 'rescued', 'closed')),
  resolution_notes TEXT DEFAULT NULL,
  dispatched_at TIMESTAMP DEFAULT NULL,
  rescued_at TIMESTAMP DEFAULT NULL,
  closed_at TIMESTAMP DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_rescue_status ON rescue_reports(status);
CREATE INDEX IF NOT EXISTS idx_rescue_severity ON rescue_reports(severity);
CREATE INDEX IF NOT EXISTS idx_rescue_reporter ON rescue_reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_rescue_volunteer ON rescue_reports(assigned_volunteer_id);
CREATE INDEX IF NOT EXISTS idx_rescue_created ON rescue_reports(created_at);

DROP TRIGGER IF EXISTS trg_rescue_reports_updated_at ON rescue_reports;
CREATE TRIGGER trg_rescue_reports_updated_at
  BEFORE UPDATE ON rescue_reports
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 8. Shelters
-- ============================================================
CREATE TABLE IF NOT EXISTS shelters (
  id SERIAL PRIMARY KEY,
  manager_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  address VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(150) DEFAULT NULL,
  capacity INTEGER NOT NULL DEFAULT 20,
  description TEXT DEFAULT NULL,
  is_verified SMALLINT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'full', 'inactive')),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_shelter_city ON shelters(city);
CREATE INDEX IF NOT EXISTS idx_shelter_status ON shelters(status);

DROP TRIGGER IF EXISTS trg_shelters_updated_at ON shelters;
CREATE TRIGGER trg_shelters_updated_at
  BEFORE UPDATE ON shelters
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 9. Shelter Animals
-- ============================================================
CREATE TABLE IF NOT EXISTS shelter_animals (
  id SERIAL PRIMARY KEY,
  shelter_id INTEGER NOT NULL REFERENCES shelters(id) ON DELETE CASCADE,
  rescue_report_id INTEGER DEFAULT NULL REFERENCES rescue_reports(id) ON DELETE SET NULL,
  recorded_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  species VARCHAR(50) NOT NULL,
  breed VARCHAR(100) DEFAULT NULL,
  age_label VARCHAR(50) DEFAULT NULL,
  gender VARCHAR(10) NOT NULL DEFAULT 'unknown' CHECK (gender IN ('male', 'female', 'unknown')),
  color VARCHAR(80) DEFAULT NULL,
  intake_date DATE NOT NULL,
  health_status VARCHAR(25) NOT NULL DEFAULT 'healthy' CHECK (health_status IN ('healthy', 'under_treatment', 'recovering', 'critical')),
  care_status VARCHAR(20) NOT NULL DEFAULT 'in_shelter' CHECK (care_status IN ('in_shelter', 'fostered', 'adopted', 'released')),
  kennel_code VARCHAR(40) DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  image_public_id VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sa_shelter ON shelter_animals(shelter_id);
CREATE INDEX IF NOT EXISTS idx_sa_rescue ON shelter_animals(rescue_report_id);
CREATE INDEX IF NOT EXISTS idx_sa_species ON shelter_animals(species);
CREATE INDEX IF NOT EXISTS idx_sa_care_status ON shelter_animals(care_status);
CREATE INDEX IF NOT EXISTS idx_sa_health_status ON shelter_animals(health_status);

DROP TRIGGER IF EXISTS trg_shelter_animals_updated_at ON shelter_animals;
CREATE TRIGGER trg_shelter_animals_updated_at
  BEFORE UPDATE ON shelter_animals
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 10. Medical Records
-- ============================================================
CREATE TABLE IF NOT EXISTS medical_records (
  id SERIAL PRIMARY KEY,
  animal_id INTEGER NOT NULL REFERENCES shelter_animals(id) ON DELETE CASCADE,
  recorded_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  record_type VARCHAR(20) NOT NULL DEFAULT 'vaccination' CHECK (record_type IN ('vaccination', 'treatment', 'checkup', 'surgery', 'deworming')),
  title VARCHAR(160) NOT NULL,
  vet_name VARCHAR(120) NOT NULL,
  clinic_name VARCHAR(150) DEFAULT NULL,
  treatment_date DATE NOT NULL,
  next_due_date DATE DEFAULT NULL,
  medication VARCHAR(200) DEFAULT NULL,
  cost NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  notes TEXT DEFAULT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'scheduled', 'ongoing')),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_mr_animal ON medical_records(animal_id);
CREATE INDEX IF NOT EXISTS idx_mr_type ON medical_records(record_type);
CREATE INDEX IF NOT EXISTS idx_mr_due_date ON medical_records(next_due_date);
CREATE INDEX IF NOT EXISTS idx_mr_treatment_date ON medical_records(treatment_date);

DROP TRIGGER IF EXISTS trg_medical_records_updated_at ON medical_records;
CREATE TRIGGER trg_medical_records_updated_at
  BEFORE UPDATE ON medical_records
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
