import { ObjectId } from 'mongodb';

export interface UserSettings {
  _id?: ObjectId;
  userId: string;
  
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  location: string;
  bio: string;
  
  grade: string;
  school: string;
  graduationYear: string;
  
  emailNotifications: boolean;
  pushNotifications: boolean;
  assignmentReminders: boolean;
  gradeUpdates: boolean;
  courseAnnouncements: boolean;
  
  profileVisibility: string;
  showEmail: boolean;
  showPhone: boolean;
  allowMessages: boolean;
  
  studyReminders: boolean;
  difficultyLevel: string;
  learningStyle: string;
  
  weeklyStudyHours: string;
  targetScore: string;
  roadmapAdjustments: boolean;
  progressTrackingView: string;
  
  createdAt: Date;
  updatedAt: Date;
}

export const defaultUserSettings: Partial<UserSettings> = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  location: "",
  bio: "",
  
  grade: "12th Grade",
  school: "",
  graduationYear: "2024",
  
  emailNotifications: true,
  pushNotifications: true,
  assignmentReminders: true,
  gradeUpdates: true,
  courseAnnouncements: true,
  
  profileVisibility: "friends",
  showEmail: false,
  showPhone: false,
  allowMessages: true,
  
  studyReminders: true,
  difficultyLevel: "intermediate",
  learningStyle: "visual",
  
  weeklyStudyHours: "15",
  targetScore: "85",
  roadmapAdjustments: true,
  progressTrackingView: "detailed",
};
