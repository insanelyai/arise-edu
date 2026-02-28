import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({
        error: "Not authenticated"
      }, { status: 401 });
    }

    const id = await Promise.resolve(params.id);
    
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
      return NextResponse.json({
        error: "Meeting not found"
      }, { status: 404 });
    }

    return NextResponse.json({
      _id: meeting._id,
      meetingTitle: meeting.meetingTitle,
      meetingStartTimestamp: meeting.meetingStartTimestamp,
      meetingEndTimestamp: meeting.meetingEndTimestamp,
      transcriptText: meeting.transcriptText,
      chatMessages: meeting.chatMessages,
      fullContent: meeting.fullContent,
      transcriptLength: meeting.transcriptLength,
      chatMessagesLength: meeting.chatMessagesLength,
      processedAt: meeting.processedAt
    });
  } catch (error) {
    console.error("Get meeting error:", error);
    return NextResponse.json(
      {
        error: "Failed to get meeting",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

