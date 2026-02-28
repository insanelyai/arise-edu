import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { trackQuizCompletion } from '@/lib/userActivityUtils';
import { getCollections } from '@/lib/mongodb-collections';
import type { QuizAttempt, QuizProgress } from '@/models/Quiz';

export async function POST(req: NextRequest) {
  try {
    const { quiz } = await req.json();
    
    if (!quiz || !quiz.id) {
      return NextResponse.json({ error: 'Quiz data is required' }, { status: 400 });
    }
    
    // Get the authenticated user
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const userId = token.userId;
    const collections = await getCollections();
    
    // Extract the latest quiz attempt from the progress data
    const userProgress = quiz.progress?.[userId];
    if (!userProgress || userProgress.length === 0) {
      return NextResponse.json({ error: 'No progress data found' }, { status: 400 });
    }
    
    // Get the latest attempt
    const latestAttempt = userProgress[userProgress.length - 1];
    
    // Create quiz attempt record
    const quizAttempt: Omit<QuizAttempt, '_id'> = {
      quizId: quiz.id,
      userId: userId,
      score: latestAttempt.score,
      totalQuestions: quiz.questions.length,
      correctAnswers: latestAttempt.answers.filter((a: any) => a.isCorrect).length,
      answers: latestAttempt.answers,
      completedAt: new Date(latestAttempt.date),
    };
    
    // Save quiz attempt
    await collections.quizAttempts.insertOne(quizAttempt);
    
    // Update or create quiz progress
    const existingProgress = await collections.quizProgress.findOne({
      userId: userId,
      quizId: quiz.id
    });
    
    if (existingProgress) {
      // Update existing progress
      const allAttempts = await collections.quizAttempts.find({
        userId: userId,
        quizId: quiz.id
      }).toArray();
      
      const bestScore = Math.max(...allAttempts.map(a => a.score));
      const averageScore = allAttempts.reduce((sum, a) => sum + a.score, 0) / allAttempts.length;
      
      await collections.quizProgress.updateOne(
        { userId: userId, quizId: quiz.id },
        {
          $set: {
            attempts: allAttempts.length,
            bestScore: bestScore,
            lastAttemptAt: new Date(),
            averageScore: averageScore
          }
        }
      );
    } else {
      // Create new progress record
      const newProgress: Omit<QuizProgress, '_id'> = {
        userId: userId,
        quizId: quiz.id,
        attempts: 1,
        bestScore: latestAttempt.score,
        lastAttemptAt: new Date(),
        averageScore: latestAttempt.score
      };
      
      await collections.quizProgress.insertOne(newProgress);
    }
    
    // Track quiz completion in user activity
    try {
      await trackQuizCompletion(userId, quiz.id);
      console.log(`Successfully tracked quiz completion for user ${userId}, quiz ${quiz.id}`);
    } catch (trackError) {
      console.error('Error tracking quiz completion:', trackError);
      // Continue anyway, don't block saving progress
    }
    
    return NextResponse.json({ 
      success: true,
      message: "Quiz progress saved successfully to MongoDB" 
    });
    
  } catch (error) {
    console.error('Error saving quiz progress:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Failed to save quiz progress' 
    }, { status: 500 });
  }
}
