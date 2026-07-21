import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { database, User } from './database';
import { randomBytes } from 'crypto';

const SECRET_KEY = process.env.JWT_SECRET || 'fraud-detection-secret-key-2024';

export interface JWTPayload {
  userId: string;
  email: string;
}

export const auth = {
  // Hash password
  hashPassword: async (password: string): Promise<string> => {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  },

  // Compare password
  comparePassword: async (password: string, hashedPassword: string): Promise<boolean> => {
    return bcrypt.compare(password, hashedPassword);
  },

  // Generate JWT token
  generateToken: (userId: string, email: string): string => {
    return jwt.sign({ userId, email }, SECRET_KEY, { expiresIn: '7d' });
  },

  // Verify JWT token
  verifyToken: (token: string): JWTPayload | null => {
    try {
      const decoded = jwt.verify(token, SECRET_KEY) as JWTPayload;
      return decoded;
    } catch (error) {
      return null;
    }
  },

  // Register user
  register: async (email: string, password: string, name: string): Promise<{ success: boolean; message: string; token?: string; user?: User }> => {
    try {
      // Check if user exists
      const existingUser = database.getUser(email);
      if (existingUser) {
        return { success: false, message: 'Email already registered' };
      }

      // Hash password
      const hashedPassword = await auth.hashPassword(password);

      // Create user
      const userId = `user-${randomBytes(8).toString('hex')}`;
      const newUser: User = {
        id: userId,
        email,
        password: hashedPassword,
        name,
        createdAt: new Date().toISOString(),
      };

      database.createUser(newUser);

      // Generate token
      const token = auth.generateToken(userId, email);

      return {
        success: true,
        message: 'User registered successfully',
        token,
        user: { ...newUser, password: '' },
      };
    } catch (error) {
      return { success: false, message: 'Registration failed' };
    }
  },

  // Login user
  login: async (email: string, password: string): Promise<{ success: boolean; message: string; token?: string; user?: User }> => {
    try {
      // Find user
      const user = database.getUser(email);
      if (!user) {
        return { success: false, message: 'Invalid email or password' };
      }

      // Compare password
      const isPasswordValid = await auth.comparePassword(password, user.password);
      if (!isPasswordValid) {
        return { success: false, message: 'Invalid email or password' };
      }

      // Generate token
      const token = auth.generateToken(user.id, user.email);

      return {
        success: true,
        message: 'Login successful',
        token,
        user: { ...user, password: '' },
      };
    } catch (error) {
      return { success: false, message: 'Login failed' };
    }
  },
};
