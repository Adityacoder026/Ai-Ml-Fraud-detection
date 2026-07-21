"""
Database Connection and Query Module
Handles all MySQL database operations
"""

import mysql.connector
from mysql.connector import Error
from config import Config
import logging

logger = logging.getLogger(__name__)

class Database:
    """Database connection pool and query executor"""
    
    def __init__(self):
        self.connection = None
    
    def connect(self):
        """Establish database connection"""
        try:
            self.connection = mysql.connector.connect(
                host=Config.MYSQL_HOST,
                user=Config.MYSQL_USER,
                password=Config.MYSQL_PASSWORD,
                database=Config.MYSQL_DATABASE
            )
            if self.connection.is_connected():
                logger.info("Successfully connected to MySQL database")
                return True
        except Error as e:
            logger.error(f"Database connection error: {e}")
            return False
    
    def disconnect(self):
        """Close database connection"""
        if self.connection and self.connection.is_connected():
            self.connection.close()
            logger.info("Database connection closed")
    
    def execute_query(self, query, params=None, fetch_one=False):
        """
        Execute SELECT query
        
        Args:
            query: SQL query string
            params: Query parameters (for prepared statements)
            fetch_one: Return single row if True, else return all rows
        
        Returns:
            Query result or None if error
        """
        try:
            cursor = self.connection.cursor(dictionary=True)
            
            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)
            
            if fetch_one:
                result = cursor.fetchone()
            else:
                result = cursor.fetchall()
            
            cursor.close()
            return result
        
        except Error as e:
            logger.error(f"Query execution error: {e}")
            return None
    
    def execute_update(self, query, params=None):
        """
        Execute INSERT, UPDATE, DELETE query
        
        Args:
            query: SQL query string
            params: Query parameters (for prepared statements)
        
        Returns:
            Number of affected rows or -1 if error
        """
        try:
            cursor = self.connection.cursor()
            
            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)
            
            self.connection.commit()
            affected_rows = cursor.rowcount
            cursor.close()
            return affected_rows
        
        except Error as e:
            self.connection.rollback()
            logger.error(f"Update execution error: {e}")
            return -1
    
    def execute_insert(self, query, params=None):
        """
        Execute INSERT query and get last insert ID
        
        Args:
            query: SQL INSERT query
            params: Query parameters
        
        Returns:
            Last inserted ID or -1 if error
        """
        try:
            cursor = self.connection.cursor()
            
            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)
            
            self.connection.commit()
            last_id = cursor.lastrowid
            cursor.close()
            return last_id
        
        except Error as e:
            self.connection.rollback()
            logger.error(f"Insert execution error: {e}")
            return -1
    
    def execute_many(self, query, data):
        """
        Execute bulk insert/update
        
        Args:
            query: SQL query with %s placeholders
            data: List of tuples with data
        
        Returns:
            Number of affected rows or -1 if error
        """
        try:
            cursor = self.connection.cursor()
            cursor.executemany(query, data)
            self.connection.commit()
            affected_rows = cursor.rowcount
            cursor.close()
            return affected_rows
        
        except Error as e:
            self.connection.rollback()
            logger.error(f"Bulk operation error: {e}")
            return -1
    
    def call_procedure(self, procedure_name, args=None):
        """
        Call stored procedure
        
        Args:
            procedure_name: Name of stored procedure
            args: Arguments for procedure
        
        Returns:
            Procedure results or None
        """
        try:
            cursor = self.connection.cursor(dictionary=True)
            cursor.callproc(procedure_name, args or [])
            results = []
            
            for result in cursor.stored_results():
                results.extend(result.fetchall())
            
            cursor.close()
            return results
        
        except Error as e:
            logger.error(f"Procedure call error: {e}")
            return None


# Global database instance
db = Database()

# Helper functions for common queries

def get_user_by_email(email):
    """Get user by email"""
    query = "SELECT * FROM users WHERE email = %s"
    return db.execute_query(query, (email,), fetch_one=True)

def get_user_by_id(user_id):
    """Get user by ID"""
    query = "SELECT id, username, email, full_name FROM users WHERE id = %s"
    return db.execute_query(query, (user_id,), fetch_one=True)

def get_user_transactions(user_id, limit=50, offset=0):
    """Get user transactions with pagination"""
    query = """
    SELECT * FROM transactions 
    WHERE user_id = %s 
    ORDER BY created_at DESC 
    LIMIT %s OFFSET %s
    """
    return db.execute_query(query, (user_id, limit, offset))

def get_user_dashboard_stats(user_id):
    """Get user dashboard statistics"""
    query = """
    SELECT 
        COUNT(*) as total_transactions,
        SUM(is_fraudulent) as fraudulent_count,
        COUNT(*) - SUM(is_fraudulent) as safe_count,
        ROUND(SUM(is_fraudulent) / COUNT(*) * 100, 2) as fraud_percentage,
        AVG(fraud_probability) as avg_fraud_probability
    FROM transactions 
    WHERE user_id = %s
    """
    return db.execute_query(query, (user_id,), fetch_one=True)

def get_monthly_fraud_stats(user_id):
    """Get monthly fraud statistics"""
    query = """
    SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as total_transactions,
        SUM(is_fraudulent) as fraudulent_count,
        ROUND(SUM(is_fraudulent) / COUNT(*) * 100, 2) as fraud_percentage
    FROM transactions 
    WHERE user_id = %s
    GROUP BY DATE_FORMAT(created_at, '%Y-%m')
    ORDER BY month DESC
    LIMIT 12
    """
    return db.execute_query(query, (user_id,))

def save_transaction(user_id, amount, transaction_type, location, device_type):
    """Save transaction to database"""
    query = """
    INSERT INTO transactions 
    (user_id, amount, transaction_type, location, device_type)
    VALUES (%s, %s, %s, %s, %s)
    """
    return db.execute_insert(query, (user_id, amount, transaction_type, location, device_type))

def update_transaction_prediction(transaction_id, fraud_probability, is_fraudulent):
    """Update transaction with fraud prediction"""
    query = """
    UPDATE transactions 
    SET fraud_probability = %s, is_fraudulent = %s 
    WHERE id = %s
    """
    return db.execute_update(query, (fraud_probability, is_fraudulent, transaction_id))

def save_prediction(transaction_id, model_name, prediction, fraud_probability, confidence):
    """Save prediction record"""
    query = """
    INSERT INTO predictions 
    (transaction_id, model_name, prediction_result, fraud_probability, confidence)
    VALUES (%s, %s, %s, %s, %s)
    """
    return db.execute_insert(query, (transaction_id, model_name, prediction, fraud_probability, confidence))

def log_audit(user_id, action, details, ip_address, status='success'):
    """Log audit entry"""
    query = """
    INSERT INTO audit_logs 
    (user_id, action, details, ip_address, status)
    VALUES (%s, %s, %s, %s, %s)
    """
    return db.execute_insert(query, (user_id, action, details, ip_address, status))
