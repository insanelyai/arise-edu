import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import clientPromise from '@/lib/mongodb';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({
        error: "Not authenticated"
      }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db("sharecerti");
    const meetingsCollection = db.collection("gmeet_meetings");

    const meetings = await meetingsCollection
      .find({ userEmail: session.user.email })
      .sort({ processedAt: -1 })
      .limit(50)
      .toArray();

    const transcripts = meetings.map((meeting) => {
      const startDate = meeting.meetingStartTimestamp 
        ? new Date(meeting.meetingStartTimestamp)
        : meeting.processedAt;
      
      const endDate = meeting.meetingEndTimestamp 
        ? new Date(meeting.meetingEndTimestamp)
        : null;

      let duration = 'Unknown duration';
      if (endDate && startDate) {
        const diffMs = endDate.getTime() - startDate.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const hours = Math.floor(diffMins / 60);
        const minutes = diffMins % 60;
        
        if (hours > 0) {
          duration = `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minute${minutes !== 1 ? 's' : ''}`;
        } else {
          duration = `${minutes} minute${minutes !== 1 ? 's' : ''}`;
        }
      }

      return {
        filename: meeting.meetingTitle || 'Google Meet',
        date: startDate.toLocaleDateString(),
        duration: duration,
        path: meeting._id.toString()
      };
    });
    
    return NextResponse.json({ transcripts });
  } catch (error) {
    console.error('Error reading transcripts:', error);
    return NextResponse.json(
      { error: 'Failed to load transcripts' },
      { status: 500 }
    );
  }
} 