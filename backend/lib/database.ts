import fs from 'fs';
import path from 'path';

const DB_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DB_DIR, 'users.json');
const TRANSACTIONS_FILE = path.join(DB_DIR, 'transactions.json');

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Initialize files if they don't exist
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(TRANSACTIONS_FILE)) {
  fs.writeFileSync(TRANSACTIONS_FILE, JSON.stringify([], null, 2));
}

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  merchant: string;
  category: string;
  hour: number;
  day: number;
  location: string;
  isFraud: boolean;
  confidence: number;
  createdAt: string;
}

export const database = {
  // User operations
  getUser: (email: string): User | null => {
    const users: User[] = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
    return users.find((u) => u.email === email) || null;
  },

  getUserById: (id: string): User | null => {
    const users: User[] = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
    return users.find((u) => u.id === id) || null;
  },

  createUser: (user: User): User => {
    const users: User[] = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
    users.push(user);
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
    return user;
  },

  // Transaction operations
  getTransactions: (userId: string): Transaction[] => {
    const transactions: Transaction[] = JSON.parse(fs.readFileSync(TRANSACTIONS_FILE, 'utf-8'));
    return transactions.filter((t) => t.userId === userId);
  },

  getTransaction: (id: string): Transaction | null => {
    const transactions: Transaction[] = JSON.parse(fs.readFileSync(TRANSACTIONS_FILE, 'utf-8'));
    return transactions.find((t) => t.id === id) || null;
  },

  createTransaction: (transaction: Transaction): Transaction => {
    const transactions: Transaction[] = JSON.parse(fs.readFileSync(TRANSACTIONS_FILE, 'utf-8'));
    transactions.push(transaction);
    fs.writeFileSync(TRANSACTIONS_FILE, JSON.stringify(transactions, null, 2));
    return transaction;
  },

  getStats: (userId: string) => {
    const transactions = database.getTransactions(userId);
    const fraudCount = transactions.filter((t) => t.isFraud).length;
    const legitimateCount = transactions.length - fraudCount;
    const avgConfidence =
      transactions.length > 0
        ? (transactions.reduce((acc, t) => acc + t.confidence, 0) / transactions.length * 100).toFixed(1)
        : '0.0';

    return {
      totalTransactions: transactions.length,
      fraudDetected: fraudCount,
      legitimate: legitimateCount,
      modelAccuracy: avgConfidence,
    };
  },
};
