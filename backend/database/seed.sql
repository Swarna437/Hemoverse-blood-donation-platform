-- =====================================================================
-- LifeDrop — Sample seed data
-- Run this AFTER schema.sql (same way: open in Workbench, Execute).
--
-- All seeded users share the password: Password123!
-- (bcrypt hash below is generated for that exact string, cost factor 10)
-- =====================================================================

USE lifedrop;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE notifications;
TRUNCATE TABLE donations;
TRUNCATE TABLE blood_request_responders;
TRUNCATE TABLE blood_requests;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- Password for every seeded account: Password123!
SET @pw = '$2a$10$/kldzFXjFw6iDQ06pscTH.AS95xy5HPhsBPND/v4/1MpGclnD7MDS';

-- ---------------------------------------------------------------------
-- users (id 1 = John Doe donor, id 12 = admin)
-- ---------------------------------------------------------------------
INSERT INTO users
  (id, name, email, password, phone, date_of_birth, gender, blood_group, role, verified, status,
   address, city, state, postal_code, is_donor, available, donation_count, last_donation,
   pref_available_for_donation, pref_emergency_notifications, pref_email_notifications, pref_sms_notifications)
VALUES
  (1,  'John Doe',       'john.doe@example.com',      @pw, '+91 90000 10000', '1994-05-12', 'Male',   'O+',  'donor', 1, 'Active', '14 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 1, 1, 12, '2026-06-15', 1, 1, 1, 0),
  (2,  'Ananya Rao',     'ananya.rao@example.com',     @pw, '+91 90000 10001', '1994-05-12', 'Female', 'O+',  'donor', 1, 'Active', '14 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 1, 1, 8,  '2026-05-02', 1, 1, 1, 0),
  (3,  'Vikram Nair',    'vikram.nair@example.com',    @pw, '+91 90000 10002', '1994-05-12', 'Male',   'O-',  'donor', 1, 'Active', '14 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 1, 1, 15, '2026-07-01', 1, 1, 1, 0),
  (4,  'Priya Sundar',   'priya.sundar@example.com',   @pw, '+91 90000 10003', '1994-05-12', 'Female', 'A+',  'donor', 1, 'Active', '14 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 1, 1, 3,  '2026-01-18', 1, 1, 1, 0),
  (5,  'Arjun Mehta',    'arjun.mehta@example.com',    @pw, '+91 90000 10004', '1994-05-12', 'Male',   'B+',  'donor', 1, 'Active', '14 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 1, 0, 21, '2025-12-11', 0, 1, 1, 0),
  (6,  'Deepika Menon',  'deepika.menon@example.com',  @pw, '+91 90000 10005', '1994-05-12', 'Female', 'AB+', 'donor', 1, 'Active', '14 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 1, 1, 5,  '2026-04-22', 1, 1, 1, 0),
  (7,  'Karthik Iyer',   'karthik.iyer@example.com',   @pw, '+91 90000 10006', '1994-05-12', 'Male',   'A-',  'donor', 1, 'Active', '14 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 1, 1, 9,  '2026-06-30', 1, 1, 1, 0),
  (8,  'Meera Pillai',   'meera.pillai@example.com',   @pw, '+91 90000 10007', '1994-05-12', 'Female', 'B-',  'donor', 0, 'Active', '14 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 1, 1, 2,  NULL,         1, 1, 1, 0),
  (9,  'Rohan Kapoor',   'rohan.kapoor@example.com',   @pw, '+91 90000 10008', '1994-05-12', 'Male',   'O+',  'donor', 1, 'Active', '14 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 1, 1, 12, '2026-03-09', 1, 1, 1, 0),
  (10, 'Sneha Reddy',    'sneha.reddy@example.com',    @pw, '+91 90000 10009', '1994-05-12', 'Female', 'AB-', 'donor', 1, 'Active', '14 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 1, 0, 6,  '2025-11-05', 0, 1, 1, 0),
  (11, 'Farhan Ali',     'farhan.ali@example.com',     @pw, '+91 90000 10010', '1994-05-12', 'Male',   'O-',  'donor', 1, 'Active', '14 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 1, 1, 18, '2026-07-14', 1, 1, 1, 0),
  (12, 'Priya Sharma',   'admin@lifedrop.app',         @pw, '+91 90000 99999', '1990-01-01', 'Female', 'O+',  'admin', 1, 'Active', 'LifeDrop HQ',   'Chennai', 'Tamil Nadu', '600001', 0, 0, 0,  NULL,         0, 1, 1, 0);

-- ---------------------------------------------------------------------
-- blood_requests
-- ---------------------------------------------------------------------
INSERT INTO blood_requests
  (id, requester_id, requester_name, patient_name, blood_group, units, urgency,
   hospital_name, hospital_address, city, required_date, required_time, contact_number, additional_info, status)
VALUES
  (1, 1, 'John Doe',    'Ramesh Kumar', 'O-',  2, 'Critical', 'Apollo Hospital',        'Greams Road', 'Chennai', '2026-08-21', '18:00', '+91 90000 11111', 'Emergency surgery scheduled tonight.', 'Open'),
  (2, 2, 'Ananya Rao',  'Lakshmi Iyer', 'B+',  1, 'Urgent',   'Fortis Malar Hospital',  'Adyar',       'Chennai', '2026-08-22', '10:00', '+91 90000 22222', NULL, 'Open'),
  (3, 3, 'Vikram Nair', 'Suresh Babu',  'A+',  3, 'Normal',   'MIOT International',     'Manapakkam',  'Chennai', '2026-08-25', '09:00', '+91 90000 33333', NULL, 'Open');

-- ---------------------------------------------------------------------
-- donations (John Doe's history)
-- ---------------------------------------------------------------------
INSERT INTO donations (donor_id, date, blood_group, hospital, city, status, lives_helped) VALUES
  (1, '2026-06-15', 'O+', 'Apollo Hospital',       'Chennai', 'Completed', 3),
  (1, '2026-03-02', 'O+', 'Fortis Malar Hospital', 'Chennai', 'Completed', 3),
  (1, '2026-09-10', 'O+', 'Apollo Hospital',       'Chennai', 'Scheduled', 0);

-- ---------------------------------------------------------------------
-- notifications (John Doe's)
-- ---------------------------------------------------------------------
INSERT INTO notifications (user_id, category, icon, title, message, is_read, related_request_id) VALUES
  (1, 'Emergency', 'urgent',    'Urgent Blood Request',  'Someone nearby needs O- blood.',                     0, 1),
  (1, 'Donations',  'completed', 'Donation Completed',    'Your donation has been recorded successfully.',     1, NULL);
