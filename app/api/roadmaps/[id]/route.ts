import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.email) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid roadmap ID" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("sharecerti");
    const roadmapsCollection = db.collection("roadmaps");

    const roadmap = await roadmapsCollection.findOne({
      _id: new ObjectId(id),
      userId: token.email,
    });

    if (!roadmap) {
      return NextResponse.json({ error: "Roadmap not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: roadmap._id.toString(),
      title: roadmap.roadmap.title,
      overview: roadmap.roadmap.overview,
      topic: roadmap.topic,
      experience: roadmap.experience,
      roadmap: roadmap.roadmap,
      createdAt: roadmap.createdAt,
      updatedAt: roadmap.updatedAt,
    });
  } catch (error) {
    console.error("Error fetching roadmap:", error);
    return NextResponse.json(
      { error: "Failed to fetch roadmap" },
      { status: 500 }
    );
  }
}

