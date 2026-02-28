import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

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
        { error: "Invalid diagram ID" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("sharecerti");
    const diagramsCollection = db.collection("teacher_diagrams");

    const diagram = await diagramsCollection.findOne({
      _id: new ObjectId(id),
      userId: session.user.email,
    });

    if (!diagram) {
      return NextResponse.json(
        { error: "Diagram not found" },
        { status: 404 }
      );
    }

    const imageBuffer = Buffer.from(diagram.imageData, "base64");

    const resHeaders = new Headers();
    resHeaders.set("Content-Type", "image/png");
    resHeaders.set("Content-Length", imageBuffer.length.toString());
    resHeaders.set("Cache-Control", "public, max-age=31536000, immutable");
    resHeaders.set("Access-Control-Allow-Origin", "*");
    resHeaders.set("Access-Control-Allow-Methods", "GET, OPTIONS");
    resHeaders.set("Access-Control-Allow-Headers", "Content-Type");

    return new NextResponse(imageBuffer, { status: 200, headers: resHeaders });
  } catch (error) {
    console.error("Error fetching diagram:", error);
    return NextResponse.json(
      { error: "Failed to fetch diagram" },
      { status: 500 }
    );
  }
}

