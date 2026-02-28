import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.email) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db("sharecerti");
    const roadmapsCollection = db.collection("roadmaps");

    const roadmaps = await roadmapsCollection
      .find({ userId: token.email })
      .sort({ createdAt: -1 })
      .toArray();

    const formattedRoadmaps = roadmaps.map((roadmap) => ({
      id: roadmap._id.toString(),
      title: roadmap.roadmap.title,
      overview: roadmap.roadmap.overview,
      topic: roadmap.topic,
      experience: roadmap.experience,
      stages: roadmap.roadmap.stages,
      additionalTips: roadmap.roadmap.additionalTips || [],
      createdAt: roadmap.createdAt,
      updatedAt: roadmap.updatedAt,
    }));

    return NextResponse.json({ roadmaps: formattedRoadmaps });
  } catch (error) {
    console.error("Error fetching roadmaps:", error);
    return NextResponse.json(
      { error: "Failed to fetch roadmaps" },
      { status: 500 }
    );
  }
}

