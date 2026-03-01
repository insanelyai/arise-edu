import { getCollections } from '../lib/mongodb-collections';
import { promises as fs } from 'fs';
import path from 'path';
import type { Quiz } from '../models/Quiz';

async function migrateQuizzesToMongoDB() {
  try {
    console.log('Starting quiz migration to MongoDB...');
    
    const collections = await getCollections();
    const quizzesDir = path.join(process.cwd(), 'public', 'quizzes');
    
    // Check if quizzes directory exists
    try {
      await fs.access(quizzesDir);
    } catch {
      console.log('No quizzes directory found. Migration complete.');
      return;
    }
    
    // Read all JSON files
    const files = await fs.readdir(quizzesDir);
    const jsonFiles = files.filter(file => file.endsWith('.json'));
    
    if (jsonFiles.length === 0) {
      console.log('No quiz files found. Migration complete.');
      return;
    }
    
    console.log(`Found ${jsonFiles.length} quiz files to migrate...`);
    
    for (const file of jsonFiles) {
      try {
        const filePath = path.join(quizzesDir, file);
        const content = await fs.readFile(filePath, 'utf-8');
        const quizData = JSON.parse(content);
        
        // Check if quiz already exists in MongoDB
        const existingQuiz = await collections.quizzes.findOne({ id: quizData.id });
        
        if (existingQuiz) {
          console.log(`Quiz ${quizData.id} already exists in MongoDB, skipping...`);
          continue;
        }
        
        // Transform quiz data to match new schema
        const quiz: Omit<Quiz, '_id'> = {
          id: quizData.id,
          title: quizData.title || 'Migrated Quiz',
          description: quizData.description || 'Migrated from JSON file',
          questions: quizData.questions || [],
          createdBy: 'system', // Mark as system-created since we don't know the original creator
          createdAt: quizData.createdAt ? new Date(quizData.createdAt) : new Date(),
          updatedAt: new Date(),
          thumbnail: quizData.thumbnail,
          isPublic: true // Make migrated quizzes public so users can still access them
        };
        
        // Insert quiz into MongoDB
        await collections.quizzes.insertOne(quiz);
        
        // Migrate progress data to QuizAttempts
        if (quizData.progress) {
          for (const userId in quizData.progress) {
            const userAttempts = quizData.progress[userId];
            
            for (const attempt of userAttempts) {
              const quizAttempt = {
                quizId: quiz.id,
                userId: userId,
                score: attempt.score || 0,
                totalQuestions: quiz.questions.length,
                correctAnswers: attempt.answers ? attempt.answers.filter((a: any) => a.isCorrect).length : 0,
                answers: attempt.answers || [],
                completedAt: attempt.date ? new Date(attempt.date) : new Date()
              };
              
              await collections.quizAttempts.insertOne(quizAttempt);
            }
            
            // Create progress record
            if (userAttempts.length > 0) {
              const scores = userAttempts.map((a: any) => a.score || 0);
              const bestScore = Math.max(...scores);
              const averageScore = scores.reduce((sum: number, score: number) => sum + score, 0) / scores.length;
              
              const quizProgress = {
                userId: userId,
                quizId: quiz.id,
                attempts: userAttempts.length,
                bestScore: bestScore,
                lastAttemptAt: new Date(userAttempts[userAttempts.length - 1].date || new Date()),
                averageScore: averageScore
              };
              
              await collections.quizProgress.insertOne(quizProgress);
            }
          }
        }
        
        console.log(`Successfully migrated quiz: ${quiz.title} (${quiz.id})`);
        
      } catch (error) {
        console.error(`Error migrating file ${file}:`, error);
      }
    }
    
    console.log('Quiz migration completed successfully!');
    console.log('Note: Migrated quizzes are marked as public and created by "system"');
    console.log('Users can still access their progress data for these quizzes');
    
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

// Run migration if this file is executed directly
if (require.main === module) {
  migrateQuizzesToMongoDB()
    .then(() => {
      console.log('Migration process completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration process failed:', error);
      process.exit(1);
    });
}

export { migrateQuizzesToMongoDB };