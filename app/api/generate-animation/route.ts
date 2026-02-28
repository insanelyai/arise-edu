import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { validateEducationalPrompt } from "@/lib/validateEducationalPrompt";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { prompt } = await request.json();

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

    const enhancedPrompt = `Educational visualization: ${prompt}. Create a clear, engaging 8-second silent video that explains this concept with visual demonstrations and animations. Focus on making complex ideas easy to understand through visual storytelling. No audio narration needed.`;

    const ai = new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
    });

    let operation = await ai.models.generateVideos({
      model: "veo-3.1-generate-preview",
      prompt: enhancedPrompt,
    });

    while (!operation.done) {
      await new Promise((resolve) => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({
        operation: operation,
      });
    }

    if (!operation.response?.generatedVideos?.[0]?.video) {
      return NextResponse.json(
        { error: "Video not found in response" },
        { status: 500 }
      );
    }

    const videoFile = operation.response.generatedVideos[0].video;

    let videoBuffer: ArrayBuffer;
    if (videoFile.uri) {
      const videoResponse = await fetch(videoFile.uri, {
        headers: {
          "x-goog-api-key": GEMINI_API_KEY,
        },
      });

      if (!videoResponse.ok) {
        return NextResponse.json(
          { error: "Failed to download video" },
          { status: 500 }
        );
      }

      videoBuffer = await videoResponse.arrayBuffer();
    } else {
      const fs = await import("fs/promises");
      const path = await import("path");
      const os = await import("os");

      const tempDir = os.tmpdir();
      const tempFilePath = path.join(tempDir, `video-${Date.now()}.mp4`);

      await ai.files.download({
        file: videoFile,
        downloadPath: tempFilePath,
      });

      const buffer = await fs.readFile(tempFilePath);
      await fs.unlink(tempFilePath);
      videoBuffer = new Uint8Array(buffer).buffer;
    }

    const base64Video = Buffer.from(videoBuffer).toString("base64");

    const client = await clientPromise;
    const db = client.db("sharecerti");
    const videosCollection = db.collection("visualizer_videos");

    const videoRecord = {
      userId: session.user.email,
      prompt: prompt,
      videoData: base64Video,
      duration: 8,
      createdAt: new Date(),
    };

    const result = await videosCollection.insertOne(videoRecord);
    const videoId = result.insertedId.toString();

    return NextResponse.json({
      videoId: videoId,
      videoUrl: `/api/visualizer/video/${videoId}`,
      message: "Video generated successfully",
    });
  } catch (error) {
    console.error("Error generating video:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to generate video",
      },
      { status: 500 }
    );
  }
}
