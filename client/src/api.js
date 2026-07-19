const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export async function createPost({ type, rawText, contact }) {
  const res = await fetch(`${BASE_URL}/api/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, rawText, contact }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to create post");
  }
  return res.json();
}

export async function fetchPosts() {
  const res = await fetch(`${BASE_URL}/api/posts`);
  if (!res.ok) throw new Error("Failed to fetch posts");
  return res.json();
}

export async function fetchMatches(id) {
  const res = await fetch(`${BASE_URL}/api/matches/${id}`);
  if (!res.ok) throw new Error("Failed to fetch matches");
  return res.json();
}
