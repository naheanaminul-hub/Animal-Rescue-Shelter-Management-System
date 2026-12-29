-- ============================================================
-- PawRescue BD — Supabase (PostgreSQL) Demo Seed Data
-- ============================================================
-- Run this in Supabase SQL Editor AFTER database/supabase_schema.sql.
-- Demo Login Credentials:
--   Admin:         admin@pawrescuebd.org          / Admin@123
--   Shelter Staff: shelter.dhaka@pawrescuebd.org  / Demo@123
--   Shelter Staff: shelter.ctg@pawrescuebd.org    / Demo@123
--   Volunteer:     volunteer.rafi@pawrescuebd.org / Demo@123
--   Adopter:       adopter.nadia@pawrescuebd.org  / Demo@123
--   Pet Owner:     owner.tanvir@pawrescuebd.org   / Demo@123
-- ============================================================

DO $$
DECLARE
  v_admin_id INTEGER;
  v_shelter_dhaka_user INTEGER;
  v_shelter_ctg_user INTEGER;
  v_volunteer_id INTEGER;
  v_adopter_id INTEGER;
  v_owner_id INTEGER;
  v_found_dog_post INTEGER;
  v_adopt_bella_id INTEGER;
  v_rescued_cat_report INTEGER;
  v_dhaka_shelter_id INTEGER;
  v_ctg_shelter_id INTEGER;
  v_shadow_id INTEGER;
  v_simba_id INTEGER;
  v_nori_id INTEGER;
