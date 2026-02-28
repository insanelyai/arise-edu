import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  createdAt: string;
  progress: any;
  [key: string]: any;
}

async function generateExplanation(question: QuizQuestion): Promise<string> {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY is not configured');
  }

  const prompt = `
Provide a detailed explanation (30-40 words) for why this answer is correct:

Question: ${question.question}
Options:
${question.options.map((option, index) => `${String.fromCharCode(65 + index)}. ${option}`).join('\n')}
Correct Answer: ${String.fromCharCode(65 + question.correctAnswer)}

Your explanation should be educational, clear, and help the student understand the concept. Focus on explaining WHY this is the correct answer, using relevant facts, principles, or theories.
`;

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
      'X-Title': 'Quiz Explanation Generator'
    },
    body: JSON.stringify({
      model: "anthropic/claude-3-haiku",
      messages: [{
        role: "user",
        content: prompt
      }],
      temperature: 0.7,
      max_tokens: 300
    })
  });

  if (!response.ok) {
    throw new Error(`OpenRouter API error: ${response.status}`);
  }

  const data = await response.json();
  const explanation = data.choices[0].message.content.trim();
  return explanation;
}

export async function GET(req: NextRequest) {
  try {
    // Get the quiz ID from the URL
    const quizId = req.nextUrl.searchParams.get('id');
    
    if (!quizId) {
      return NextResponse.json({
        success: false,
        error: "Quiz ID is required"
      }, { status: 400 });
    }
    
    // Get the quiz file path
    const quizzesDir = path.join(process.cwd(), 'public', 'quizzes');
    const filePath = path.join(quizzesDir, `${quizId}.json`);
    
    // Check if the file exists
    try {
      await fs.access(filePath);
    } catch (error) {
      return NextResponse.json({
        success: false,
        error: "Quiz not found"
      }, { status: 404 });
    }
    
    // Read the quiz file
    const fileContent = await fs.readFile(filePath, 'utf-8');
    const quiz: Quiz = JSON.parse(fileContent);
    
    // Process each question
    for (const question of quiz.questions) {
      // Generate explanation for each question
      question.explanation = await generateExplanation(question);
    }
    
    // Save the updated quiz
    await fs.writeFile(filePath, JSON.stringify(quiz, null, 2));
    
    return NextResponse.json({
      success: true,
      message: `Quiz ${quizId} updated with explanations`,
      quiz
    });
  } catch (error) {
    console.error('Error updating quiz explanation:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
} 