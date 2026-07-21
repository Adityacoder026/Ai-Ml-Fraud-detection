"""
Machine Learning Model Training Pipeline
Trains Logistic Regression and Random Forest models
Evaluates performance and selects best model
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, roc_auc_score, roc_curve
import joblib
import matplotlib.pyplot as plt
import seaborn as sns
import warnings
import os

warnings.filterwarnings('ignore')

class MLPipeline:
    """Machine Learning training pipeline"""
    
    def __init__(self, data_path='dataset/transactions.csv', models_dir='models'):
        self.data_path = data_path
        self.models_dir = models_dir
        self.df = None
        self.X_train = None
        self.X_test = None
        self.y_train = None
        self.y_test = None
        self.scaler = None
        self.label_encoders = {}
        self.models = {}
        self.results = {}
        
        # Create models directory
        os.makedirs(models_dir, exist_ok=True)
    
    def load_data(self):
        """Load dataset"""
        print("Loading dataset...")
        self.df = pd.read_csv(self.data_path)
        print(f"Dataset shape: {self.df.shape}")
        print(f"Columns: {list(self.df.columns)}")
        return self.df
    
    def explore_data(self):
        """Explore dataset"""
        print("\n" + "="*60)
        print("DATA EXPLORATION")
        print("="*60)
        
        print(f"\nMissing Values:\n{self.df.isnull().sum()}")
        
        print(f"\nData Types:\n{self.df.dtypes}")
        
        print(f"\nFraud Distribution:\n{self.df['is_fraudulent'].value_counts()}")
        
        print(f"\nBasic Statistics:\n{self.df.describe()}")
    
    def preprocess_data(self):
        """Data preprocessing and feature engineering"""
        print("\n" + "="*60)
        print("DATA PREPROCESSING")
        print("="*60)
        
        df = self.df.copy()
        
        # Drop unnecessary columns
        df_processed = df.drop(['id', 'timestamp'], axis=1)
        
        # Handle categorical variables with Label Encoding
        categorical_cols = ['transaction_type', 'location', 'device_type']
        
        for col in categorical_cols:
            le = LabelEncoder()
            df_processed[col] = le.fit_transform(df_processed[col])
            self.label_encoders[col] = le
            print(f"Encoded {col}: {len(le.classes_)} unique values")
        
        # Separate features and target
        X = df_processed.drop('is_fraudulent', axis=1)
        y = df_processed['is_fraudulent']
        
        # Train-test split (80-20)
        self.X_train, self.X_test, self.y_train, self.y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Feature scaling
        self.scaler = StandardScaler()
        self.X_train = self.scaler.fit_transform(self.X_train)
        self.X_test = self.scaler.transform(self.X_test)
        
        print(f"\nTrain-Test Split:")
        print(f"  Training set: {len(self.X_train)} samples")
        print(f"  Test set: {len(self.X_test)} samples")
        print(f"  Training fraud rate: {self.y_train.mean()*100:.2f}%")
        print(f"  Test fraud rate: {self.y_test.mean()*100:.2f}%")
        
        # Save scaler
        joblib.dump(self.scaler, os.path.join(self.models_dir, 'scaler.pkl'))
        print(f"Scaler saved to models/scaler.pkl")
        
        return self.X_train, self.X_test, self.y_train, self.y_test
    
    def train_logistic_regression(self):
        """Train Logistic Regression model"""
        print("\n" + "="*60)
        print("TRAINING LOGISTIC REGRESSION")
        print("="*60)
        
        model = LogisticRegression(
            max_iter=1000,
            random_state=42,
            class_weight='balanced'
        )
        
        model.fit(self.X_train, self.y_train)
        self.models['logistic_regression'] = model
        
        # Predictions
        y_train_pred = model.predict(self.X_train)
        y_test_pred = model.predict(self.X_test)
        y_test_proba = model.predict_proba(self.X_test)[:, 1]
        
        # Evaluation
        train_acc = accuracy_score(self.y_train, y_train_pred)
        test_acc = accuracy_score(self.y_test, y_test_pred)
        precision = precision_score(self.y_test, y_test_pred)
        recall = recall_score(self.y_test, y_test_pred)
        f1 = f1_score(self.y_test, y_test_pred)
        roc_auc = roc_auc_score(self.y_test, y_test_proba)
        
        results = {
            'model_name': 'Logistic Regression',
            'train_accuracy': train_acc,
            'test_accuracy': test_acc,
            'precision': precision,
            'recall': recall,
            'f1_score': f1,
            'roc_auc': roc_auc,
            'predictions': y_test_pred,
            'probabilities': y_test_proba,
            'confusion_matrix': confusion_matrix(self.y_test, y_test_pred)
        }
        
        self.results['logistic_regression'] = results
        
        print(f"Training Accuracy: {train_acc:.4f}")
        print(f"Test Accuracy: {test_acc:.4f}")
        print(f"Precision: {precision:.4f}")
        print(f"Recall: {recall:.4f}")
        print(f"F1-Score: {f1:.4f}")
        print(f"ROC-AUC: {roc_auc:.4f}")
        
        # Save model
        model_path = os.path.join(self.models_dir, 'logistic_regression.pkl')
        joblib.dump(model, model_path)
        print(f"Model saved to {model_path}")
        
        return model, results
    
    def train_random_forest(self):
        """Train Random Forest model"""
        print("\n" + "="*60)
        print("TRAINING RANDOM FOREST")
        print("="*60)
        
        model = RandomForestClassifier(
            n_estimators=200,
            max_depth=20,
            min_samples_split=10,
            min_samples_leaf=4,
            random_state=42,
            class_weight='balanced',
            n_jobs=-1
        )
        
        model.fit(self.X_train, self.y_train)
        self.models['random_forest'] = model
        
        # Predictions
        y_train_pred = model.predict(self.X_train)
        y_test_pred = model.predict(self.X_test)
        y_test_proba = model.predict_proba(self.X_test)[:, 1]
        
        # Evaluation
        train_acc = accuracy_score(self.y_train, y_train_pred)
        test_acc = accuracy_score(self.y_test, y_test_pred)
        precision = precision_score(self.y_test, y_test_pred)
        recall = recall_score(self.y_test, y_test_pred)
        f1 = f1_score(self.y_test, y_test_pred)
        roc_auc = roc_auc_score(self.y_test, y_test_proba)
        
        # Feature importance
        feature_importance = pd.DataFrame({
            'feature': ['amount', 'transaction_type', 'location', 'device_type', 'hour_of_day', 'day_of_week'],
            'importance': model.feature_importances_
        }).sort_values('importance', ascending=False)
        
        results = {
            'model_name': 'Random Forest',
            'train_accuracy': train_acc,
            'test_accuracy': test_acc,
            'precision': precision,
            'recall': recall,
            'f1_score': f1,
            'roc_auc': roc_auc,
            'predictions': y_test_pred,
            'probabilities': y_test_proba,
            'confusion_matrix': confusion_matrix(self.y_test, y_test_pred),
            'feature_importance': feature_importance
        }
        
        self.results['random_forest'] = results
        
        print(f"Training Accuracy: {train_acc:.4f}")
        print(f"Test Accuracy: {test_acc:.4f}")
        print(f"Precision: {precision:.4f}")
        print(f"Recall: {recall:.4f}")
        print(f"F1-Score: {f1:.4f}")
        print(f"ROC-AUC: {roc_auc:.4f}")
        
        print(f"\nFeature Importance:")
        print(feature_importance.to_string(index=False))
        
        # Save model
        model_path = os.path.join(self.models_dir, 'random_forest.pkl')
        joblib.dump(model, model_path)
        print(f"Model saved to {model_path}")
        
        return model, results
    
    def compare_models(self):
        """Compare model performance"""
        print("\n" + "="*60)
        print("MODEL COMPARISON")
        print("="*60)
        
        comparison_df = pd.DataFrame({
            'Model': [self.results[key]['model_name'] for key in self.results],
            'Accuracy': [self.results[key]['test_accuracy'] for key in self.results],
            'Precision': [self.results[key]['precision'] for key in self.results],
            'Recall': [self.results[key]['recall'] for key in self.results],
            'F1-Score': [self.results[key]['f1_score'] for key in self.results],
            'ROC-AUC': [self.results[key]['roc_auc'] for key in self.results]
        })
        
        print(comparison_df.to_string(index=False))
        
        # Select best model
        best_model_name = comparison_df.loc[comparison_df['F1-Score'].idxmax(), 'Model']
        print(f"\n🏆 Best Model: {best_model_name} (F1-Score: {comparison_df['F1-Score'].max():.4f})")
        
        return comparison_df
    
    def plot_confusion_matrices(self):
        """Plot confusion matrices"""
        print("\nGenerating confusion matrix plots...")
        
        fig, axes = plt.subplots(1, 2, figsize=(12, 4))
        
        for idx, (model_name, results) in enumerate(self.results.items()):
            cm = results['confusion_matrix']
            sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', ax=axes[idx])
            axes[idx].set_title(f"Confusion Matrix - {results['model_name']}")
            axes[idx].set_ylabel('Actual')
            axes[idx].set_xlabel('Predicted')
        
        plt.tight_layout()
        plt.savefig(os.path.join(self.models_dir, 'confusion_matrices.png'))
        print(f"Saved to models/confusion_matrices.png")
        plt.close()
    
    def plot_roc_curves(self):
        """Plot ROC curves"""
        print("Generating ROC curves...")
        
        plt.figure(figsize=(10, 6))
        
        for model_name, results in self.results.items():
            fpr, tpr, _ = roc_curve(self.y_test, results['probabilities'])
            roc_auc = results['roc_auc']
            plt.plot(fpr, tpr, label=f"{results['model_name']} (AUC={roc_auc:.4f})")
        
        plt.plot([0, 1], [0, 1], 'k--', label='Random Classifier')
        plt.xlabel('False Positive Rate')
        plt.ylabel('True Positive Rate')
        plt.title('ROC Curves - Model Comparison')
        plt.legend()
        plt.grid(True, alpha=0.3)
        plt.savefig(os.path.join(self.models_dir, 'roc_curves.png'))
        print(f"Saved to models/roc_curves.png")
        plt.close()
    
    def save_best_model(self):
        """Save best performing model as default"""
        # Compare and find best
        best_model_key = max(self.results, key=lambda x: self.results[x]['f1_score'])
        best_model = self.models[best_model_key]
        
        # Save as model.pkl (default model)
        joblib.dump(best_model, os.path.join(self.models_dir, 'model.pkl'))
        print(f"\n✅ Best model ({best_model_key}) saved as models/model.pkl")
    
    def run(self):
        """Run complete pipeline"""
        print("\n" + "="*60)
        print("FRAUD DETECTION ML PIPELINE")
        print("="*60)
        
        # Load and explore
        self.load_data()
        self.explore_data()
        
        # Preprocess
        self.preprocess_data()
        
        # Train models
        self.train_logistic_regression()
        self.train_random_forest()
        
        # Compare and visualize
        self.compare_models()
        self.plot_confusion_matrices()
        self.plot_roc_curves()
        
        # Save best model
        self.save_best_model()
        
        print("\n" + "="*60)
        print("TRAINING COMPLETE ✅")
        print("="*60)
        print("\nGenerated Files:")
        print("  - models/model.pkl (best model)")
        print("  - models/scaler.pkl (feature scaler)")
        print("  - models/random_forest.pkl")
        print("  - models/logistic_regression.pkl")
        print("  - models/confusion_matrices.png")
        print("  - models/roc_curves.png")


def main():
    """Main execution"""
    pipeline = MLPipeline()
    pipeline.run()


if __name__ == '__main__':
    main()
