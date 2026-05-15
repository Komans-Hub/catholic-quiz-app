export default function CategoryCard({ cat, onClick, stats }) {
  const correct = stats?.correct || 0;
  const total = stats?.total || 0;
  const pct = total > 0 ? Math.round((correct / total) * 100) : null;
  return (
    <div
      onClick={onClick}
      style={{
        background: "var(--color-background-primary)",
        border: `1.5px solid ${cat.color}30`,
        borderRadius: 16,
        padding: "1.5rem",
        cursor: "pointer",
        transition: "all 0.2s",
        position: "relative",
        overflow: "hidden",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = cat.accent;
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = `0 8px 24px ${cat.color}20`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = `${cat.color}30`;
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div style={{ position: "absolute", top: 0, right: 0, width: 80, height: 80, background: `${cat.color}08`, borderRadius: "0 16px 0 80px" }} />
      <div style={{ fontSize: 36, marginBottom: 12 }}>{cat.icon}</div>
      <div style={{ fontWeight: 600, fontSize: 15, color: cat.color, marginBottom: 6, lineHeight: 1.3 }}>{cat.label}</div>
      <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 14 }}>{cat.topics.length} topics</div>
      {pct !== null ? (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 4 }}>
            <span>{correct}/{total} correct</span>
            <span style={{ color: pct >= 70 ? "#16a34a" : pct >= 40 ? "#ca8a04" : "#dc2626", fontWeight: 600 }}>{pct}%</span>
          </div>
          <div style={{ height: 4, background: "var(--color-border-tertiary)", borderRadius: 4 }}>
            <div style={{ height: 4, width: `${pct}%`, background: pct >= 70 ? "#16a34a" : pct >= 40 ? "#ca8a04" : "#dc2626", borderRadius: 4, transition: "width 0.5s" }} />
          </div>
        </div>
      ) : (
        <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", fontStyle: "italic" }}>Not started yet</div>
      )}
    </div>
  );
}