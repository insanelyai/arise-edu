import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function validateEducationalPrompt(prompt: string): Promise<boolean> {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

  const validationPrompt = `You are a validator. Your only task is to determine if the following prompt is related to education or educational concepts.

Prompt: "${prompt}"

Return ONLY "true" if the prompt is related to education or educational concepts (e.g., mathematics, science, history, literature, geography, physics, chemistry, biology, learning, teaching, academic subjects, etc.).

Return ONLY "false" if the prompt is NOT related to education (e.g., entertainment, gaming, random images, non-educational content, etc.).

Your response must be EXACTLY one word: either "true" or "false".`;

  try {
    const result = await model.generateContent(validationPrompt);
    const response = await result.response;
    const text = response.text().trim().toLowerCase();
    const firstWord = text.split(/\s+/)[0];

    return firstWord === "true";
  } catch (error) {
    console.error("Error validating prompt:", error);
    throw new Error("Failed to validate prompt");
  }
}

