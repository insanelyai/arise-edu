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

    const client = await clientPromise;
    const db = client.db("sharecerti");
    const videosCollection = db.collection("visualizer_videos");

    const videos = await videosCollection
      .find({ userId: session.user.email })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    const videosList = videos.map((video) => ({
      _id: video._id.toString(),
      prompt: video.prompt,
      duration: video.duration || 8,
      createdAt: video.createdAt,
      videoUrl: `/api/visualizer/video/${video._id.toString()}`,
    }));

    return NextResponse.json({
      videos: videosList,
      total: videosList.length,
    });
  } catch (error) {
    console.error("Error fetching videos:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch videos",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

