import UrgencyBadge from "./UrgencyBadge";

export default function MatchResults({ data, loading }) {
  if (loading) {
    return (
      <div className="match-panel match-panel--loading">
        <div className="pulse-line" />
        <p className="match-panel__status">Finding the best matches…</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="match-panel match-panel--empty">
        <p className="match-panel__status">
          Post a need or offer to see AI-ranked matches appear here.
        </p>
      </div>
    );
  }

  const { target, matches } = data;
  const oppositeLabel = target.type === "need" ? "offers" : "needs";

  return (
    <div className="match-panel">
      <div className="match-panel__target">
        <span className="match-panel__eyebrow">
          Matching {oppositeLabel} for
        </span>
        <p className="match-panel__target-text">{target.structured.summary}</p>
        <UrgencyBadge level={target.structured.urgency} />
      </div>

      {matches.length === 0 ? (
        <p className="match-panel__status">
          No {oppositeLabel} posted yet. Matches will appear as soon as someone posts one.
        </p>
      ) : (
        <ul className="match-list">
          {matches.map((m) => (
            <li key={m.id} className="match-card">
              <div className="match-card__score" title="AI similarity score">
                {Math.round(m.score * 100)}%
              </div>
              <div className="match-card__body">
                <p className="match-card__summary">{m.structured.summary}</p>
                <div className="match-card__meta">
                  <UrgencyBadge level={m.structured.urgency} />
                  <span className="match-card__location">{m.structured.location}</span>
                  <span className="match-card__contact">{m.contact}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
