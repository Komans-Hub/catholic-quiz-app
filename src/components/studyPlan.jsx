import { CATEGORIES } from "../assets/constants/quizData";

export default function StudyPlan({ stats, weakTopics, onClose }) {
  const allTopics = CATEGORIES.flatMap((c) => c.topics.map((t) => ({ cat: c, topic: t })));
  const needsDrill = allTopics.filter(({ topic }) => weakTopics.includes(topic));
  const untested = allTopics.filter(({ topic }) => !stats.topicStats?.[topic]);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ fontWeight: 700, fontSize: 18 }}>📋 Study Plan</div>
        <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "var(--color-text-secondary)" }}>×</button>
      </div>
      <div style={{ marginBottom: 16, padding: "14px", background: "#eff6ff", borderRadius: 12, border: "1px solid #bfdbfe" }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: "#1e40af", marginBottom: 8 }}>📌 Priority 1 — Drill Weak Spots</div>
        {needsDrill.length === 0 ? <div style={{ fontSize: 12, color: "#3b82f6" }}>No weak spots yet — keep quizzing!</div> : needsDrill.map(({ cat, topic }) => (
          <div key={topic} style={{ fontSize: 12, padding: "4px 0", color: "#1e3a8a" }}>🔥 [{cat.label.split(",")[0]}] {topic}</div>
        ))}
      </div>
      <div style={{ marginBottom: 16, padding: "14px", background: "#f0fdf4", borderRadius: 12, border: "1px solid #bbf7d0" }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: "#15803d", marginBottom: 8 }}>📌 Priority 2 — Untested Topics</div>
        {untested.slice(0, 8).map(({ cat, topic }) => (
          <div key={topic} style={{ fontSize: 12, padding: "3px 0", color: "#166534" }}>○ [{cat.label.split(",")[0]}] {topic}</div>
        ))}
        {untested.length > 8 && <div style={{ fontSize: 12, color: "#16a34a" }}>+{untested.length - 8} more…</div>}
      </div>
      <div style={{ padding: "14px", background: "#fef9c3", borderRadius: 12, border: "1px solid #fde047" }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: "#92400e", marginBottom: 8 }}>⭐ Hot Areas to Master</div>
        {["Marian Dogmas", "The Four Gospels", "Vatican II Decrees", "Seven Sacraments", "Papal Succession", "SDG Goals", "African Union Summits"].map((h) => (
          <div key={h} style={{ fontSize: 12, padding: "3px 0", color: "#78350f" }}>★ {h}</div>
        ))}
      </div>
    </div>
  );
}