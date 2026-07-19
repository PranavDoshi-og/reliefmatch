# ReliefMatch — AI-Powered Disaster Resource Matcher

Built for **Idea2Impact 2026** · Theme: Crisis Management, HealthTech & Emergency Response

## The problem

During disasters, people who need help (medicine, shelter, food, water) and
people/NGOs who can offer help are often disconnected — needs and offers get
scattered across WhatsApp groups and social media with no way to match them
quickly. Manually scanning hundreds of posts to find the right match wastes
time that matters most when things are urgent.

## The solution

ReliefMatch lets anyone post a need or an offer in **plain, free-form text** —
no rigid form fields, which matters when someone is stressed and typing fast
on a phone. Two AI stages do the real work:

1. **Structured extraction** — an LLM call (`gpt-4o-mini`, JSON mode) reads
   the free-text post and extracts resource type, quantity, urgency level,
   and location. This is what lets "need insulin for elderly diabetic,
   urgent" become structured, actionable data.
2. **Embedding-based matching** — every post is converted into a vector
   embedding (`text-embedding-3-small`). Needs are matched against offers
   (and vice versa) using cosine similarity, so a need for "insulin" can
   correctly match an offer of "diabetes medication" even without exact
   keyword overlap. Matches are ranked by similarity score and urgency.

This is AI at the core of the product, not a decorative chatbot — remove the
LLM calls and the app has no way to structure posts or produce ranked matches.

## Architecture

```
reliefmatch/
├── server/          Express API
│   ├── server.js       routes: POST /api/posts, GET /api/posts, GET /api/matches/:id
│   ├── aiService.js    OpenAI calls: field extraction + embeddings + cosine similarity
│   └── store.js        lightweight JSON file storage (no DB setup needed)
└── client/          React (Vite) frontend
    └── src/
        ├── App.jsx                 layout: post form, match results, live feed
        └── components/
            ├── PostForm.jsx        need/offer submission
            ├── MatchResults.jsx    AI-ranked match display
            └── UrgencyBadge.jsx    triage-style urgency indicator
```

## Running locally

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
# edit .env and add your real OPENAI_API_KEY
npm start
```

Server runs on `http://localhost:4000` by default.

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies `/api` calls to the
backend automatically in dev mode.

## Deployment

**Backend (Render / Railway):**
1. Push this repo to GitHub (public).
2. Create a new Web Service, point it at the `server/` directory.
3. Build command: `npm install` — Start command: `npm start`
4. Add environment variable `OPENAI_API_KEY` in the host's dashboard (never
   commit it to the repo).
5. Note the deployed backend URL, e.g. `https://reliefmatch-api.onrender.com`

**Frontend (Vercel):**
1. Import the repo, set the root directory to `client/`.
2. Add environment variable `VITE_API_BASE_URL` = your backend URL from above.
3. Deploy. Vercel auto-detects the Vite build.

Once both are live, open the frontend URL — it will call the deployed
backend directly.

## Tech stack

- **Frontend:** React 18, Vite
- **Backend:** Node.js, Express
- **AI:** OpenAI `gpt-4o-mini` (structured extraction), `text-embedding-3-small` (matching)
- **Storage:** JSON file (swap for a real DB post-hackathon if needed)

## Notes for judges

- AI is called on every post (extraction) and every match lookup (embedding
  similarity) — there is no hardcoded or simulated matching logic.
- The matching algorithm is exposed in `server/aiService.js` —
  `cosineSimilarity()` — for full transparency into how ranking works.
