import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Turns a free-text post ("need insulin for elderly diabetic, urgent, in Pune")
 * into structured fields using an LLM. This is the first AI stage: it lets
 * people post in natural language instead of filling out rigid forms, which
 * matters in a disaster where people are stressed and typing fast on a phone.
 */
export async function extractStructuredFields(rawText) {
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You extract structured disaster-relief data from a short free-text post.
Return strict JSON with these fields:
{
  "resourceType": string,       // e.g. "medicine", "shelter", "food", "water", "transport", "medical_personnel", "other"
  "resourceDetail": string,     // short specific description, e.g. "insulin, 2 vials"
  "quantity": string,           // best guess, e.g. "4 people", "10 units", "unspecified"
  "urgency": "critical" | "high" | "medium" | "low",
  "location": string,           // best guess at a place name, or "unspecified"
  "summary": string             // one-sentence human-readable summary
}
Judge urgency based on language cues (life-threatening, elderly/infant/injured, time pressure = critical/high).
Only return the JSON object, nothing else.`,
      },
      { role: "user", content: rawText },
    ],
    temperature: 0,
  });

  return JSON.parse(response.choices[0].message.content);
}

/**
 * Generates a vector embedding for a piece of text. Needs and offers are both
 * embedded, then compared with cosine similarity so that a need for
 * "insulin" matches an offer of "diabetes medication" even without exact
 * keyword overlap. This is the AI core of the matching engine.
 */
export async function embedText(text) {
  const response = await client.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return response.data[0].embedding;
}

export function cosineSimilarity(a, b) {
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}
