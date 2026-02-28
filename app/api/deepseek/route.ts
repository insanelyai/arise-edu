import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || process.env.DEEPSEEK_API_KEY;

interface RequestBody {
    systemPrompt: string;
    userPrompt: string;
    history: { role: string; content: string }[];
    language: 'en' | 'hi';
}

export async function POST(req: Request) {
    try {
        const { systemPrompt, userPrompt, history, language } = await req.json() as RequestBody;

        const messages = [
            {
                role: "system",
                content: systemPrompt
            },
            ...history.map((msg: { role: string; content: string }) => ({
                role: msg.role,
                content: msg.content
            })),
            {
                role: "user",
                content: language === 'hi'
                    ? `कृपया इस प्रश्न का उत्तर हिंदी में दें: ${userPrompt}`
                    : userPrompt
            }
        ];

        if (!OPENAI_API_KEY) {
            throw new Error('Missing OPENAI_API_KEY');
        }

        const openai = new OpenAI({ apiKey: OPENAI_API_KEY });
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: messages as OpenAI.ChatCompletionMessageParam[],
            temperature: 0.7,
            max_tokens: 1000,
            top_p: 0.95,
            frequency_penalty: 0,
            presence_penalty: 0
        });

        const answer = completion.choices[0].message.content || '';

        return NextResponse.json({ answer });
    } catch (error) {
        console.error('OpenAI API error:', error);
        const errorLanguage = (await req.json() as RequestBody).language;
        return NextResponse.json(
            {
                error: errorLanguage === 'hi'
                    ? 'क्षमा करें, एक त्रुटि हुई। कृपया बाद में पुनः प्रयास करें।'
                    : 'Sorry, an error occurred. Please try again later.'
            },
            { status: 500 }
        );
    }
} 