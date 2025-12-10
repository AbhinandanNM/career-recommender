-- Career Recommender System - Database Schema
-- MySQL Database Schema

-- Drop existing database if exists
DROP DATABASE IF EXISTS career_recommender;
CREATE DATABASE career_recommender;
USE career_recommender;

-- =====================================================
-- 1. USERS TABLE
-- =====================================================
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'mentor', 'placement_officer') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- =====================================================
-- 2. STUDENT PROFILES TABLE
-- =====================================================
CREATE TABLE student_profiles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone VARCHAR(20),
    college VARCHAR(150),
    degree VARCHAR(100),
    branch VARCHAR(100),
    graduation_year INT,
    current_semester INT,
    cgpa DECIMAL(4, 2),
    skills TEXT,  -- Stored as JSON or comma-separated
    interests TEXT,  -- Career interests
    internships TEXT,  -- Internship experience details
    projects TEXT,  -- Project descriptions
    resume_url VARCHAR(255),
    linkedin_url VARCHAR(255),
    github_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_graduation_year (graduation_year),
    INDEX idx_cgpa (cgpa)
);

-- =====================================================
-- 3. MENTOR PROFILES TABLE
-- =====================================================
CREATE TABLE mentor_profiles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE NOT NULL,
    title VARCHAR(150),  -- e.g., "Senior Software Engineer at Google"
    bio TEXT,
    experience_years INT,
    qualifications TEXT,  -- Educational qualifications
    certifications TEXT,  -- Professional certifications
    expertise_areas TEXT,  -- Stored as JSON or comma-separated
    company VARCHAR(150),
    position VARCHAR(100),
    pricing_single_session DECIMAL(10, 2) DEFAULT 499.00,
    pricing_monthly DECIMAL(10, 2) DEFAULT 1999.00,
    pricing_package DECIMAL(10, 2) DEFAULT 4999.00,
    followers INT DEFAULT 0,
    reputation_score DECIMAL(3, 2) DEFAULT 0.00,  -- Rating out of 5.00
    total_reviews INT DEFAULT 0,
    students_mentored INT DEFAULT 0,
    sessions_completed INT DEFAULT 0,
    success_rate INT DEFAULT 0,  -- Percentage
    availability TEXT,  -- JSON format for availability calendar
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_reputation (reputation_score),
    INDEX idx_pricing (pricing_single_session)
);

-- =====================================================
-- 4. PLACEMENT OFFICERS TABLE
-- =====================================================
CREATE TABLE placement_officers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE NOT NULL,
    department VARCHAR(100),
    college VARCHAR(150),
    phone VARCHAR(20),
    office_location VARCHAR(200),
    designation VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =====================================================
-- 5. JOB ROLES TABLE
-- =====================================================
CREATE TABLE job_roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    role_name VARCHAR(150) NOT NULL,
    description TEXT,
    required_skills TEXT,  -- JSON or comma-separated
    required_degrees TEXT,  -- JSON or comma-separated
    preferred_cgpa DECIMAL(4, 2),
    salary_min DECIMAL(10, 2),
    salary_max DECIMAL(10, 2),
    growth_rate VARCHAR(50),  -- e.g., "High", "Very High"
    total_openings INT DEFAULT 0,
    industry VARCHAR(100),
    experience_required VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_role_name (role_name)
);

-- =====================================================
-- 6. RECOMMENDATIONS TABLE
-- =====================================================
CREATE TABLE recommendations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    recommended_role_id INT NOT NULL,
    match_score INT NOT NULL,  -- Percentage (0-100)
    roadmap TEXT,  -- Learning roadmap
    skills_matched TEXT,  -- JSON array of matched skills
    skills_required TEXT,  -- JSON array of skills to learn
    career_outlook TEXT,  -- Growth and career prospects
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recommended_role_id) REFERENCES job_roles(id) ON DELETE CASCADE,
    INDEX idx_user_score (user_id, match_score),
    INDEX idx_generated_at (generated_at)
);

