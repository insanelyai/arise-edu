import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    if (session.role !== "teacher") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const userEmail = session.user.email;
    const client = await clientPromise;
    const db = client.db("sharecerti");

    // Get diagrams count
    const diagramsCollection = db.collection("teacher_diagrams");
    const diagramsCount = await diagramsCollection.countDocuments({
      userId: userEmail,
    });

    // Get recent diagrams
    const recentDiagrams = await diagramsCollection
      .find({ userId: userEmail })
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray();

    // Get meetings/transcripts count
    const meetingsCollection = db.collection("gmeet_meetings");
    const meetingsCount = await meetingsCollection.countDocuments({
      userEmail: userEmail,
    });

    // Get recent meetings
    const recentMeetings = await meetingsCollection
      .find({ userEmail: userEmail })
      .sort({ processedAt: -1 })
      .limit(5)
      .toArray();

    // Calculate statistics
    const totalContent = diagramsCount + meetingsCount;

    // Format recent activities
    const recentActivities = [
      ...recentDiagrams.map((diagram) => ({
        id: diagram._id.toString(),
        type: "diagram",
        title: diagram.prompt || "Diagram",
        description: "You generated a new diagram",
        timestamp: diagram.createdAt,
        icon: "Image",
      })),
      ...recentMeetings.map((meeting) => ({
        id: meeting._id.toString(),
        type: "meeting",
        title: meeting.meetingTitle || "Google Meet",
        description: "Meeting transcript processed",
        timestamp: meeting.processedAt || meeting.createdAt,
        icon: "Video",
      })),
    ]
      .sort((a, b) => {
        const dateA = new Date(a.timestamp).getTime();
        const dateB = new Date(b.timestamp).getTime();
        return dateB - dateA;
      })
      .slice(0, 5);

    // Format time ago
    const formatTimeAgo = (date: Date) => {
      const now = new Date();
      const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

      if (diffInSeconds < 60) return "Just now";
      if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
      if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
      if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
      return date.toLocaleDateString();
    };

    const formattedActivities = recentActivities.map((activity) => ({
      ...activity,
      timeAgo: formatTimeAgo(new Date(activity.timestamp)),
    }));

    return NextResponse.json({
      stats: {
        totalDiagrams: diagramsCount,
        totalMeetings: meetingsCount,
        totalContent: totalContent,
      },
      recentActivities: formattedActivities,
    });
  } catch (error) {
    console.error("Error fetching teacher stats:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch teacher statistics",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

