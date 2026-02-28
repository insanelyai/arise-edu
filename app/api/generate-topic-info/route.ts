import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function POST(req: Request) {
    try {
        const { prompt } = await req.json();

        if (!prompt) {
            return NextResponse.json(
                { error: 'Prompt is required' },
                { status: 400 }
            );
        }

        if (!GEMINI_API_KEY) {
            return NextResponse.json(
                { error: 'GEMINI_API_KEY is not configured' },
                { status: 500 }
            );
        }

        const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

        const systemPrompt = `You are an expert educational content generator. Generate comprehensive information about the following topic: "${prompt}". 
Provide the information in a structured format that includes:
1. Main topic overview with prerequisites
2. Key concepts with their importance
3. Video segments with timestamps and learning points
4. Practical applications
5. Common misconceptions
6. Further resources

Format the response as a JSON object with the following structure:
{
    "duration": "estimated duration",
    "mainTopic": {
        "title": "topic title",
        "description": "detailed description",
        "prerequisites": ["prerequisite 1", "prerequisite 2", ...]
    },
    "concepts": [
        {
            "name": "concept name",
            "keyPoints": ["point 1", "point 2", ...],
            "importance": "importance description"
        }
    ],
    "segments": [
        {
            "title": "segment title",
            "timestamp": "time range",
            "learningPoints": ["point 1", "point 2", ...],
            "equations": ["equation 1", "equation 2", ...],
            "studyTips": "study tip"
        }
    ],
    "practicalApplications": [
        {
            "field": "application field",
            "examples": ["example 1", "example 2", ...]
        }
    ],
    "commonMisconceptions": [
        {
            "concept": "concept name",
            "misconception": "common misconception",
            "correction": "correct understanding"
        }
    ],
    "furtherResources": [
        {
            "type": "resource type (book/video/article)",
            "links": ["resource link 1", "resource link 2", ...]
        }
    ]
}

Return ONLY valid JSON, no markdown formatting or code blocks.`;

        const result = await model.generateContent(systemPrompt);
        const response = await result.response;
        const text = response.text();

        let jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            jsonMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
            if (jsonMatch) {
                jsonMatch[0] = jsonMatch[1];
            }
        }

        if (!jsonMatch) {
            throw new Error("No valid JSON found in AI response");
        }

        const topicInfo = JSON.parse(jsonMatch[0]);

        return NextResponse.json(topicInfo);
    } catch (error) {
        console.error('Error generating topic information:', error);
        return NextResponse.json(
            { error: 'Failed to generate topic information', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
} 