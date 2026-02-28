import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

interface RoadmapRequest {
  topic: string;
  experience?: "beginner" | "intermediate" | "advanced";
  focus?: string;
}

export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!token?.email) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    if (!OPENROUTER_API_KEY) {
      throw new Error("OPENROUTER_API_KEY is not configured");
    }

    const {
      topic,
      experience = "beginner",
      focus,
    } = (await req.json()) as RoadmapRequest;

    if (!topic) {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }

    const prompt = `Create a structured learning roadmap for ${topic} (${experience} level)${
      focus ? ` focusing on ${focus}` : ""
    }.

Return a JSON object with this exact structure:
{
  "roadmap": {
    "title": "string (max 60 chars)",
    "overview": "string (max 150 chars)",
    "stages": [
      {
        "name": "string (max 40 chars)",
        "description": "string (max 100 chars)",
        "timeEstimate": "string (e.g., '2-4 weeks')",
        "skills": ["string (each max 30 chars)"],
        "resources": [
          {
            "name": "string (max 40 chars)",
            "type": "video|article|course|book",
            "url": "string"
          }
        ]
      }
    ],
    "additionalTips": ["string (each max 100 chars)"]
  }
}

Include 3-4 stages maximum, with 2-3 resources per stage. Focus on practical, high-quality resources and clear, achievable goals.`;

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer":
            process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
          "X-Title": "AI Roadmap Generator",
        },
        body: JSON.stringify({
          model: "mistralai/mixtral-8x7b-instruct",
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 4000,
          response_format: { type: "json_object" },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    try {
      // Log the raw content for debugging
      console.log("Raw API response content:", content);

      // Try to clean the content if it starts/ends with backticks
      const cleanedContent = content.replace(/^```json\n?|\n?```$/g, "").trim();
      console.log("Cleaned content:", cleanedContent);

      const parsedContent = JSON.parse(cleanedContent);

      // Validate the parsed content has the expected structure
      if (!parsedContent.roadmap) {
        throw new Error("Invalid response structure: missing roadmap object");
      }

      const client = await clientPromise;
      const db = client.db("sharecerti");
      const roadmapsCollection = db.collection("roadmaps");

      const roadmapData = {
        userId: token.email,
        topic,
        experience,
        focus: focus || "",
        roadmap: parsedContent.roadmap,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = await roadmapsCollection.insertOne(roadmapData);
      const roadmapId = result.insertedId.toString();

      return NextResponse.json({
        ...parsedContent,
        roadmapId,
      });
    } catch (error) {
      console.error("Parse error details:", error);
      console.error("Failed content:", content);
      throw new Error(
        `Failed to parse roadmap: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  } catch (error) {
    console.error("Error generating roadmap:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to generate roadmap",
      },
      { status: 500 }
    );
  }
}
