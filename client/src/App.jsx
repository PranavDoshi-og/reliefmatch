import { useEffect, useState } from "react";
import PostForm from "./components/PostForm";
import MatchResults from "./components/MatchResults";
import { fetchMatches, fetchPosts } from "./api";
import "./app.css";

export default function App() {
  const [feed, setFeed] = useState([]);
  const [activeMatches, setActiveMatches] = useState(null);
  const [loadingMatches, setLoadingMatches] = useState(false);

  useEffect(() => {
    fetchPosts().then(setFeed).catch(() => {});
  }, []);

  async function handlePosted(post) {
    setFeed((prev) => [post, ...prev]);
    setLoadingMatches(true);
    try {
      const data = await fetchMatches(post.id);
      setActiveMatches(data);
    } catch {
      setActiveMatches(null);
    } finally {
      setLoadingMatches(false);
    }
  }

  async function handleSelectPost(post) {
    setLoadingMatches(true);
    try {
      const data = await fetchMatches(post.id);
      setActiveMatches(data);
    } catch {
      setActiveMatches(null);
    } finally {
      setLoadingMatches(false);
    }
  }

  return (
    <div className="shell">
      <header className="shell__header">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">◈</span>
          <span className="brand__name">ReliefMatch</span>
        </div>
        <p className="shell__tagline">
          Post a need or an offer in plain language. AI reads it, ranks it by
          urgency, and matches it against what's already on the ground.
        </p>
      </header>

      <main className="shell__grid">
        <section className="panel panel--form">
          <h2 className="panel__title">
            <span className="panel__index">01</span> Post
          </h2>
          <PostForm onPosted={handlePosted} />
        </section>

        <section className="panel panel--matches">
          <h2 className="panel__title">
            <span className="panel__index">02</span> AI-ranked matches
          </h2>
          <MatchResults data={activeMatches} loading={loadingMatches} />
        </section>

        <section className="panel panel--feed">
          <h2 className="panel__title">
            <span className="panel__index">03</span> Live feed
          </h2>
          {feed.length === 0 ? (
            <p className="feed__empty">Nothing posted yet — be the first.</p>
          ) : (
            <ul className="feed-list">
              {feed.map((p) => (
                <li key={p.id}>
                  <button
                    className={`feed-item feed-item--${p.type}`}
                    onClick={() => handleSelectPost(p)}
                  >
                    <span className={`feed-item__type-chip feed-item__type-chip--${p.type}`}>
                      {p.type === "need" ? "NEED" : "OFFER"}
                    </span>
                    <span className="feed-item__summary">{p.structured.summary}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="shell__footer">
        Built for Idea2Impact 2026 — Crisis Management &amp; HealthTech
      </footer>
    </div>
  );
}
