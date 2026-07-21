-- Fraud Detection System Database Schema
-- Run this script to initialize the database

-- Create Database
CREATE DATABASE IF NOT EXISTS fraud_detection;
USE fraud_detection;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    transaction_type VARCHAR(50) NOT NULL,
    location VARCHAR(100),
    device_type VARCHAR(50),
    hour_of_day INT,
    day_of_week INT,
    is_fraudulent INT DEFAULT 0,
    fraud_probability DECIMAL(5, 4) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at),
    INDEX idx_is_fraudulent (is_fraudulent)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Predictions Table
CREATE TABLE IF NOT EXISTS predictions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    transaction_id INT NOT NULL,
    model_name VARCHAR(50) NOT NULL,
    prediction_result VARCHAR(20) NOT NULL,
    fraud_probability DECIMAL(5, 4),
    confidence DECIMAL(5, 4),
    processing_time_ms INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
    INDEX idx_transaction_id (transaction_id),
    INDEX idx_model_name (model_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    action VARCHAR(255) NOT NULL,
    details TEXT,
    ip_address VARCHAR(45),
    status VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at),
    INDEX idx_action (action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Model Performance Table
CREATE TABLE IF NOT EXISTS model_performance (
    id INT PRIMARY KEY AUTO_INCREMENT,
    model_name VARCHAR(50) NOT NULL,
    accuracy DECIMAL(5, 4),
    precision DECIMAL(5, 4),
    recall DECIMAL(5, 4),
    f1_score DECIMAL(5, 4),
    auc_roc DECIMAL(5, 4),
    training_samples INT,
    trained_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT FALSE,
    INDEX idx_model_name (model_name),
    INDEX idx_trained_at (trained_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Initial Model Performance Records
INSERT INTO model_performance (model_name, accuracy, precision, recall, f1_score, auc_roc, training_samples)
VALUES 
    ('logistic_regression', 0.88, 0.86, 0.82, 0.84, 0.90, 10000),
    ('random_forest', 0.94, 0.92, 0.89, 0.90, 0.96, 10000);

-- Create Views for Analytics

-- View: Monthly Fraud Statistics
CREATE OR REPLACE VIEW v_monthly_fraud_stats AS
SELECT 
    DATE_FORMAT(t.created_at, '%Y-%m') as month,
    COUNT(*) as total_transactions,
    SUM(t.is_fraudulent) as fraudulent_count,
    ROUND(SUM(t.is_fraudulent) / COUNT(*) * 100, 2) as fraud_percentage,
    AVG(t.fraud_probability) as avg_fraud_probability
FROM transactions t
GROUP BY DATE_FORMAT(t.created_at, '%Y-%m')
ORDER BY month DESC;

-- View: Transaction Type Analysis
CREATE OR REPLACE VIEW v_transaction_type_analysis AS
SELECT 
    transaction_type,
    COUNT(*) as count,
    SUM(amount) as total_amount,
    SUM(is_fraudulent) as fraud_count,
    ROUND(SUM(is_fraudulent) / COUNT(*) * 100, 2) as fraud_percentage
FROM transactions
GROUP BY transaction_type
ORDER BY count DESC;

-- View: Device Type Fraud Analysis
CREATE OR REPLACE VIEW v_device_fraud_analysis AS
SELECT 
    device_type,
    COUNT(*) as total_transactions,
    SUM(is_fraudulent) as fraud_count,
    ROUND(SUM(is_fraudulent) / COUNT(*) * 100, 2) as fraud_percentage,
    AVG(amount) as avg_amount
FROM transactions
GROUP BY device_type
ORDER BY fraud_percentage DESC;

-- View: User Transaction Summary
CREATE OR REPLACE VIEW v_user_summary AS
SELECT 
    u.id,
    u.username,
    u.email,
    COUNT(t.id) as total_transactions,
    SUM(t.is_fraudulent) as fraudulent_transactions,
    ROUND(SUM(t.is_fraudulent) / COUNT(t.id) * 100, 2) as fraud_percentage,
    SUM(t.amount) as total_amount,
    MAX(t.created_at) as last_transaction_date
FROM users u
LEFT JOIN transactions t ON u.id = t.user_id
GROUP BY u.id, u.username, u.email;

-- Create Stored Procedure for Analytics
DELIMITER //

CREATE PROCEDURE sp_get_fraud_summary(IN p_user_id INT)
BEGIN
    SELECT 
        (SELECT COUNT(*) FROM transactions WHERE user_id = p_user_id) as total_transactions,
        (SELECT SUM(is_fraudulent) FROM transactions WHERE user_id = p_user_id) as fraud_count,
        (SELECT COUNT(*) FROM predictions WHERE transaction_id IN (SELECT id FROM transactions WHERE user_id = p_user_id)) as predictions_made,
        (SELECT AVG(fraud_probability) FROM transactions WHERE user_id = p_user_id) as avg_fraud_probability;
END //

DELIMITER ;

-- Create Indexes for Performance
CREATE INDEX idx_transaction_user_created ON transactions(user_id, created_at);
CREATE INDEX idx_prediction_transaction_created ON predictions(transaction_id, created_at);
CREATE INDEX idx_audit_user_action ON audit_logs(user_id, action);

-- Set Permissions (Optional, for security)
-- GRANT SELECT, INSERT, UPDATE ON fraud_detection.* TO 'fraud_user'@'localhost' IDENTIFIED BY 'secure_password';
-- GRANT SELECT ON fraud_detection.* TO 'fraud_readonly'@'localhost' IDENTIFIED BY 'readonly_password';

-- Verify Tables Created
SHOW TABLES;
