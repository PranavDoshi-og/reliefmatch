import { useState } from "react";
import { createPost } from "../api";

const PLACEHOLDERS = {
  need: "e.g. Need insulin for elderly diabetic, 2 vials, urgent — Sector 4, near the old bus depot",
  offer: "e.g. Have 20 blankets and bottled water to give, based near Sector 6 community hall",
};

export default function PostForm({ onPosted }) {
  const [type, setType] = useState("need");
  const [rawText, setRawText] = useState("");
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (rawText.trim().length < 3) return;

    setStatus("loading");
    setError("");
    try {
      const post = await createPost({ type, rawText, contact });
      setRawText("");
      setContact("");
      setStatus("idle");
      onPosted(post);
    } catch (err) {
      setStatus("error");
      setError(err.message || "Something went wrong.");
    }
  }

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <div className="post-form__type-toggle" role="tablist" aria-label="Post type">
        <button
          type="button"
          role="tab"
          aria-selected={type === "need"}
          className={`type-tab type-tab--need ${type === "need" ? "is-active" : ""}`}
          onClick={() => setType("need")}
        >
          I need something
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={type === "offer"}
          className={`type-tab type-tab--offer ${type === "offer" ? "is-active" : ""}`}
          onClick={() => setType("offer")}
        >
          I can offer something
        </button>
      </div>

      <label className="field-label" htmlFor="rawText">
        Describe it in your own words
      </label>
      <textarea
        id="rawText"
        className="post-form__textarea"
        rows={4}
        placeholder={PLACEHOLDERS[type]}
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
        required
      />

      <label className="field-label" htmlFor="contact">
        Contact info (phone, or how to reach you) — optional
      </label>
      <input
        id="contact"
        className="post-form__input"
        type="text"
        placeholder="e.g. +91 98765 43210"
        value={contact}
        onChange={(e) => setContact(e.target.value)}
      />

      {error && <p className="post-form__error">{error}</p>}

      <button
        type="submit"
        className="post-form__submit"
        disabled={status === "loading" || rawText.trim().length < 3}
      >
        {status === "loading" ? "Analyzing with AI…" : "Post & find matches"}
      </button>
    </form>
  );
}
