export default function CategoryCard({ cat, onClick, stats }) {
  const correct = stats?.correct || 0;
  const total = stats?.total || 0;
  const pct = total > 0 ? Math.round((correct / total) * 100) : null;
  return (
    <div
      onClick={onClick}
      className="card"
      style={{
        padding: "1.25rem",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden",
        border: `1.5px solid ${cat.color}30`,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = cat.accent;
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow = `0 12px 28px ${cat.color}20`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = `${cat.color}30`;
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div style={{ position: "absolute", top: 0, right: 0, width: 80, height: 80, background: `${cat.color}08`, borderRadius: "0 16px 0 80px" }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
        <div style={{ width: 56, height: 56, borderRadius: 12, background: `${cat.color}10`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, boxShadow: '0 6px 18px rgba(0,0,0,0.06)' }}>{cat.icon}</div>
        <div style={{ fontWeight: 700, fontSize: 16, color: cat.color, lineHeight: 1.1 }}>{cat.label}</div>
      </div>
      <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 12 }}>{cat.topics.length} topics</div>
      {pct !== null ? (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 6 }}>
            <span>{correct}/{total} correct</span>
            <span style={{ color: pct >= 70 ? "#16a34a" : pct >= 40 ? "#ca8a04" : "#dc2626", fontWeight: 700 }}>{pct}%</span>
          </div>
          <div style={{ height: 6, background: "var(--color-border-tertiary)", borderRadius: 6 }}>
            <div style={{ height: 6, width: `${pct}%`, background: pct >= 70 ? "#16a34a" : pct >= 40 ? "#ca8a04" : "#dc2626", borderRadius: 6, transition: "width 0.5s" }} />
          </div>
        </div>
      ) : (
        <div style={{ fontSize: 12, color: "var(--color-text-tertiary)", fontStyle: "italic" }}>Not started yet</div>
      )}
    </div>
  );
}