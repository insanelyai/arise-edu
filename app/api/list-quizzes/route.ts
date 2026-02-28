import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { getCollections } from '@/lib/mongodb-collections';

export async function GET(req: NextRequest) {
    try {
        // Get the authenticated user
        const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
        
        if (!token?.userId) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        }
        
        const collections = await getCollections();
        
        // Fetch quizzes created by the current user
        const userQuizzes = await collections.quizzes.find({
            createdBy: token.userId
        }).sort({ createdAt: -1 }).toArray();
        
        // If user has no quizzes, also fetch public quizzes (migrated ones)
        // This ensures users can still see and take existing quizzes
        const publicQuizzes = userQuizzes.length === 0 ? 
            await collections.quizzes.find({
                isPublic: true,
                createdBy: { $ne: token.userId } // Exclude user's own quizzes
            }).sort({ createdAt: -1 }).limit(10).toArray() : 
            [];
        
        const allQuizzes = [...userQuizzes, ...publicQuizzes];
        
        // Get quiz attempts for these quizzes to build progress data
        const quizIds = allQuizzes.map(q => q.id);
        const quizAttempts = await collections.quizAttempts.find({
            quizId: { $in: quizIds }
        }).toArray();
        
        // Transform quizzes to match the expected frontend format
        const quizzes = allQuizzes.map(quiz => {
            // Get attempts for this quiz
            const attempts = quizAttempts.filter(attempt => attempt.quizId === quiz.id);
            
            // Group attempts by user
            const progressData: { [userId: string]: any[] } = {};
            attempts.forEach(attempt => {
                if (!progressData[attempt.userId]) {
                    progressData[attempt.userId] = [];
                }
                progressData[attempt.userId].push({
                    score: attempt.score,
                    date: attempt.completedAt.toISOString(),
                    answers: attempt.answers
                });
            });
            
            return {
                id: quiz.id,
                title: quiz.title,
                description: quiz.description,
                questions: quiz.questions,
                createdAt: quiz.createdAt.toISOString(),
                thumbnail: quiz.thumbnail,
                progress: progressData
            };
        });

        return NextResponse.json({ quizzes });
    } catch (error) {
        console.error('Error listing quizzes:', error);
        return NextResponse.json({ error: 'Failed to list quizzes' }, { status: 500 });
    }
}
