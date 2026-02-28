import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import PDFParser from 'pdf2json';
import { getToken } from 'next-auth/jwt';
import { getCollections } from '@/lib/mongodb-collections';
import type { Quiz as QuizModel } from '@/models/Quiz';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

interface PDFData {
    Pages: {
        Texts: {
            R: { T: string }[];
        }[];
    }[];
}

interface QuizQuestion {
    id: number;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
}

interface Quiz {
    id: string;
    title: string;
    description: string;
    questions: QuizQuestion[];
    createdAt: string;
    thumbnail?: string;
    sourceType?: string;
    sourceFileName?: string;
    difficulty?: string;
}

async function extractTextFromPDF(pdfBuffer: Buffer): Promise<string> {
    return new Promise((resolve, reject) => {
        const pdfParser = new PDFParser();

        pdfParser.on("pdfParser_dataReady", (pdfData: PDFData) => {
            const text = pdfData.Pages
                .map(page => page.Texts.map(text => decodeURIComponent(text.R[0].T)).join(' '))
                .join('\n');
            resolve(text);
        });

        pdfParser.on("pdfParser_dataError", reject);

        pdfParser.parseBuffer(pdfBuffer);
    });
}

async function generateQuizQuestions(text: string, isKidsMode: boolean, numQuestions: number) {
    if (!OPENROUTER_API_KEY) {
        throw new Error('OPENROUTER_API_KEY is not configured');
    }

    const prompt = `Generate a quiz with ${numQuestions} multiple-choice questions based on the following text. 
Format the response as a JSON object with an array of questions. Each question should have:
- A clear, ${isKidsMode ? 'simple and fun' : 'challenging and thought-provoking'} question
- Four possible answers as an array of strings
- The correct answer index (0-3)
- An explanation of why the correct answer is right (30-40 words)
- Make sure questions test understanding, not just memorization
- Include a mix of difficulty levels
- For kids mode, use simpler language and more engaging questions

Example format:
{
  "questions": [
    {
      "id": 1,
      "question": "What is...?",
      "options": ["option1", "option2", "option3", "option4"],
      "correctAnswer": 2,
      "explanation": "Option3 is correct because it accurately describes the concept of... This relates to the principle of... which is a fundamental aspect of this topic."
    }
  ]
}

Text to generate questions from:
${text}`;

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
            'X-Title': 'AI Quiz Generator'
        },
        body: JSON.stringify({
            model: "mistralai/mixtral-8x7b-instruct",
            messages: [{
                role: "user",
                content: prompt
            }],
            temperature: 0.7,
            max_tokens: 3000
        })
    });

    if (!response.ok) {
        throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    try {
        const parsedContent = JSON.parse(content);
        return parsedContent.questions;
    } catch (error) {
        throw new Error('Failed to parse quiz questions from API response');
    }
}

export async function POST(req: NextRequest) {
    try {
        // Get the authenticated user
        const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
        
        if (!token?.userId) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        }
        
        const formData = await req.formData();
        const content = formData.get('content') as string;
        const title = formData.get('title') as string;
        const isKidsMode = formData.get('isKidsMode') === 'true';
        const numQuestions = parseInt(formData.get('numQuestions') as string) || 5;
        const contentSource = formData.get('contentSource') as string;

        if (!title) {
            return NextResponse.json({ error: 'Title is required' }, { status: 400 });
        }

        if (!content) {
            return NextResponse.json({ error: 'Content is required' }, { status: 400 });
        }

        // Use the provided content directly (could be from PDF or manual text input)
        const text = content;

        // Generate quiz questions
        const questions = await generateQuizQuestions(text, isKidsMode, numQuestions);

        // Create quiz object for MongoDB
        const quizId = `quiz-${Date.now()}`;
        const quiz: Omit<QuizModel, '_id'> = {
            id: quizId,
            title: title,
            description: contentSource === 'pdf' 
                ? 'Generated from uploaded PDF document'
                : 'Generated from text input',
            questions,
            createdBy: token.userId,
            createdAt: new Date(),
            updatedAt: new Date(),
            thumbnail: `https://picsum.photos/seed/${Date.now()}/400/300`,
            isPublic: false // User quizzes are private by default
        };

        // Save quiz to MongoDB
        const collections = await getCollections();
        const result = await collections.quizzes.insertOne(quiz);

        // Return quiz in the expected format for frontend compatibility
        const responseQuiz = {
            id: quiz.id,
            title: quiz.title,
            description: quiz.description,
            questions: quiz.questions,
            createdAt: quiz.createdAt.toISOString(),
            thumbnail: quiz.thumbnail
        };

        return NextResponse.json({
            success: true,
            quiz: responseQuiz
        });

    } catch (error) {
        console.error('Error generating quiz:', error);
        return NextResponse.json({
            error: error instanceof Error ? error.message : 'Failed to generate quiz'
        }, { status: 500 });
    }
} 