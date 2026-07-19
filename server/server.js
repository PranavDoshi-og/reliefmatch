import "dotenv/config";
import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import { extractStructuredFields, embedText, cosineSimilarity } from "./aiService.js";
import { getAllPosts, addPost, getPostById } from "./store.js";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// Health check
app.get("/api/health", (req, res) => {
  res.json({ ok: true, hasKey: Boolean(process.env.OPENAI_API_KEY) });
});

// Create a new post: either "need" or "offer"
app.post("/api/posts", async (req, res) => {
  try {
    const { type, rawText, contact } = req.body;

    if (!type || !["need", "offer"].includes(type)) {
      return res.status(400).json({ error: "type must be 'need' or 'offer'" });
    }
    if (!rawText || rawText.trim().length < 3) {
      return res.status(400).json({ error: "rawText is required" });
    }

    const structured = await extractStructuredFields(rawText);
    const embedding = await embedText(
      `${structured.resourceType} ${structured.resourceDetail} ${structured.location}`
    );

    const post = {
      id: uuidv4(),
      type,
      rawText,
      contact: contact || "not provided",
      structured,
      embedding,
      createdAt: new Date().toISOString(),
    };

    addPost(post);

    // Return without the raw embedding vector (keep payload small)
    const { embedding: _omit, ...postSummary } = post;
    res.json(postSummary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to process post. Check server logs / API key." });
  }
});

// Get all posts (without embeddings, for listing)
app.get("/api/posts", (req, res) => {
  const posts = getAllPosts().map(({ embedding, ...rest }) => rest);
  res.json(posts);
});

// Get AI-ranked matches for a given need (or offer) post
app.get("/api/matches/:id", (req, res) => {
  const target = getPostById(req.params.id);
  if (!target) return res.status(404).json({ error: "Post not found" });

  const oppositeType = target.type === "need" ? "offer" : "need";
  const candidates = getAllPosts().filter((p) => p.type === oppositeType);

  const ranked = candidates
    .map((c) => ({
      ...c,
      embedding: undefined,
      score: cosineSimilarity(target.embedding, c.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  res.json({ target: { ...target, embedding: undefined }, matches: ranked });
});

app.listen(PORT, () => {
  console.log(`ReliefMatch server running on port ${PORT}`);
});
