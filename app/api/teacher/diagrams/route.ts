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

    const client = await clientPromise;
    const db = client.db("sharecerti");
    const diagramsCollection = db.collection("teacher_diagrams");

    const diagrams = await diagramsCollection
      .find({ userId: session.user.email })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    const diagramsList = diagrams.map((diagram) => ({
      _id: diagram._id.toString(),
      prompt: diagram.prompt,
      enhancedPrompt: diagram.enhancedPrompt,
      createdAt: diagram.createdAt,
      imageUrl: `/api/teacher/diagrams/${diagram._id.toString()}`,
    }));

    return NextResponse.json({
      diagrams: diagramsList,
      total: diagramsList.length,
    });
  } catch (error) {
    console.error("Error fetching diagrams:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch diagrams",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

