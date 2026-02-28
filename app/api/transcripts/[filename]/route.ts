import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// Define the structured notes JSON schema
interface StructuredNotesJSON {
  title: string;
  date: string;
  duration: string;
  summary: string;
  headers: Array<{
    title: string;
    points: string[];
  }>;
  actionItems: string[];
  participants: string[];
  decisions: string[];
  nextSteps: string[];
}

async function generateStructuredNotes(transcriptContent: string, meetingTitle: string): Promise<StructuredNotesJSON> {
  try {
    const date = new Date().toLocaleDateString();
    const meetingId = meetingTitle;
    
    const prompt = `
    Analyze this meeting transcript and create structured notes in a specific JSON format.
    
    Here's the transcript:
    ${transcriptContent}
    
    Return ONLY a valid JSON object with the following structure:
    {
      "title": "Meeting about [infer main topic]",
      "date": "${date}",
      "duration": "Extract or estimate from transcript",
      "summary": "A concise 2-3 sentence summary of the discussion",
      "headers": [
        {
          "title": "Topic 1",
          "points": ["Key point 1", "Key point 2"]
        },
        {
          "title": "Topic 2",
          "points": ["Key point 1", "Key point 2"]
        }
      ],
      "actionItems": ["Action item 1", "Action item 2"],
      "participants": ["Extract names from transcript"],
      "decisions": ["Decision 1", "Decision 2"],
      "nextSteps": ["Next step 1", "Next step 2"]
    }
    
    If certain sections can't be identified, include them with empty arrays or appropriate placeholder text. Make sure the output is a valid JSON object.
    `;
    
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
          "X-Title": "Meeting Notes Generator",
        },
        body: JSON.stringify({
          model: "mistralai/mixtral-8x7b-instruct",
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 2000,
          response_format: { type: "json_object" },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    
    let parsedContent: StructuredNotesJSON;
    try {
      // Parse the response content if it's a string
      if (typeof data.choices[0].message.content === 'string') {
        parsedContent = JSON.parse(data.choices[0].message.content);
      } else {
        // If the API returns parsed JSON directly
        parsedContent = data.choices[0].message.content;
      }
      
      // Ensure all required fields exist
      return {
        title: parsedContent.title || `Meeting: ${meetingId}`,
        date: parsedContent.date || date,
        duration: parsedContent.duration || "Unknown duration",
        summary: parsedContent.summary || "No summary available",
        headers: parsedContent.headers || [],
        actionItems: parsedContent.actionItems || [],
        participants: parsedContent.participants || [],
        decisions: parsedContent.decisions || [],
        nextSteps: parsedContent.nextSteps || []
      };
    } catch (e) {
      console.error('Error parsing JSON from AI response:', e);
      // Return fallback structure if parsing fails
      return {
        title: `Meeting: ${meetingId}`,
        date: date,
        duration: "Unknown duration",
        summary: "Unable to generate a summary from the transcript.",
        headers: [{ title: "Transcript Content", points: [transcriptContent.slice(0, 200) + "..."] }],
        actionItems: [],
        participants: [],
        decisions: [],
        nextSteps: []
      };
    }
  } catch (error) {
    console.error('Error generating structured notes with OpenRouter:', error);
    // Return fallback structure if API call fails
    return {
      title: "Meeting Transcript",
      date: "Unknown date",
      duration: "Unknown duration",
      summary: "Failed to analyze transcript with AI.",
      headers: [{ title: "Transcript Content", points: [transcriptContent.slice(0, 200) + "..."] }],
      actionItems: [],
      participants: [],
      decisions: [],
      nextSteps: []
    };
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({
        error: "Not authenticated"
      }, { status: 401 });
    }

    const id = await Promise.resolve(params.filename);
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({
        error: "Invalid meeting ID"
      }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("sharecerti");
    const meetingsCollection = db.collection("gmeet_meetings");

    const meeting = await meetingsCollection.findOne({
      _id: new ObjectId(id),
      userEmail: session.user.email
    });

    if (!meeting) {
      return NextResponse.json(
        { error: 'Transcript not found' },
        { status: 404 }
      );
    }

    const originalContent = meeting.fullContent || meeting.transcriptText || '';
    
    const notesData = await generateStructuredNotes(originalContent, meeting.meetingTitle || 'Google Meet');
    
    return NextResponse.json({ 
      structuredData: notesData,
      originalContent,
      isStructured: true
    });
  } catch (error) {
    console.error('Error reading transcript:', error);
    
    return NextResponse.json(
      { error: 'Failed to load transcript content' },
      { status: 500 }
    );
  }
} 