BEGIN
  -- 1. Users (bcryptjs 10-round hashes)
  INSERT INTO users (name, email, password_hash, phone, address, role, status) VALUES
    ('PawRescue Admin', 'admin@pawrescuebd.org', '$2a$10$.4YKKQUPDCIcJmwe1825kOAH2PEXr.lBO4iD7ZYSRWU9aq3iPuByO', '+8801700000000', 'Dhanmondi 27, Dhaka', 'admin', 'active'),
    ('Dhaka Paws Sanctuary', 'shelter.dhaka@pawrescuebd.org', '$2a$10$AZEhhSxoPn8aYtxPqG9d8OPByuwcW/LuqI3jsKXAt8NH4e7DJO7AW', '+8801711220011', 'Mirpur 10, Dhaka', 'shelter_staff', 'active'),
    ('Chattogram Animal Care', 'shelter.ctg@pawrescuebd.org', '$2a$10$AZEhhSxoPn8aYtxPqG9d8OPByuwcW/LuqI3jsKXAt8NH4e7DJO7AW', '+8801811220022', 'Nasirabad, Chattogram', 'shelter_staff', 'active'),
    ('Rafiul Islam', 'volunteer.rafi@pawrescuebd.org', '$2a$10$AZEhhSxoPn8aYtxPqG9d8OPByuwcW/LuqI3jsKXAt8NH4e7DJO7AW', '+8801711334455', 'Banani Road 11, Dhaka', 'volunteer', 'active'),
    ('Nadia Karim', 'adopter.nadia@pawrescuebd.org', '$2a$10$AZEhhSxoPn8aYtxPqG9d8OPByuwcW/LuqI3jsKXAt8NH4e7DJO7AW', '+8801911445566', 'Uttara Sector 7, Dhaka', 'user', 'active'),
    ('Tanvir Ahmed', 'owner.tanvir@pawrescuebd.org', '$2a$10$AZEhhSxoPn8aYtxPqG9d8OPByuwcW/LuqI3jsKXAt8NH4e7DJO7AW', '+8801611556677', 'Gulshan 1, Dhaka', 'user', 'active')
  ON CONFLICT (email) DO NOTHING;

  SELECT id INTO v_admin_id FROM users WHERE email = 'admin@pawrescuebd.org' LIMIT 1;
  SELECT id INTO v_shelter_dhaka_user FROM users WHERE email = 'shelter.dhaka@pawrescuebd.org' LIMIT 1;
  SELECT id INTO v_shelter_ctg_user FROM users WHERE email = 'shelter.ctg@pawrescuebd.org' LIMIT 1;
  SELECT id INTO v_volunteer_id FROM users WHERE email = 'volunteer.rafi@pawrescuebd.org' LIMIT 1;
  SELECT id INTO v_adopter_id FROM users WHERE email = 'adopter.nadia@pawrescuebd.org' LIMIT 1;
  SELECT id INTO v_owner_id FROM users WHERE email = 'owner.tanvir@pawrescuebd.org' LIMIT 1;

  -- Skip demo data insertion if already seeded
  IF EXISTS (SELECT 1 FROM lost_found_posts LIMIT 1) THEN
    RAISE NOTICE 'Demo data already present; skipping duplicate seed rows.';
    RETURN;
  END IF;

  -- 2. Lost & Found Posts
  INSERT INTO lost_found_posts (
    user_id, post_type, title, pet_name, species, breed, color, gender, age_estimate,
    location, city, event_date, description, contact_phone, reward, image_url, status
  ) VALUES
    (
      v_owner_id, 'lost', 'Missing Golden Retriever Milo near Dhanmondi Lake', 'Milo', 'Dog',
      'Golden Retriever', 'Golden Cream', 'male', '2 years',
      'Dhanmondi Lake Rabindra Sarobar', 'Dhaka', CURRENT_DATE - INTERVAL '2 days',
      'Milo went missing during his evening walk near Rabindra Sarobar. Very friendly, wears a navy blue nylon collar, responds immediately to his name.',
      '+8801611556677', '5,000 BDT',
      'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80',
      'active'
    ),
    (
      v_volunteer_id, 'found', 'Found Friendly Golden Retriever Near Kalabagan', NULL, 'Dog',
      'Golden Retriever', 'Light Golden', 'male', 'Approx. 2 years',
      'Kalabagan Lake Circus Bus Stand', 'Dhaka', CURRENT_DATE - INTERVAL '1 day',
      'Found this calm golden dog wandering near Kalabagan. Wearing a blue collar, appears well-groomed and clearly a house pet. Safe with our volunteer team.',
      '+8801711334455', NULL,
      'https://images.unsplash.com/photo-1633722715463-d30f4f325e24?auto=format&fit=crop&w=800&q=80',
      'active'
    ),
    (
      v_adopter_id, 'lost', 'Missing White Persian Cat Snowbell in Uttara', 'Snowbell', 'Cat',
      'Persian', 'Pure White', 'female', '1.5 years',
      'Uttara Sector 7 Park Road', 'Dhaka', CURRENT_DATE - INTERVAL '4 days',
      'Indoor white Persian cat slipped out through balcony door. Blue-green eyes, pink velvet collar with tiny bell. Shy around loud traffic.',
      '+8801911445566', '3,000 BDT',
      'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80',
      'active'
    ),
    (
      v_shelter_dhaka_user, 'found', 'Found Fluffy Cat Near Uttara Sector 6 Mosque', NULL, 'Cat',
      'Domestic Longhair', 'White & Grey', 'female', '1 year',
      'Uttara Sector 6 Main Road', 'Dhaka', CURRENT_DATE - INTERVAL '2 days',
      'Found hiding near a pharmacy in Sector 6. Litter trained, calm, and eats dry cat food. Currently kept safely at Dhaka Paws Sanctuary.',
      '+8801711220011', NULL,
      'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=800&q=80',
      'active'
    );

  SELECT id INTO v_found_dog_post FROM lost_found_posts WHERE title LIKE 'Found Friendly Golden Retriever%' ORDER BY id DESC LIMIT 1;

  -- 3. Ownership Claims
  INSERT INTO ownership_claims (
    post_id, claimant_id, proof_description, identifying_marks, contact_phone, status
  ) VALUES
    (
      v_found_dog_post, v_owner_id,
      'This is my Golden Retriever Milo who went missing near Dhanmondi Lake two evenings ago. He has his Rabies vaccination card from Gulshan Vet Clinic and responds to "Milo" and "Sit".',
      'Small freckle near left ear + frayed navy collar buckle',
      '+8801611556677', 'pending'
    );

  -- 4. Adoptable Animals
  INSERT INTO adoption_animals (
    posted_by, name, species, breed, age_group, age_label, gender, size, color,
    location, city, shelter_name, vaccinated, neutered, health_status, temperament,
    adoption_fee, description, image_url, status
  ) VALUES
    (
      v_shelter_dhaka_user, 'Bella', 'Dog', 'Desi Mix', 'young', '10 months', 'female', 'medium',
      'Caramel & White', 'Mirpur 10', 'Dhaka', 'Dhaka Paws Sanctuary', 1, 1,
      'Fully Vaccinated & Dewormed', 'Playful, affectionate, great with families', 0.00,
      'Bella was rescued as a tiny puppy from Mirpur and has blossomed into a joyful, loyal companion. She walks well on a leash and loves belly rubs.',
      'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80',
      'available'
    ),
    (
      v_shelter_dhaka_user, 'Coco', 'Cat', 'Ginger Tabby', 'baby', '5 months', 'male', 'small',
      'Orange Tabby', 'Mirpur 10', 'Dhaka', 'Dhaka Paws Sanctuary', 1, 0,
      'Healthy & Litter Trained', 'Curious, gentle, purrs loudly', 0.00,
      'Coco is an energetic ginger kitten raised in foster care. Ideal for an apartment home with netted balconies.',
      'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=800&q=80',
      'available'
    ),
    (
      v_shelter_ctg_user, 'Rocky', 'Dog', 'Labrador Mix', 'adult', '2.5 years', 'male', 'large',
      'Chocolate Brown', 'Nasirabad', 'Chattogram', 'Chattogram Animal Care', 1, 1,
      'Healthy & Active', 'Protective, calm, house-trained', 1500.00,
      'Rocky is a gentle giant who loves morning walks and gets along calmly with adults and older children. Neutered and up-to-date on annual vaccines.',
      'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=800&q=80',
      'available'
    ),
    (
      v_shelter_ctg_user, 'Mochi', 'Rabbit', 'Holland Lop', 'young', '8 months', 'female', 'small',
      'Cream & Beige', 'Nasirabad', 'Chattogram', 'Chattogram Animal Care', 0, 0,
      'Healthy', 'Quiet, gentle, loves fresh greens', 500.00,
      'Mochi was surrendered when her previous family relocated abroad. She enjoys calm indoor spaces and daily hay & leafy greens.',
      'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=800&q=80',
      'available'
    );

  SELECT id INTO v_adopt_bella_id FROM adoption_animals WHERE name = 'Bella' ORDER BY id DESC LIMIT 1;

  -- 5. Adoption Requests
  INSERT INTO adoption_requests (
    animal_id, applicant_id, applicant_phone, applicant_address,
    living_situation, has_other_pets, experience_notes, reason, status
  ) VALUES
    (
      v_adopt_bella_id, v_adopter_id, '+8801911445566', 'House 14, Road 9, Uttara Sector 7, Dhaka',
      'apartment', 0, 'Volunteered at local vaccination drives and cared for family dog for 5 years.',
      'I work hybrid hours and want to give a rescued desi dog a safe, loving indoor home with regular vet checkups and daily walks.',
      'pending'
    );

  -- 6. Pet Marketplace Listings
  INSERT INTO marketplace_listings (
    seller_id, title, category, species, breed, age_label, gender, vaccinated,
    price, negotiable, location, city, contact_phone, description, image_url, status
  ) VALUES
    (
      v_owner_id, 'Royal Canin Kitten Dry Food (2kg Sealed Pack)', 'food', 'Cat', 'Royal Canin',
      NULL, 'unknown', 0, 2650.00, 0, 'Gulshan 1', 'Dhaka', '+8801611556677',
      'Unopened 2kg sealed bag purchased last week. Selling because our vet switched our kitten to a prescription renal diet. Expiry late 2027.',
      'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=800&q=80',
      'active'
    ),
    (
      v_adopter_id, 'Airline-Approved Pet Travel Carrier (Medium)', 'accessories', 'Dog', 'PetMate',
      NULL, 'unknown', 0, 2200.00, 1, 'Uttara Sector 7', 'Dhaka', '+8801911445566',
      'Sturdy ventilated plastic carrier with steel door latch, used only twice for vet visits. Fits cats or small-to-medium dogs up to 12kg.',
      'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=800&q=80',
      'active'
    ),
    (
      v_owner_id, 'Budgerigar Pair with Large Flight Cage', 'pet', 'Bird', 'Budgie',
      '6 months', 'unknown', 0, 3200.00, 1, 'Banani', 'Dhaka', '+8801611556677',
      'Healthy bonded pair of blue and yellow budgies raised indoors on seed mix and leafy vegetables. Includes clean powder-coated cage and feeders.',
      'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=800&q=80',
      'active'
    ),
    (
      v_shelter_dhaka_user, 'Veterinary Tick & Flea Spot-On Care Kit', 'medicine', 'Dog', 'Frontline',
      NULL, 'unknown', 0, 950.00, 0, 'Mirpur 10', 'Dhaka', '+8801711220011',
      'Vet-recommended parasite prevention kit. All proceeds go directly toward Dhaka Paws Sanctuary street-dog vaccination fund.',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=800&q=80',
      'active'
    );

  -- 7. Rescue Reports
  INSERT INTO rescue_reports (
    reporter_id, assigned_volunteer_id, title, animal_type, animal_count, condition_summary,
    severity, location, city, landmark, contact_phone, description, status, resolution_notes,
    dispatched_at, rescued_at
  ) VALUES
    (
      v_adopter_id, NULL, 'Injured Street Dog Near Farmgate Overbridge', 'Dog', 1, 'Limping on right hind leg',
      'critical', 'Farmgate Foot Overbridge East Entrance', 'Dhaka', 'Next to Anand Cinema Hall',
      '+8801911445566',
      'Medium brown street dog clipped by a motorbike 20 minutes ago. Resting beside tea stall, conscious and drinking water but unable to stand on right leg.',
      'reported', NULL, NULL, NULL
    ),
    (
      v_owner_id, v_volunteer_id, 'Three Abandoned Kittens in Cardboard Box', 'Puppy / Kitten Litter', 3, 'Dehydrated newborns',
      'high', 'Banani Road 11 Alley', 'Dhaka', 'Behind Banani Supermarket',
      '+8801611556677',
      'Found three ~4-week-old kittens left inside a taped box near the garage lane. Need warm carrier and kitten milk replacer urgently.',
      'dispatched', 'Volunteer Rafiul en route with pet carrier and KMR formula.',
      NOW() - INTERVAL '35 minutes', NULL
    ),
    (
      v_adopter_id, v_volunteer_id, 'Trapped Stray Cat Inside Construction Drain', 'Cat', 1, 'Mild exhaustion, minor scratches',
      'medium', 'Mirpur 11 Avenue 5', 'Dhaka', 'Opposite Pallabi Metro Pillar 204',
      '+8801911445566',
      'Black-and-white cat fell into an uncovered dry drainage shaft and could not climb out.',
      'rescued', 'Safely extracted using rescue net and transferred to Dhaka Paws Sanctuary for checkup.',
      NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'
    );

  SELECT id INTO v_rescued_cat_report FROM rescue_reports WHERE title LIKE 'Trapped Stray Cat%' ORDER BY id DESC LIMIT 1;

  -- 8. Shelters
  INSERT INTO shelters (
    manager_id, name, address, city, phone, email, capacity, description, is_verified, status
  ) VALUES
    (
      v_shelter_dhaka_user, 'Dhaka Paws Sanctuary', 'Section 10, Block C, Mirpur', 'Dhaka',
      '+8801711220011', 'dhaka@pawrescuebd.org', 35,
      'Full-service rescue recovery shelter with dedicated isolation kennel, puppy nursery, and daily visiting veterinarian.',
      1, 'active'
    ),
    (
      v_shelter_ctg_user, 'Chattogram Animal Care Hub', 'Road 2, Nasirabad Housing Society', 'Chattogram',
      '+8801811220022', 'ctg@pawrescuebd.org', 25,
      'Community shelter focusing on street-dog sterilization, rabies vaccination drives, and adoption placements.',
      1, 'active'
    ),
    (
      v_shelter_dhaka_user, 'Sylhet Green Haven Foster Center', 'Zindabazar Link Road', 'Sylhet',
      '+8801711998877', 'sylhet@pawrescuebd.org', 15,
      'Newly launched foster-to-adopt transit center awaiting official PawRescue BD verification.',
      0, 'active'
    );

  SELECT id INTO v_dhaka_shelter_id FROM shelters WHERE name = 'Dhaka Paws Sanctuary' ORDER BY id DESC LIMIT 1;
  SELECT id INTO v_ctg_shelter_id FROM shelters WHERE name = 'Chattogram Animal Care Hub' ORDER BY id DESC LIMIT 1;

  -- 9. Sheltered Animals
  INSERT INTO shelter_animals (
    shelter_id, rescue_report_id, recorded_by, name, species, breed, age_label,
    gender, color, intake_date, health_status, care_status, kennel_code, notes, image_url
  ) VALUES
    (
      v_dhaka_shelter_id, v_rescued_cat_report, v_shelter_dhaka_user, 'Shadow', 'Cat', 'Domestic Shorthair',
      '1 year', 'male', 'Tuxedo Black & White', CURRENT_DATE - INTERVAL '2 days',
      'recovering', 'in_shelter', 'C-04',
      'Rescued from Mirpur drainage shaft. Eating well; scheduled for follow-up vaccine.',
      'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?auto=format&fit=crop&w=800&q=80'
    ),
    (
      v_dhaka_shelter_id, NULL, v_shelter_dhaka_user, 'Simba', 'Dog', 'Desi',
      '3 years', 'male', 'Golden Tan', CURRENT_DATE - INTERVAL '18 days',
      'healthy', 'in_shelter', 'D-09',
      'Calm, vaccinated, ready to be listed for adoption.',
      'https://images.unsplash.com/photo-1561037404-61cd46aa615b?auto=format&fit=crop&w=800&q=80'
    ),
    (
      v_ctg_shelter_id, NULL, v_shelter_ctg_user, 'Nori', 'Dog', 'Spitz Mix',
      '1.5 years', 'female', 'White', CURRENT_DATE - INTERVAL '10 days',
      'under_treatment', 'in_shelter', 'W2-02',
      'Receiving topical treatment for mild skin allergy; improving rapidly.',
      'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&w=800&q=80'
    );

  SELECT id INTO v_shadow_id FROM shelter_animals WHERE name = 'Shadow' ORDER BY id DESC LIMIT 1;
  SELECT id INTO v_simba_id FROM shelter_animals WHERE name = 'Simba' ORDER BY id DESC LIMIT 1;
  SELECT id INTO v_nori_id FROM shelter_animals WHERE name = 'Nori' ORDER BY id DESC LIMIT 1;

  -- 10. Medical Records
  INSERT INTO medical_records (
    animal_id, recorded_by, record_type, title, vet_name, clinic_name,
    treatment_date, next_due_date, medication, cost, notes, status
  ) VALUES
    (
      v_shadow_id, v_shelter_dhaka_user, 'checkup', 'Post-Rescue Intake Examination & Antiseptic Care',
      'Dr. Farhana Rahman', 'Mirpur Central Vet Clinic',
      CURRENT_DATE - INTERVAL '2 days', CURRENT_DATE + INTERVAL '5 days',
      'Betadine wash + Oral electrolytes', 700.00,
      'No fractures found. Scheduled for first Rabies + Tricat booster in 5 days.', 'completed'
    ),
    (
      v_simba_id, v_shelter_dhaka_user, 'vaccination', 'Annual Rabies Booster Vaccination',
      'Dr. Mahmudul Hasan', 'Dhaka Pet Hospital',
      CURRENT_DATE - INTERVAL '15 days', CURRENT_DATE - INTERVAL '2 days',
      'Nobivac Rabies 1ml', 650.00,
      'Follow-up DHPPi booster is now due.', 'completed'
    ),
    (
      v_nori_id, v_shelter_ctg_user, 'treatment', 'Dermatitis Medicated Bath & Anti-Inflammatory Course',
      'Dr. Nusrat Jahan', 'Chattogram Vet Point',
      CURRENT_DATE - INTERVAL '4 days', CURRENT_DATE + INTERVAL '10 days',
      'Ketoconazole shampoo + Omega-3', 1100.00,
      'Coat regrowth visible. Recheck skin healing in 10 days.', 'ongoing'
    );
END $$;