-- =====================================================
-- 7. MENTOR SESSIONS TABLE
-- =====================================================
CREATE TABLE mentor_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    mentor_id INT NOT NULL,
    student_id INT NOT NULL,
    session_type VARCHAR(100),  -- e.g., "Career Guidance", "Technical Interview"
    session_date DATETIME NOT NULL,
    duration_minutes INT DEFAULT 60,
    price DECIMAL(10, 2) NOT NULL,
    status ENUM('scheduled', 'completed', 'cancelled', 'no_show') DEFAULT 'scheduled',
    payment_status ENUM('pending', 'paid', 'refunded') DEFAULT 'pending',
    notes TEXT,  -- Session notes
    feedback TEXT,  -- Student feedback
    rating INT,  -- 1-5 rating
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (mentor_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_mentor_date (mentor_id, session_date),
    INDEX idx_student_date (student_id, session_date),
    INDEX idx_status (status)
);

-- =====================================================
-- 8. OFFICIAL MESSAGES TABLE
-- =====================================================
CREATE TABLE official_messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,
    message_type ENUM('text', 'notification', 'system', 'booking', 'announcement') DEFAULT 'text',
    subject VARCHAR(200),
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    parent_message_id INT,  -- For threaded conversations
    attachment_url VARCHAR(255),
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_message_id) REFERENCES official_messages(id) ON DELETE SET NULL,
    INDEX idx_sender (sender_id),
    INDEX idx_receiver (receiver_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_conversation (sender_id, receiver_id, timestamp)
);

-- =====================================================
-- ADDITIONAL HELPER TABLES
-- =====================================================

-- Company Partnerships Table
CREATE TABLE companies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    industry VARCHAR(100),
    website VARCHAR(255),
    logo_url VARCHAR(255),
    hiring_status BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Student Applications Table
CREATE TABLE student_applications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    job_role_id INT NOT NULL,
    company_id INT,
    application_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('applied', 'shortlisted', 'interview', 'selected', 'rejected') DEFAULT 'applied',
    notes TEXT,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (job_role_id) REFERENCES job_roles(id) ON DELETE CASCADE,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL,
    INDEX idx_student_status (student_id, status)
);

-- Mentor Reviews Table
CREATE TABLE mentor_reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    mentor_id INT NOT NULL,
    student_id INT NOT NULL,
    session_id INT,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mentor_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES mentor_sessions(id) ON DELETE SET NULL,
    INDEX idx_mentor_rating (mentor_id, rating)
);

-- =====================================================
-- INSERT SAMPLE DATA
-- =====================================================

-- Sample Users
INSERT INTO users (name, email, password, role) VALUES
('John Doe', 'john.student@college.edu', '$2a$10$hashedpassword1', 'student'),
('Dr. Rajesh Kumar', 'rajesh.mentor@gmail.com', '$2a$10$hashedpassword2', 'mentor'),
('Prof. Anjali Mehta', 'anjali.mentor@gmail.com', '$2a$10$hashedpassword3', 'mentor'),
('Placement Officer', 'placement@college.edu', '$2a$10$hashedpassword4', 'placement_officer');

-- Sample Job Roles
INSERT INTO job_roles (role_name, description, required_skills, required_degrees, preferred_cgpa, salary_min, salary_max, growth_rate, total_openings) VALUES
('Full Stack Developer', 'Develop and maintain web applications', 'Python,JavaScript,React,Node.js,SQL', 'B.Tech,BCA,MCA', 7.0, 600000, 1200000, 'High', 1200),
('Data Analyst', 'Analyze data and provide insights', 'Python,SQL,Excel,Tableau,Statistics', 'B.Tech,B.Sc,M.Sc', 7.5, 500000, 1000000, 'Very High', 800),
('Backend Developer', 'Build server-side applications', 'Java,Python,Spring Boot,APIs,Databases', 'B.Tech,MCA', 7.0, 700000, 1400000, 'High', 950);

-- Sample Companies
INSERT INTO companies (name, industry, website, hiring_status) VALUES
('TechCorp India', 'IT Services', 'https://techcorp.com', TRUE),
('DataSolution Pvt Ltd', 'Analytics', 'https://datasolution.com', TRUE),
('WebInnovate', 'Web Development', 'https://webinnovate.com', TRUE);
