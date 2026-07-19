const LABELS = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export default function UrgencyBadge({ level }) {
  const key = LABELS[level] ? level : "medium";
  return (
    <span className={`urgency-badge urgency-${key}`}>
      <span className="urgency-dot" />
      {LABELS[key]}
    </span>
  );
}
