import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      console.log("No authenticated user found, skipping webhook processing");
      return NextResponse.json({
        error: "No authenticated user found",
        message: "Please log in to process meeting transcripts"
      }, { status: 401 });
    }

    const body = await request.json();
    
    console.log("Received Google Meet transcript webhook for user:", session.user.email, {
      meetingTitle: body.meetingTitle,
      webhookBodyType: body.webhookBodyType,
      transcriptLength: body.transcript?.length || 0,
      chatMessagesLength: body.chatMessages?.length || 0
    });

    const userEmail = session.user.email;

    const client = await clientPromise;
    const db = client.db("sharecerti");

    let transcriptText = '';
    let chatText = '';

    if (body.webhookBodyType === 'simple') {
      transcriptText = body.transcript || '';
      chatText = body.chatMessages || '';
    } else if (body.webhookBodyType === 'advanced') {
      if (body.transcript && Array.isArray(body.transcript)) {
        transcriptText = body.transcript.map((block: any) => 
          `${block.personName}: ${block.transcriptText}`
        ).join('\n');
      }
      
      if (body.chatMessages && Array.isArray(body.chatMessages)) {
        chatText = body.chatMessages.map((msg: any) => 
          `${msg.personName}: ${msg.chatMessageText}`
        ).join('\n');
      }
    }

    const fullContent = `${transcriptText}\n\nChat Messages:\n${chatText}`.trim();

    if (!fullContent) {
      return NextResponse.json({
        error: "No transcript or chat content found"
      }, { status: 400 });
    }

    console.log(`Processing meeting: "${body.meetingTitle}" with ${fullContent.length} characters`);

    const meetingsCollection = db.collection("gmeet_meetings");

    const meetingRecord = {
      meetingTitle: body.meetingTitle || 'Google Meet',
      meetingStartTimestamp: body.meetingStartTimestamp,
      meetingEndTimestamp: body.meetingEndTimestamp,
      transcriptText: transcriptText,
      chatMessages: chatText,
      fullContent: fullContent,
      transcriptLength: transcriptText.length,
      chatMessagesLength: chatText.length,
      webhookBodyType: body.webhookBodyType,
      userEmail: userEmail,
      processedAt: new Date(),
      createdAt: new Date()
    };

    await meetingsCollection.insertOne(meetingRecord);

    return NextResponse.json({
      success: true,
      meetingTitle: body.meetingTitle,
      message: `Successfully stored meeting transcript`
    });

  } catch (error) {
    console.error("Google Meet webhook error:", error);
    let errorMessage = "Failed to process Google Meet transcript";
    let errorDetails = "";
    if (error instanceof Error) {
      errorMessage = error.message;
      errorDetails = error.stack || "";
    }
    return NextResponse.json(
      {
        error: errorMessage,
        details: errorDetails,
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}

