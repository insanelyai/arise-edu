import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai/node";
import { searchYouTube } from "@/lib/scrapers/youtube";
import { fetchArticleMeta } from "@/lib/scrapers/article-fetcher";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  delay = 1000
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise((resolve) => setTimeout(resolve, delay * (i + 1)));
    }
  }
  throw new Error("Max retries exceeded");
}

export async function POST(req: NextRequest) {
  try {
    if (!GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const { topic, resourceType, resourceName } = await req.json();

    if (!topic || !resourceType || !resourceName) {
      return NextResponse.json(
        { error: "Topic, resourceType, and resourceName are required" },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

    if (resourceType === "video") {
      const searchQuery = `${topic} ${resourceName} tutorial`;
      const videos = await searchYouTube(searchQuery);

      return NextResponse.json({
        resources: videos.slice(0, 3).map((video) => ({
          name: video.title,
          type: "video",
          url: video.link,
          summary: video.summary,
        })),
      });
    } else {
      const groundingTool = { googleSearch: {} };
      const config = { tools: [groundingTool] };

      const articlePrompt = `Find 5-7 high-quality articles or blogs about "${resourceName}" related to "${topic}".

Using your Google Search grounding, return ONLY a JSON array in this format:

[
  {
    "title": "Article title",
    "link": "Full URL",
    "summary": "Brief 2-3 sentence summary"
  }
]

Return ONLY valid JSON, no additional text.`;

      const [articleResponse, citations] = await Promise.all([
        retryWithBackoff(() =>
          ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: articlePrompt,
            config,
          })
        ).catch(() => ({ text: "", candidates: [] })),
        Promise.resolve([] as Array<{ title: string; url: string }>)
      ]);

      const groundingMetadata =
        (articleResponse as any).candidates?.[0]?.groundingMetadata || null;

      let citationList: Array<{ title: string; url: string }> = [];

      if (groundingMetadata?.groundingChunks) {
        groundingMetadata.groundingChunks.forEach((chunk: any) => {
          if (chunk.web && chunk.web.uri) {
            citationList.push({
              title: chunk.web.title || chunk.web.uri.split('/').pop() || "Article",
              url: chunk.web.uri,
            });
          }
        });
      }

      const articleResponseText = articleResponse.text || "";
      let articles: any[] = [];

      try {
        const jsonMatch = articleResponseText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          articles = JSON.parse(jsonMatch[0]);
        }
      } catch (parseError) {
      }

      let finalArticles: Array<{ title: string; link: string; summary: string }> = [];

      if (citationList.length > 0) {
        finalArticles = citationList.slice(0, 5).map((cite) => ({
          title: cite.title,
          link: cite.url,
          summary: `Learn more about ${cite.title}`,
        }));
      } else if (articles.length > 0) {
        finalArticles = articles.slice(0, 5).map((article: any) => ({
          title: article.title || "Article",
          link: article.link || article.url || "",
          summary: article.summary || `Learn more about ${article.title || "this topic"}`,
        }));
      }

      if (finalArticles.length > 0) {
        const fastFetchPromises = finalArticles.slice(0, 3).map(async (article) => {
          try {
            const meta = await Promise.race([
              fetchArticleMeta(article.link),
              new Promise<null>((resolve) => setTimeout(() => resolve(null), 800))
            ]);
            
            if (meta && meta.title && meta.title !== 'Untitled') {
              return {
                name: meta.title,
                type: resourceType,
                url: meta.link,
                summary: meta.summary || article.summary,
              };
            }
            return {
              name: article.title,
              type: resourceType,
              url: article.link,
              summary: article.summary,
            };
          } catch {
            return {
              name: article.title,
              type: resourceType,
              url: article.link,
              summary: article.summary,
            };
          }
        });

        const results = await Promise.allSettled(fastFetchPromises);
        const validResources = results
          .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled')
          .map(r => r.value)
          .filter(r => r && r.url);

        return NextResponse.json({
          resources: validResources.slice(0, 3),
        });
      }

      return NextResponse.json({
        resources: [],
      });
    }
  } catch (error: any) {
    console.error("Resources error:", error);
    return NextResponse.json(
      { error: "Internal server error", message: error.message },
      { status: 500 }
    );
  }
}

