import { ObjectId } from 'mongodb';

export type UserRole = 'student' | 'teacher';

export interface User {
  _id?: ObjectId;
  name: string;
  email: string;
  image?: string;
  emailVerified?: Date;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface Account {
  _id?: ObjectId;
  userId: ObjectId;
  provider: string;
  providerAccountId: string;
  type: string;
  access_token?: string;
  expires_at?: number;
  refresh_token?: string;
  token_type?: string;
  scope?: string;
  id_token?: string;
  session_state?: string;
}

export interface Session {
  _id?: ObjectId;
  userId: ObjectId;
  expires: Date;
  sessionToken: string;
}

export interface VerificationToken {
  _id?: ObjectId;
  identifier: string;
  token: string;
  expires: Date;
} 