-- =====================================================================
-- LifeDrop — Blood Donation Platform
-- MySQL Schema (DDL only)
--
-- How to use in MySQL Workbench:
--   1. Open MySQL Workbench, connect to your server.
--   2. File → Open SQL Script → select this file.
--   3. Click the ⚡ (Execute) icon to run the whole script.
--      This creates the `lifedrop` database and all tables/indexes/FKs.
--   4. Then open seed.sql the same way to load sample data (optional).
--
-- You can also reverse-engineer this into an ER diagram:
--   Database → Reverse Engineer... → pick the `lifedrop` schema.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS lifedrop
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lifedrop;

-- ---------------------------------------------------------------------
-- users
-- Donor and admin accounts. donor_* / preference_* columns are grouped
-- with comments to mirror the nested shape the frontend expects
-- (donorInfo, preferences) — the API layer reassembles them on the way out.
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id                        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name                      VARCHAR(120)    NOT NULL,
  email                     VARCHAR(150)    NOT NULL,
  password                  VARCHAR(255)    NOT NULL COMMENT 'bcrypt hash',
  phone                     VARCHAR(20)     NOT NULL,
  date_of_birth             DATE            NOT NULL,
  gender                    ENUM('Male','Female','Other') NOT NULL,
  blood_group               ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  avatar_url                VARCHAR(255)    NULL,

  role                      ENUM('donor','admin') NOT NULL DEFAULT 'donor',
  verified                  TINYINT(1)      NOT NULL DEFAULT 0,
  status                    ENUM('Active','Blocked') NOT NULL DEFAULT 'Active',

  -- location
  address                   VARCHAR(255)    NOT NULL DEFAULT '',
  city                      VARCHAR(100)    NOT NULL,
  state                     VARCHAR(100)    NOT NULL DEFAULT '',
  postal_code               VARCHAR(20)     NOT NULL DEFAULT '',

  -- donorInfo
  is_donor                  TINYINT(1)      NOT NULL DEFAULT 1,
  available                 TINYINT(1)      NOT NULL DEFAULT 1,
  donation_count            INT UNSIGNED    NOT NULL DEFAULT 0,
  last_donation             DATE            NULL,

  -- preferences
  pref_available_for_donation TINYINT(1)    NOT NULL DEFAULT 1,
  pref_emergency_notifications TINYINT(1)   NOT NULL DEFAULT 1,
  pref_email_notifications  TINYINT(1)      NOT NULL DEFAULT 1,
  pref_sms_notifications    TINYINT(1)      NOT NULL DEFAULT 0,

  created_at                TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at                TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  UNIQUE KEY uq_users_email (email),
  KEY idx_users_blood_group_available (blood_group, available),
  KEY idx_users_city (city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------
-- blood_requests
-- ---------------------------------------------------------------------
CREATE TABLE blood_requests (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  requester_id      INT UNSIGNED    NOT NULL,
  requester_name    VARCHAR(120)    NOT NULL COMMENT 'denormalized for fast list rendering',

  patient_name      VARCHAR(120)    NOT NULL,
  blood_group       ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  units             INT UNSIGNED    NOT NULL,
  urgency           ENUM('Normal','Urgent','Critical') NOT NULL DEFAULT 'Normal',

  hospital_name     VARCHAR(150)    NOT NULL,
  hospital_address  VARCHAR(255)    NOT NULL,
  city              VARCHAR(100)    NOT NULL,

  required_date     DATE            NOT NULL,
  required_time     VARCHAR(10)     NOT NULL,
  contact_number    VARCHAR(20)     NOT NULL,
  additional_info   TEXT            NULL,

  status            ENUM('Open','Matched','Fulfilled','Cancelled','Expired') NOT NULL DEFAULT 'Open',

  created_at        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  KEY idx_requests_group_urgency_status (blood_group, urgency, status),
  KEY idx_requests_city (city),
  CONSTRAINT fk_requests_requester
    FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------
-- blood_request_responders
-- Donors who responded to a request (many-to-many between users and
-- blood_requests, with extra status/timestamp per response).
-- ---------------------------------------------------------------------
CREATE TABLE blood_request_responders (
  id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  blood_request_id    INT UNSIGNED  NOT NULL,
  donor_id            INT UNSIGNED  NOT NULL,
  status              ENUM('Offered','Accepted','Declined') NOT NULL DEFAULT 'Offered',
  responded_at        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  UNIQUE KEY uq_request_donor (blood_request_id, donor_id),
  CONSTRAINT fk_responders_request
    FOREIGN KEY (blood_request_id) REFERENCES blood_requests(id) ON DELETE CASCADE,
  CONSTRAINT fk_responders_donor
    FOREIGN KEY (donor_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------
-- donations
-- ---------------------------------------------------------------------
CREATE TABLE donations (
  id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  donor_id            INT UNSIGNED  NOT NULL,
  blood_request_id    INT UNSIGNED  NULL,

  date                DATE          NOT NULL,
  blood_group         ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  hospital            VARCHAR(150)  NOT NULL,
  city                VARCHAR(100)  NOT NULL,
  status              ENUM('Completed','Scheduled','Cancelled') NOT NULL DEFAULT 'Scheduled',
  lives_helped        INT UNSIGNED  NOT NULL DEFAULT 0,

  created_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  KEY idx_donations_donor_date (donor_id, date),
  CONSTRAINT fk_donations_donor
    FOREIGN KEY (donor_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_donations_request
    FOREIGN KEY (blood_request_id) REFERENCES blood_requests(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------
CREATE TABLE notifications (
  id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id             INT UNSIGNED  NOT NULL,
  category            ENUM('Requests','Donations','System','Emergency') NOT NULL,
  icon                ENUM('urgent','accepted','completed','system','info') NOT NULL DEFAULT 'info',
  title               VARCHAR(150)  NOT NULL,
  message             VARCHAR(255)  NOT NULL,
  is_read             TINYINT(1)    NOT NULL DEFAULT 0,
  related_request_id  INT UNSIGNED  NULL,

  created_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  KEY idx_notifications_user_read (user_id, is_read, created_at),
  CONSTRAINT fk_notifications_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_notifications_request
    FOREIGN KEY (related_request_id) REFERENCES blood_requests(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
