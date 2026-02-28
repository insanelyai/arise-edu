import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { GoogleGenAI } from "@google/genai";
import clientPromise from "@/lib/mongodb";
import { validateEducationalPrompt } from "@/lib/validateEducationalPrompt";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    if (session.role !== "teacher") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { prompt, enhancedPrompt } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    if (!GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const isValid = await validateEducationalPrompt(prompt);
    if (!isValid) {
      return NextResponse.json(
        { error: "The prompt is not related to education. Please provide a prompt related to education." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
    });

    const finalPrompt = enhancedPrompt || prompt;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview-image",
      contents: finalPrompt,
    });

    let imageData: string | null = null;

    for (const candidate of response.candidates || []) {
      if (candidate.content?.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData) {
            imageData = part.inlineData.data;
            break;
          }
        }
        if (imageData) break;
      }
    }

    if (!imageData) {
      return NextResponse.json(
        { error: "No image generated in response" },
        { status: 500 }
      );
    }

    const client = await clientPromise;
    const db = client.db("sharecerti");
    const diagramsCollection = db.collection("teacher_diagrams");

    const diagramRecord = {
      userId: session.user.email,
      prompt: prompt,
      enhancedPrompt: enhancedPrompt || prompt,
      imageData: imageData,
      createdAt: new Date(),
    };

    const result = await diagramsCollection.insertOne(diagramRecord);
    const diagramId = result.insertedId.toString();

    return NextResponse.json({
      diagramId: diagramId,
      imageUrl: `/api/teacher/diagrams/${diagramId}`,
      message: "Diagram generated successfully",
    });
  } catch (error) {
    console.error("Error generating diagram:", error);
    return NextResponse.json(
      {
        error: "Failed to generate diagram",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

