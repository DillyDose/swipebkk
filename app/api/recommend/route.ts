import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import type { Schema } from "@google/generative-ai";
import { NextResponse } from "next/server";
import placesData from "@/data/places.json";
import type { Place, RecommendResponse } from "@/lib/types";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const responseSchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    persona: { type: SchemaType.STRING },
    matched_neighborhood: {
      type: SchemaType.OBJECT,
      properties: {
        name: { type: SchemaType.STRING },
        reason: { type: SchemaType.STRING },
      },
      required: ["name", "reason"],
    },
    top_picks: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          id: { type: SchemaType.STRING },
          reason: { type: SchemaType.STRING },
        },
        required: ["id", "reason"],
      },
    },
    discoveries: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          id: { type: SchemaType.STRING },
          reason: { type: SchemaType.STRING },
        },
        required: ["id", "reason"],
      },
    },
  },
  required: ["persona", "matched_neighborhood", "top_picks", "discoveries"],
};

export async function POST(req: Request) {
  try {
    const { liked }: { liked: Place[] } = await req.json();

    if (!liked || liked.length === 0) {
      return NextResponse.json({ error: "No liked places provided" }, { status: 400 });
    }

    const allPlaces = placesData as Place[];
    const likedIds = new Set(liked.map((p) => p.id));
    const availablePlaces = allPlaces.filter((p) => !likedIds.has(p.id));

    const likedSummary = liked
      .map((p) => `- ID:${p.id} | ${p.name} | ${p.type}/${p.category} | tags: ${p.tags.join(", ")}`)
      .join("\n");

    const availableSummary = availablePlaces
      .map((p) => `- ID:${p.id} | ${p.name} | ${p.type}/${p.category} | tags: ${p.tags.join(", ")}`)
      .join("\n");

    const prompt = `You are a Bangkok travel curator analyzing a user's visual preferences.

LIKED PLACES (pick exactly 3 top_picks from this list):
${likedSummary}

OTHER PLACES IN DATABASE (pick exactly 3 discoveries from this list):
${availableSummary}

TASK:
1. Write a "persona" — one casual, friendly sentence capturing the user's travel vibe (e.g., "You're a street food lover with a soft spot for old-school Bangkok charm.").
2. Identify the single Bangkok neighborhood that best matches their vibe. Give it a name and a one-sentence reason why it fits them.
3. Pick exactly 3 "top_picks" from the LIKED PLACES list — the strongest matches to their vibe. For each, write a short reason (max 15 words).
4. Pick exactly 3 "discoveries" from the OTHER PLACES list — places they didn't see but would love. For each, write a short reason (max 15 words).

Return structured JSON only.`;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema,
      },
    });

    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());

    const hydrate = (items: { id: string; reason: string }[]) =>
      items
        .map((r) => {
          const place = allPlaces.find((p) => p.id === r.id);
          if (!place) return null;
          return { ...place, reason: r.reason };
        })
        .filter(Boolean) as RecommendResponse["top_picks"];

    const response: RecommendResponse = {
      persona: parsed.persona,
      matched_neighborhood: parsed.matched_neighborhood,
      top_picks: hydrate(parsed.top_picks),
      discoveries: hydrate(parsed.discoveries),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Recommend API error:", error);
    return NextResponse.json(
      { error: "Failed to generate recommendations", details: String(error) },
      { status: 500 }
    );
  }
}
