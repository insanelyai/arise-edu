import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const id = await Promise.resolve(params.id);
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid video ID" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("sharecerti");
    const videosCollection = db.collection("visualizer_videos");

    const video = await videosCollection.findOne({
      _id: new ObjectId(id),
      userId: session.user.email,
    });

    if (!video) {
      return NextResponse.json(
        { error: "Video not found" },
        { status: 404 }
      );
    }

    const videoBuffer = Buffer.from(video.videoData, "base64");

    const resHeaders = new Headers();
    resHeaders.set("Content-Type", "video/mp4");
    resHeaders.set("Content-Length", videoBuffer.length.toString());
    resHeaders.set("Cache-Control", "public, max-age=31536000");

    return new NextResponse(videoBuffer, { status: 200, headers: resHeaders });
  } catch (error) {
    console.error("Error fetching video:", error);
    return NextResponse.json(
      { error: "Failed to fetch video" },
      { status: 500 }
    );
  }
}
