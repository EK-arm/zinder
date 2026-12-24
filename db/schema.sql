-- Drop tables if re-running from scratch
DROP TABLE IF EXISTS job_passes CASCADE;
DROP TABLE IF EXISTS job_likes CASCADE;
DROP TABLE IF EXISTS job_assignments CASCADE;
DROP TABLE IF EXISTS jobs CASCADE;
DROP TABLE IF EXISTS recruiters CASCADE;
DROP TABLE IF EXISTS malshabim CASCADE;

-- 1. Malshabim (Job Seekers)
CREATE TABLE malshabim (
  id VARCHAR(50) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  role VARCHAR(20) NOT NULL DEFAULT 'Malshab' CHECK (role = 'Malshab'),
  personal_number VARCHAR(20) NOT NULL UNIQUE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone_number VARCHAR(30) NOT NULL,
  password VARCHAR(255) NOT NULL,
  education VARCHAR(30) NOT NULL CHECK (education IN ('highschool', 'bachelor', 'masters', 'none', 'other')),
  field VARCHAR(30) NOT NULL CHECK (field IN ('computers', 'medicine', 'math', 'physics', 'other')),
  grade NUMERIC(5, 2) NOT NULL CHECK (grade >= 0 AND grade <= 100),
  bio TEXT,
  strong_skills TEXT[] DEFAULT '{}',
  weak_skills TEXT[] DEFAULT '{}'
);

-- 2. Recruiters (Admins)
CREATE TABLE recruiters (
  id VARCHAR(50) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  role VARCHAR(20) NOT NULL DEFAULT 'Recruiter' CHECK (role = 'Recruiter'),
  personal_number VARCHAR(20) NOT NULL UNIQUE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

-- 3. Jobs (IDF Units)
CREATE TABLE jobs (
  id VARCHAR(50) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title VARCHAR(200) NOT NULL,
  image_url TEXT NOT NULL,
  location VARCHAR(200),
  expectations TEXT,
  requirements TEXT,
  additional_info TEXT,
  created_by_recruiter_id VARCHAR(50) NOT NULL REFERENCES recruiters(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Job Assignments (Many-to-Many: Jobs <-> Recruiters)
CREATE TABLE job_assignments (
  job_id VARCHAR(50) NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  recruiter_id VARCHAR(50) NOT NULL REFERENCES recruiters(id) ON DELETE CASCADE,
  PRIMARY KEY (job_id, recruiter_id)
);

-- 5. Job Likes (Malshabim <-> Jobs + Priority Rank)
CREATE TABLE job_likes (
  id VARCHAR(50) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  malshab_id VARCHAR(50) NOT NULL REFERENCES malshabim(id) ON DELETE CASCADE,
  job_id VARCHAR(50) NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  rank INT NOT NULL CHECK (rank >= 1),
  liked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (malshab_id, job_id)
);

-- 6. Job Passes (Malshabim <-> Skipped Jobs)
CREATE TABLE job_passes (
  malshab_id VARCHAR(50) NOT NULL REFERENCES malshabim(id) ON DELETE CASCADE,
  job_id VARCHAR(50) NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  PRIMARY KEY (malshab_id, job_id)
);
