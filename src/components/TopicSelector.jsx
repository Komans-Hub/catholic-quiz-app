export default function TopicSelector({ cat, onSelect, weakTopics }) {
  return (
    <div>
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16, color: "var(--color-text-primary)" }}>Choose a topic in <span style={{ color: cat.color }}>{cat.label}</span></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
        {cat.topics.map((t) => {
          const isWeak = weakTopics.includes(t);
          return (
            <button
              key={t}
              onClick={() => onSelect(t)}
              className="btn-secondary"
              style={{
                padding: "10px 12px",
                border: `1px solid ${isWeak ? "#dc2626" : `${cat.color}30`}`,
                borderRadius: 10,
                cursor: "pointer",
                fontSize: 14,
                color: isWeak ? "#dc2626" : "var(--color-text-primary)",
                background: isWeak ? "#fff5f5" : "var(--color-background-secondary)",
                display: "flex",
                alignItems: "center",
                gap: 10,
                justifyContent: "flex-start",
              }}
            >
              {isWeak && <span style={{ fontSize: 12 }}>🔥</span>}
              {t}
            </button>
          );
        })}
      </div>
      <div style={{ marginTop: 14 }}>
        <button className="btn-primary" onClick={() => onSelect("__drill__")}>
          🔥 Drill My Weak Spots ({weakTopics.length} topics)
        </button>
      </div>
    </div>
  );
}