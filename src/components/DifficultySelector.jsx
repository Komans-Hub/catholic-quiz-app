export default function DifficultySelector({ onSelect }) {
  return (
    <div style={{ display: "flex", gap: 10 }}>
      {["Easy", "Medium", "Hard", "Mixed"].map((d) => {
        const colors = { Easy: "#16a34a", Medium: "#ca8a04", Hard: "#dc2626", Mixed: "#7c3aed" };
        return (
          <button
            key={d}
            onClick={() => onSelect(d)}
            style={{
              flex: 1, padding: "12px 8px", borderRadius: 10, border: `1.5px solid ${colors[d]}40`,
              background: `${colors[d]}10`, color: colors[d], fontWeight: 600, fontSize: 13, cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = `${colors[d]}20`; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = `${colors[d]}10`; }}
          >
            {d}
          </button>
        );
      })}
    </div>
  );
}