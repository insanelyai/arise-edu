import { ObjectId } from 'mongodb';

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  difficulty?: string;
}

export interface Quiz {
  _id?: ObjectId;
  id: string; // Keep the original ID format for compatibility
  title: string;
  description: string;
  questions: QuizQuestion[];
  createdBy: string; // User ID who created the quiz
  createdAt: Date;
  updatedAt: Date;
  thumbnail?: string;
  isPublic?: boolean; // Whether the quiz is visible to other users
}

export interface QuizAttempt {
  _id?: ObjectId;
  quizId: string;
  userId: string;
  score: number; // Percentage score
  totalQuestions: number;
  correctAnswers: number;
  answers: {
    questionId: number;
    selectedAnswer: number;
    isCorrect: boolean;
  }[];
  completedAt: Date;
  timeSpent?: number; // Time taken in seconds
}

export interface QuizProgress {
  _id?: ObjectId;
  userId: string;
  quizId: string;
  attempts: number;
  bestScore: number;
  lastAttemptAt: Date;
  averageScore: number;
}