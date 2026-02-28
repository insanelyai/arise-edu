import { NextResponse } from 'next/server';

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;

interface RequestBody {
    text: string;
    language: 'en' | 'hi';
    voiceId?: string;
    stability?: number;
    similarityBoost?: number;
    style?: number;
    speakerBoost?: boolean;
    modelId?: string;
}

export async function POST(req: Request) {
    try {
        const {
            text,
            language,
            voiceId,
            stability = 0.71,
            similarityBoost = 0.85,
            style = 0.65,
            speakerBoost = true,
            modelId = "eleven_multilingual_v2"
        } = await req.json() as RequestBody;

        // Use provided voiceId or fallback to defaults
        const defaultVoiceId = language === 'hi' ? '21m00Tcm4TlvDq8ikWAM' : 'XB0fDUnXU5powFXDhCwa';
        const finalVoiceId = voiceId || defaultVoiceId;

        if (!ELEVENLABS_API_KEY) {
            throw new Error('ElevenLabs API key is not configured');
        }

        console.log('Making request to ElevenLabs with:', {
            voiceId: finalVoiceId,
            language,
            modelId,
            stability,
            similarityBoost,
            style,
            speakerBoost
        });

        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${finalVoiceId}`, {
            method: 'POST',
            headers: {
                'Accept': 'audio/mpeg',
                'Content-Type': 'application/json',
                'xi-api-key': ELEVENLABS_API_KEY
            },
            body: JSON.stringify({
                text,
                model_id: modelId,
                voice_settings: {
                    stability,
                    similarity_boost: similarityBoost,
                    style,
                    use_speaker_boost: speakerBoost
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('ElevenLabs API error:', errorData);
            throw new Error(`Failed to generate speech: ${response.status} ${response.statusText}`);
        }

        const audioData = await response.arrayBuffer();

        return new NextResponse(audioData, {
            headers: {
                'Content-Type': 'audio/mpeg',
                'Cache-Control': 'public, max-age=31536000'
            }
        });
    } catch (error) {
        console.error('Text-to-speech error:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to generate speech' },
            { status: 500 }
        );
    }
} 