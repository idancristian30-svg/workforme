-- WorkforMe Database Schema
-- PostgreSQL

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password VARCHAR(255) NOT NULL,
    avatar VARCHAR(500),
    points INTEGER DEFAULT 100,
    rating DECIMAL(2,1) DEFAULT 0,
    review_count INTEGER DEFAULT 0,
    balance DECIMAL(10,2) DEFAULT 0,
    is_premium BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    completed_jobs INTEGER DEFAULT 0,
    created_jobs INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Jobs table
CREATE TABLE jobs (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    duration VARCHAR(50),
    location VARCHAR(200),
    urgent BOOLEAN DEFAULT FALSE,
    status VARCHAR(20) DEFAULT 'open', -- open, in_progress, completed, cancelled
    created_by INTEGER REFERENCES users(id) ON DELETE CASCADE,
    assigned_to INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Applications table
CREATE TABLE applications (
    id SERIAL PRIMARY KEY,
    job_id INTEGER REFERENCES jobs(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    message TEXT,
    status VARCHAR(20) DEFAULT 'pending', -- pending, accepted, rejected
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(job_id, user_id)
);

-- Reviews table
CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    job_id INTEGER REFERENCES jobs(id) ON DELETE CASCADE,
    reviewer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    reviewed_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Messages table (Chat)
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    receiver_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    job_id INTEGER REFERENCES jobs(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications table
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- application, job_created, message, payment, review
    title VARCHAR(200) NOT NULL,
    message TEXT,
    job_id INTEGER REFERENCES jobs(id) ON DELETE SET NULL,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions table
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    job_id INTEGER REFERENCES jobs(id) ON DELETE SET NULL,
    type VARCHAR(20) NOT NULL, -- income, withdrawal, fee, bonus
    amount DECIMAL(10,2) NOT NULL,
    description VARCHAR(200),
    iban VARCHAR(34),
    status VARCHAR(20) DEFAULT 'completed', -- pending, completed, failed
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories table (optional, for dynamic categories)
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    slug VARCHAR(50) UNIQUE NOT NULL,
    icon VARCHAR(10),
    color VARCHAR(7),
    job_count INTEGER DEFAULT 0
);

-- Insert default categories
INSERT INTO categories (name, slug, icon, color) VALUES
    ('IT & Tech', 'IT', '💻', '#3b82f6'),
    ('Babysitting', 'Babysitting', '👶', '#ec4899'),
    ('Curățenie', 'Curatenie', '🧹', '#10b981'),
    ('Transport', 'Transport', '🚚', '#f59e0b'),
    ('Meseriași', 'Meseriasi', '🔧', '#8b5cf6'),
    ('Turism', 'Turism', '🗺️', '#06b6d4'),
    ('Remote', 'Remote', '🏡', '#84cc16'),
    ('Altele', 'Altele', '📦', '#a855f7');

-- Indexes for performance
CREATE INDEX idx_jobs_category ON jobs(category);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_created_by ON jobs(created_by);
CREATE INDEX idx_jobs_created_at ON jobs(created_at DESC);
CREATE INDEX idx_applications_job_id ON applications(job_id);
CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);

-- Function to update rating on new review
CREATE OR REPLACE FUNCTION update_user_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE users 
    SET 
        rating = (SELECT AVG(rating) FROM reviews WHERE reviewed_id = NEW.reviewed_id),
        review_count = (SELECT COUNT(*) FROM reviews WHERE reviewed_id = NEW.reviewed_id)
    WHERE id = NEW.reviewed_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for rating update
CREATE TRIGGER trigger_update_rating
AFTER INSERT ON reviews
FOR EACH ROW
EXECUTE FUNCTION update_user_rating();

-- Function to update category job count
CREATE OR REPLACE FUNCTION update_category_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE categories SET job_count = job_count + 1 WHERE slug = NEW.category;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE categories SET job_count = job_count - 1 WHERE slug = OLD.category;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger for category count
CREATE TRIGGER trigger_category_count
AFTER INSERT OR DELETE ON jobs
FOR EACH ROW
EXECUTE FUNCTION update_category_count();

-- Sample data for testing
INSERT INTO users (name, email, phone, password, avatar, points, rating, review_count, balance, completed_jobs) VALUES
    ('Alexandru Popescu', 'alex@test.com', '+40722123456', '$2a$10$xVWsXxUqHQ5qsX1WuQj3O.5xY8xqHzqZ9qHJ5qHzqZ9qHJ5qHzqZ9', 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex', 1250, 4.8, 15, 850.00, 12),
    ('Maria Ionescu', 'maria@test.com', '+40733234567', '$2a$10$xVWsXxUqHQ5qsX1WuQj3O.5xY8xqHzqZ9qHJ5qHzqZ9qHJ5qHzqZ9', 'https://api.dicebear.com/7.x/avataaars/svg?seed=maria', 980, 4.9, 23, 1200.00, 20),
    ('Andrei Popa', 'andrei@test.com', '+40744345678', '$2a$10$xVWsXxUqHQ5qsX1WuQj3O.5xY8xqHzqZ9qHJ5qHzqZ9qHJ5qHzqZ9', 'https://api.dicebear.com/7.x/avataaars/svg?seed=andrei', 750, 4.7, 8, 450.00, 6);

-- Note: Password hash is 'password123' for all test users
