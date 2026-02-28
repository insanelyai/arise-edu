import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { text, targetLanguage } = await req.json();

        if (!text) {
            return NextResponse.json(
                { error: 'Text is required' },
                { status: 400 }
            );
        }

        try {
            // Use free Google Translate API
            const response = await fetch(
                `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLanguage}&dt=t&q=${encodeURIComponent(text)}`
            );

            const data = await response.json();

            // Extract translated text from response
            const translatedText = data[0].map((item: any[]) => item[0]).join('');

            return NextResponse.json({ translatedText });
        } catch (error) {
            console.error('Translation error:', error);
            // If translation fails, return a basic Hindi message
            return NextResponse.json({
                translatedText: 'माफ़ कीजिये, अनुवाद उपलब्ध नहीं है।'
            });
        }
    } catch (error) {
        console.error('API error:', error);
        return NextResponse.json(
            { error: 'Translation failed' },
            { status: 500 }
        );
    }
} 