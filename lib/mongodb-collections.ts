import clientPromise from './mongodb';
import { User, Account, Session, VerificationToken } from '../models/User';
import { UserActivity, UserStats } from '../models/UserActivity';
import { Quiz, QuizAttempt, QuizProgress } from '../models/Quiz';
import { UserSettings } from '../models/UserSettings';
import { Collection } from 'mongodb';

// Define Payment interface
export interface Payment {
  userId: string;
  amount: number;
  coinsAdded: number;
  paymentMethod: string;
  paymentId: string;
  orderId?: string;
  signature?: string;
  status: string;
  createdAt: Date;
  previousCoins?: number;
  newTotalCoins?: number;
}

// Define Quiz Redemption interface
export interface QuizRedemption {
  userId: string;
  redeemedCount: number;
  lastRedemptionDate: Date;
  completedQuizIds?: string[];
  createdAt: Date;
  updatedAt: Date;
}

// This utility helps us get typed collections from MongoDB
export async function getCollections() {
  try {
    const client = await clientPromise;
    const db = client.db('sharecerti');

  return {
    users: db.collection<User>('users'),
    userSettings: db.collection<UserSettings>('userSettings'),
    accounts: db.collection<Account>('accounts'),
    sessions: db.collection<Session>('sessions'),
    verificationTokens: db.collection<VerificationToken>('verificationTokens'),
    activities: db.collection<UserActivity>('activities'),
    userStats: db.collection<UserStats>('userStats'),
    payments: db.collection<Payment>('payments'),
    quizRedemptions: db.collection<QuizRedemption>('quizRedemptions'),
    quizzes: db.collection<Quiz>('quizzes'),
    quizAttempts: db.collection<QuizAttempt>('quizAttempts'),
    quizProgress: db.collection<QuizProgress>('quizProgress'),
  };
  } catch (error) {
    console.error('Failed to get MongoDB collections:', error);
    throw error; // Rethrow to handle in the calling code
  }
}

// Helper functions for common operations
export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const collections = await getCollections();
    return collections.users.findOne({ email });
  } catch (error) {
    console.error(`Error getting user by email ${email}:`, error);
    return null;
  }
}

export async function getUserById(id: string): Promise<User | null> {
  try {
    const collections = await getCollections();
    const { ObjectId } = await import('mongodb');
    return collections.users.findOne({ _id: new ObjectId(id) });
  } catch (error) {
    console.error(`Error getting user by ID ${id}:`, error);
    return null;
  }
}

export async function getAccountByUserId(userId: string): Promise<Account | null> {
  try {
    const collections = await getCollections();
    const { ObjectId } = await import('mongodb');
    return collections.accounts.findOne({ userId: new ObjectId(userId) });
  } catch (error) {
    console.error(`Error getting account for user ID ${userId}:`, error);
    return null;
  }
} 