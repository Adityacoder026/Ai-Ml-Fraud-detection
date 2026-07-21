"""
Realistic Transaction Dataset Generator
Creates 10,000+ sample transactions with fraud labels for model training
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random
import os

class DataGenerator:
    """Generate realistic transaction dataset"""
    
    def __init__(self, n_samples=10000, fraud_percentage=0.08):
        self.n_samples = n_samples
        self.fraud_percentage = fraud_percentage
        self.n_fraud = int(n_samples * fraud_percentage)
        self.n_legitimate = n_samples - self.n_fraud
        
        # Feature options
        self.transaction_types = [
            'online_purchase', 'atm_withdrawal', 'transfer', 
            'bill_payment', 'cash_deposit', 'check_deposit',
            'wire_transfer', 'mobile_payment', 'subscription',
            'retail_purchase', 'gas_station', 'restaurant'
        ]
        
        self.locations = [
            'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix',
            'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose',
            'Austin', 'Seattle', 'Denver', 'Boston', 'Miami',
            'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Singapore',
            'London', 'Paris', 'Tokyo', 'Sydney', 'Dubai'
        ]
        
        self.device_types = ['desktop', 'mobile', 'tablet', 'atm', 'pos_terminal']
    
    def generate_legitimate_transactions(self):
        """Generate legitimate transactions"""
        data = []
        
        for _ in range(self.n_legitimate):
            # Normal transaction amounts (80% under 5000)
            if random.random() < 0.8:
                amount = np.random.normal(500, 300)
            else:
                amount = np.random.normal(3000, 1500)
            
            amount = max(10, min(10000, amount))  # Clamp between 10-10000
            
            # Random timestamp in last 90 days
            days_ago = random.randint(0, 90)
            hours = random.randint(0, 23)
            minutes = random.randint(0, 59)
            timestamp = datetime.now() - timedelta(days=days_ago, hours=hours, minutes=minutes)
            
            # Hour of day
            hour_of_day = timestamp.hour
            
            # Day of week (0=Monday, 6=Sunday)
            day_of_week = timestamp.weekday()
            
            # Transaction type (weighted towards common ones)
            transaction_type = random.choices(
                self.transaction_types,
                weights=[20, 15, 20, 15, 10, 5, 5, 5, 2, 2, 3, 3]
            )[0]
            
            # Location
            location = random.choice(self.locations)
            
            # Device type (weighted)
            device_type = random.choices(
                self.device_types,
                weights=[40, 35, 10, 10, 5]
            )[0]
            
            data.append({
                'amount': round(amount, 2),
                'transaction_type': transaction_type,
                'location': location,
                'device_type': device_type,
                'hour_of_day': hour_of_day,
                'day_of_week': day_of_week,
                'timestamp': timestamp,
                'is_fraudulent': 0
            })
        
        return data
    
    def generate_fraudulent_transactions(self):
        """Generate fraudulent transactions with suspicious patterns"""
        data = []
        
        for _ in range(self.n_fraud):
            # Fraud patterns:
            # 1. Very high amounts (40%)
            # 2. Unusual times (20%)
            # 3. Multiple locations in short time (20%)
            # 4. Unusual device patterns (20%)
            
            fraud_pattern = random.random()
            
            if fraud_pattern < 0.4:
                # High amount fraud
                amount = np.random.uniform(5000, 15000)
            elif fraud_pattern < 0.6:
                # Unusual time fraud (night hours)
                amount = np.random.uniform(100, 5000)
            elif fraud_pattern < 0.8:
                # Multi-location fraud
                amount = np.random.uniform(500, 10000)
            else:
                # Unusual device fraud
                amount = np.random.uniform(1000, 8000)
            
            # Timestamp with bias towards night hours
            days_ago = random.randint(0, 90)
            if fraud_pattern < 0.6:
                hour_of_day = random.choices(range(24), weights=[8]*24)[0]
                # Bias towards night (22-5 AM)
                if random.random() < 0.7:
                    hour_of_day = random.randint(22, 23) if random.random() < 0.5 else random.randint(0, 5)
            else:
                hour_of_day = random.randint(0, 23)
            
            minutes = random.randint(0, 59)
            timestamp = datetime.now() - timedelta(days=days_ago, hours=hour_of_day, minutes=minutes)
            
            # Day of week
            day_of_week = timestamp.weekday()
            
            # Transaction type (weighted towards transfers and large payments)
            transaction_type = random.choices(
                self.transaction_types,
                weights=[2, 5, 30, 8, 2, 1, 30, 2, 2, 5, 2, 2]
            )[0]
            
            # Location (potentially unusual)
            if random.random() < 0.7:
                location = random.choice(['Mumbai', 'Delhi', 'Singapore', 'Dubai'])
            else:
                location = random.choice(self.locations)
            
            # Device type (weighted towards unusual)
            device_type = random.choices(
                self.device_types,
                weights=[10, 20, 30, 25, 15]
            )[0]
            
            data.append({
                'amount': round(amount, 2),
                'transaction_type': transaction_type,
                'location': location,
                'device_type': device_type,
                'hour_of_day': hour_of_day,
                'day_of_week': day_of_week,
                'timestamp': timestamp,
                'is_fraudulent': 1
            })
        
        return data
    
    def generate(self):
        """Generate complete dataset"""
        print(f"Generating {self.n_samples} transactions...")
        print(f"- Legitimate: {self.n_legitimate} ({100-self.fraud_percentage*100:.1f}%)")
        print(f"- Fraudulent: {self.n_fraud} ({self.fraud_percentage*100:.1f}%)")
        
        # Generate both types
        legitimate = self.generate_legitimate_transactions()
        fraudulent = self.generate_fraudulent_transactions()
        
        # Combine and shuffle
        all_data = legitimate + fraudulent
        random.shuffle(all_data)
        
        # Convert to DataFrame
        df = pd.DataFrame(all_data)
        
        # Sort by timestamp
        df = df.sort_values('timestamp').reset_index(drop=True)
        
        # Add ID column
        df.insert(0, 'id', range(1, len(df) + 1))
        
        print(f"\nDataset created successfully!")
        print(f"Shape: {df.shape}")
        print(f"\nFraud Distribution:")
        print(df['is_fraudulent'].value_counts())
        print(f"\nTransaction Type Distribution:")
        print(df['transaction_type'].value_counts())
        print(f"\nDataset Preview:")
        print(df.head())
        
        return df
    
    def save_to_csv(self, filepath='transactions.csv'):
        """Generate and save dataset to CSV"""
        df = self.generate()
        df.to_csv(filepath, index=False)
        print(f"\nDataset saved to {filepath}")
        return df


def main():
    """Main execution"""
    
    # Create output directory if needed
    os.makedirs('dataset', exist_ok=True)
    
    # Generate dataset
    generator = DataGenerator(n_samples=10000, fraud_percentage=0.08)
    df = generator.save_to_csv('dataset/transactions.csv')
    
    # Display statistics
    print("\n" + "="*50)
    print("DATASET STATISTICS")
    print("="*50)
    
    print(f"\nTotal Records: {len(df)}")
    print(f"Date Range: {df['timestamp'].min()} to {df['timestamp'].max()}")
    print(f"\nAmount Statistics:")
    print(f"  Mean: ${df['amount'].mean():.2f}")
    print(f"  Median: ${df['amount'].median():.2f}")
    print(f"  Min: ${df['amount'].min():.2f}")
    print(f"  Max: ${df['amount'].max():.2f}")
    print(f"  Std Dev: ${df['amount'].std():.2f}")
    
    print(f"\nFraud Statistics:")
    fraud_count = (df['is_fraudulent'] == 1).sum()
    print(f"  Total Fraud Cases: {fraud_count}")
    print(f"  Fraud Rate: {fraud_count/len(df)*100:.2f}%")
    
    print(f"\nLocation Distribution (Top 10):")
    print(df['location'].value_counts().head(10))
    
    print(f"\nDevice Type Distribution:")
    print(df['device_type'].value_counts())
    
    print(f"\nHour of Day Distribution (Fraud vs Legitimate):")
    fraud_by_hour = df[df['is_fraudulent'] == 1]['hour_of_day'].value_counts().sort_index()
    legitimate_by_hour = df[df['is_fraudulent'] == 0]['hour_of_day'].value_counts().sort_index()
    print(f"  Fraud Cases by Hour: {dict(fraud_by_hour.head(5))}")


if __name__ == '__main__':
    main()
