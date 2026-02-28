import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import PDFParser from 'pdf2json';
import fetch from 'node-fetch';
import { getToken } from 'next-auth/jwt';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;

type VoiceId = 'host1' | 'host2';

const VOICES: Record<VoiceId, { id: string, settings: { stability: number, similarity_boost: number } }> = {
    host1: {
        id: "EXAVITQu4vr4xnSDxMaL", // Sarah - clear and enthusiastic female voice
        settings: {
            stability: 0.75,  // Higher stability for clearer speech
            similarity_boost: 0.75  // Balanced for natural tone
        }
    },
    host2: {
        id: "pNInz6obpgDQGcFmaJgB", // Adam - warm and friendly male voice
        settings: {
            stability: 0.70,  // Good balance of stability and variation
            similarity_boost: 0.70  // Natural tone while maintaining clarity
        }
    }
};

interface PDFData {
    Pages: {
        Texts: {
            R: { T: string }[];
        }[];
    }[];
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

async function getSummary(text: string) {
    if (!OPENROUTER_API_KEY) {
        throw new Error('OPENROUTER_API_KEY is not configured');
    }

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
            'X-Title': 'AI Podcast Creator'
        },
        body: JSON.stringify({
            model: "mistralai/mixtral-8x7b-instruct",
            route: "fallback",
            messages: [{
                role: "user",
                content: `Create an engaging, natural conversation between Sarah and Adam about this topic. Sarah is a curious and enthusiastic host who asks insightful questions, while Adam is a friendly expert who explains things in a warm, relatable way with a touch of humor. Make it feel like a casual chat between friends sharing interesting discoveries.

Format the conversation like this:
Sarah: [Enthusiastic, curious question with a personal touch]
Adam: [Warm, engaging explanation with relatable examples and occasional humor]
Sarah: [Genuine follow-up showing excitement about learning]
Adam: [Friendly response that breaks down complex ideas into fun, memorable concepts]

Key guidelines:
1. Use natural, conversational language with personality
2. Include casual reactions like "Oh, that's fascinating!" or "You know what's really cool about that?"
3. Add personal touches like "This reminds me of..." or "I love how this connects to..."
4. Keep the tone warm and engaging, like friends chatting over coffee
5. Use analogies from everyday life to explain complex topics
6. Include gentle humor and friendly banter
7. Let both personalities shine through - Sarah's curiosity and Adam's friendly expertise
8. Add natural speech patterns like "You see," "Actually," or "Isn't that amazing?"

Here's the text to convert into a natural conversation: ${text}`
            }],
            temperature: 0.78,
            max_tokens: 1000
        })
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('OpenRouter API Error:', {
            status: response.status,
            statusText: response.statusText,
            data: errorData
        });
        throw new Error(`OpenRouter API error: ${response.status} ${response.statusText} ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    if (!data.choices?.[0]?.message?.content) {
        throw new Error('Invalid response format from OpenRouter API');
    }
    return data.choices[0].message.content;
}

async function textToSpeech(text: string, voiceId: VoiceId): Promise<Buffer> {
    if (!ELEVENLABS_API_KEY) {
        throw new Error('ELEVENLABS_API_KEY is not configured');
    }

    const voice = VOICES[voiceId];
    
    const elevenlabs = new ElevenLabsClient({
        apiKey: ELEVENLABS_API_KEY,
    });

    const audio = await elevenlabs.textToSpeech.convert(
        voice.id,
        {
            text: text,
            modelId: 'eleven_multilingual_v2',
            outputFormat: 'mp3_44100_128',
            voiceSettings: voice.settings
        }
    );

    const chunks: Uint8Array[] = [];
    for await (const chunk of audio) {
        chunks.push(chunk);
    }

    const audioBuffer = Buffer.concat(chunks);
    return audioBuffer;
}

async function processScript(script: string): Promise<Buffer> {
    const lines = script.split('\n').filter(line => line.trim());
    let currentSpeaker: VoiceId = 'host1';
    let audioBuffers: Buffer[] = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line) {
            // Extract the text after the speaker name, handling both "Sarah" and "Adam" formats
            const text = line.replace(/^(Sarah|Adam|Rachel|Josh|Host \d):\s*/, '').trim();
            if (text) {
                try {
                    const audioBuffer = await textToSpeech(text, currentSpeaker);
                    audioBuffers.push(audioBuffer);
                    // Switch speakers for next line
                    currentSpeaker = currentSpeaker === 'host1' ? 'host2' : 'host1';
                } catch (error) {
                    console.error(`Error processing line ${i + 1}:`, error);
                    throw error;
                }
            }
        }
    }

    return Buffer.concat(audioBuffers);
}

async function uploadPodcastToCloudinary(
    audioBuffer: Buffer,
    fileName: string,
    metadata: {
        title: string;
        script: string;
        voiceStyle: string;
        backgroundMusic: string;
        podcastLength: string;
        format: string;
        userId: string;
    }
): Promise<{ publicId: string; url: string }> {
    try {
        const cloudinary = require('cloudinary').v2;
        
        // Configure Cloudinary
        cloudinary.config({
            cloud_name: CLOUDINARY_CLOUD_NAME,
            api_key: CLOUDINARY_API_KEY,
            api_secret: CLOUDINARY_API_SECRET
        });

        // Convert buffer to base64 for Cloudinary upload
        const base64Audio = audioBuffer.toString('base64');
        const dataUri = `data:audio/mpeg;base64,${base64Audio}`;

        // Upload to Cloudinary
        const result = await cloudinary.uploader.upload(dataUri, {
            resource_type: 'video', // Cloudinary treats audio as video
            public_id: `podcasts/${Date.now()}-${metadata.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}`,
            folder: 'podcasts',
            tags: ['podcast', 'ai-generated', metadata.voiceStyle, metadata.format],
            context: {
                title: metadata.title,
                description: `AI-generated podcast: ${metadata.title}. Voice: ${metadata.voiceStyle}, Length: ${metadata.podcastLength}, Format: ${metadata.format}`,
                userId: metadata.userId
            }
        });

        return {
            publicId: result.public_id,
            url: result.secure_url
        };

    } catch (error) {
        console.error('Cloudinary upload failed:', error);
        throw error;
    }
}

async function savePodcastMetadataToDatabase(
    title: string,
    script: string,
    publicId: string,
    assetUrl: string,
    metadata: {
        voiceStyle: string;
        backgroundMusic: string;
        podcastLength: string;
        format: string;
        userId: string;
    }
): Promise<void> {
    // Save metadata to local database or file system for easy retrieval
    const podcastData = {
        id: publicId,
        title,
        script,
        publicId,
        assetUrl,
        voiceStyle: metadata.voiceStyle,
        backgroundMusic: metadata.backgroundMusic,
        podcastLength: metadata.podcastLength,
        format: metadata.format,
        userId: metadata.userId,
        createdAt: new Date().toISOString(),
        fileName: `${Date.now()}-${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.mp3`
    };

    // Save to a JSON file for now (you can replace this with database storage)
    const fs = await import('fs/promises');
    const path = await import('path');
    
    const metadataDir = path.join(process.cwd(), 'data', 'podcast-metadata');
    await fs.mkdir(metadataDir, { recursive: true });
    
    // Use a safe filename by replacing path separators and special characters
    const safeFileName = publicId.replace(/[\/\\]/g, '_').replace(/[^a-zA-Z0-9_-]/g, '_');
    const metadataFile = path.join(metadataDir, `${safeFileName}.json`);
    await fs.writeFile(metadataFile, JSON.stringify(podcastData, null, 2));
}

export async function POST(req: NextRequest) {
    try {
        // Get authenticated user
        const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
        if (!token?.userId) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        }

        const formData = await req.formData();
        const file = formData.get('file') as File | null;
        const notesText = formData.get('notesText') as string;
        const title = formData.get('title') as string;
        const voiceStyle = formData.get('voiceStyle') as string;
        const backgroundMusic = formData.get('backgroundMusic') as string;
        const podcastLength = formData.get('podcastLength') as string;
        const format = formData.get('format') as string;

        // Validate required fields
        if (!title?.trim()) {
            return NextResponse.json({ error: 'Title is required' }, { status: 400 });
        }

        if (!file && !notesText?.trim()) {
            return NextResponse.json({ error: 'Either a file or notes text is required' }, { status: 400 });
        }

        if (!voiceStyle || !backgroundMusic || !podcastLength || !format) {
            return NextResponse.json({ error: 'All podcast settings are required' }, { status: 400 });
        }

        // Get text content from either file or notes
        let text: string;
        if (file) {
            const buffer = Buffer.from(await file.arrayBuffer());
            text = await extractTextFromPDF(buffer);
        } else {
            text = notesText;
        }

        // Ensure we have text content
        if (!text?.trim()) {
            return NextResponse.json({ error: 'No content found to generate podcast' }, { status: 400 });
        }

        const script = await getSummary(text);
        const audioBuffer = await processScript(script);

        // Create podcasts directory if it doesn't exist
        const podcastsDir = path.join(process.cwd(), 'public', 'podcasts');
        await fs.mkdir(podcastsDir, { recursive: true });

        // Save the audio file with a unique name
        const fileName = `${Date.now()}-${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.mp3`;
        const filePath = path.join(podcastsDir, fileName);
        await fs.writeFile(filePath, audioBuffer);

        // Upload to Cloudinary cloud storage
        let cloudinaryPublicId: string | null = null;
        let cloudinaryUrl: string | null = null;
        
        try {
            // Upload podcast to Cloudinary
            const { publicId, url } = await uploadPodcastToCloudinary(
                audioBuffer,
                fileName,
                {
                    title,
                    script,
                    voiceStyle,
                    backgroundMusic,
                    podcastLength,
                    format,
                    userId: token.userId
                }
            );

            cloudinaryPublicId = publicId;
            cloudinaryUrl = url;

            // Save metadata locally for easy retrieval
            await savePodcastMetadataToDatabase(
                title,
                script,
                publicId,
                url,
                {
                    voiceStyle,
                    backgroundMusic,
                    podcastLength,
                    format,
                    userId: token.userId
                }
            );
            
            console.log('Successfully uploaded podcast to Cloudinary:', {
                publicId: cloudinaryPublicId,
                url: cloudinaryUrl
            });
        } catch (cloudinaryError) {
            console.error('Failed to upload to Cloudinary, but local file saved:', cloudinaryError);
            // Continue with local file - don't fail the entire request
        }

        return NextResponse.json({
            success: true,
            fileName,
            url: `/podcasts/${fileName}`,
            script,
            cloudinary: {
                publicId: cloudinaryPublicId,
                url: cloudinaryUrl,
                uploaded: !!cloudinaryPublicId
            }
        });

    } catch (error) {
        console.error('Error generating podcast:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to generate podcast';
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
} 