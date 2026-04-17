
-- FILE: backend/db/schema.sql
-- ============================================================
-- DATABASE SETUP FOR JOB PORTAL
-- Run this file once to create tables and seed data
-- ============================================================

CREATE DATABASE IF NOT EXISTS job_portal
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE job_portal;

CREATE TABLE IF NOT EXISTS jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  company VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  salary VARCHAR(100),
  description TEXT,
  type VARCHAR(50) DEFAULT 'Full-time',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  applicant_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  resume_link VARCHAR(500),
  cover_letter TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO jobs (title, company, location, salary, description, type) VALUES
('React Frontend Developer', 'TechCorp India', 'Bangalore', '8-12 LPA', 'We are looking for a skilled React developer with 2+ years of experience. You will build modern web applications and work with REST APIs.', 'Full-time'),
('Node.js Backend Engineer', 'Startup Hub', 'Remote', '10-15 LPA', 'Join our growing team to build scalable Node.js APIs. Experience with Express and SQL databases required.', 'Full-time'),
('Full Stack Developer', 'InnovateTech', 'Hyderabad', '12-18 LPA', 'Looking for a full stack developer comfortable with React, Node.js, and MySQL. You will own end-to-end features.', 'Full-time'),
('UI/UX Designer', 'DesignStudio', 'Mumbai', '6-9 LPA', 'Creative designer needed to craft beautiful user interfaces. Proficiency in Figma required.', 'Full-time'),
('DevOps Engineer', 'CloudBase', 'Pune', '14-20 LPA', 'Manage CI/CD pipelines, Docker containers, and AWS infrastructure for our SaaS platform.', 'Full-time'),
('Python Data Analyst', 'DataFlow Inc', 'Remote', '7-11 LPA', 'Analyze business data, build dashboards, and present insights to stakeholders.', 'Part-time'),
('Mobile Developer (React Native)', 'AppFactory', 'Chennai', '9-13 LPA', 'Build cross-platform mobile apps using React Native. iOS and Android deployment experience is a plus.', 'Full-time'),
('QA Test Engineer', 'QualityFirst', 'Bangalore', '5-8 LPA', 'Manual and automation testing using Selenium and Jest. Ensure product quality before each release.', 'Contract');

