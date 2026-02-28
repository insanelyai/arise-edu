import { ObjectId } from 'mongodb';

export interface UserActivity {
  _id?: ObjectId;
  userId: string;
  date: Date;
  timeSpent: number; // in seconds
  quizzesCompleted: number;
  streak: number; // current streak count
  activities: {
    type: 'login' | 'quiz' | 'lesson' | 'roadmap' | 'code' | 'ar' | 'notes' | 'visualization' | 'podcast' | 'codinglab' | 'learning';
    timestamp: Date;
    details?: any;
  }[];
  rewards: {
    type: 'streak' | 'quiz' | 'time' | 'activity';
    amount: number;
    claimed: boolean;
    timestamp?: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

export interface UserStats {
  userId: string;
  totalCoins: number;
  streakDays: number;
  lastActive: Date;
  createdAt: Date;
  updatedAt: Date;
} 