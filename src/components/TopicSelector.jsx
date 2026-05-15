export default function TopicSelector({ cat, onSelect, weakTopics }) {
  return (
    <div>
      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 16, color: "var(--color-text-primary)" }}>Choose a topic in <span style={{ color: cat.color }}>{cat.label}</span></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {cat.topics.map((t) => {
          const isWeak = weakTopics.includes(t);
          return (
            <div
              key={t}
              onClick={() => onSelect(t)}
              style={{
                padding: "10px 14px",
                border: `1px solid ${isWeak ? "#dc2626" : `${cat.color}30`}`,
                borderRadius: 10,
                cursor: "pointer",
                fontSize: 13,
                color: isWeak ? "#dc2626" : "var(--color-text-primary)",
                background: isWeak ? "#fef2f2" : "var(--color-background-secondary)",
                display: "flex",
                alignItems: "center",
                gap: 8,
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = cat.accent; e.currentTarget.style.background = cat.bg; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = isWeak ? "#dc2626" : `${cat.color}30`; e.currentTarget.style.background = isWeak ? "#fef2f2" : "var(--color-background-secondary)"; }}
            >
              {isWeak && <span style={{ fontSize: 10 }}>🔥</span>}
              {t}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 14, padding: "10px 14px", background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 10, cursor: "pointer", fontSize: 13, color: "#dc2626", fontWeight: 500 }}
        onClick={() => onSelect("__drill__")}>
        🔥 Drill My Weak Spots ({weakTopics.length} topics)
      </div>
    </div>
  );
}