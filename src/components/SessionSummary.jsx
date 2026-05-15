export default function SessionSummary({ results, cat, onRetry, onHome, weakTopics }) {
  const correct = results.filter((r) => r.correct).length;
  const pct = Math.round((correct / results.length) * 100);
  const hotMissed = results.filter((r) => !r.correct && r.q.hot);
  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 52, marginBottom: 8 }}>{pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📖"}</div>
        <div style={{ fontSize: 32, fontWeight: 700, color: pct >= 70 ? "#16a34a" : pct >= 40 ? "#ca8a04" : "#dc2626" }}>{pct}%</div>
        <div style={{ fontSize: 14, color: "var(--color-text-secondary)", marginTop: 4 }}>{correct} of {results.length} correct</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
        {[{ label: "Correct", val: correct, color: "#16a34a" }, { label: "Incorrect", val: results.length - correct, color: "#dc2626" }, { label: "Hot Topics", val: results.filter(r => r.q.hot && r.correct).length + "/" + results.filter(r => r.q.hot).length, color: "#ca8a04" }].map((s) => (
          <div key={s.label} style={{ textAlign: "center", padding: "12px 8px", background: "var(--color-background-secondary)", borderRadius: 10 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {hotMissed.length > 0 && (
        <div style={{ background: "#fef9c3", border: "1px solid #fde047", borderRadius: 12, padding: "12px 16px", marginBottom: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 13, color: "#92400e", marginBottom: 8 }}>⭐ Hot Topics Missed — Study These!</div>
          {hotMissed.map((r, i) => (
            <div key={i} style={{ fontSize: 12, color: "#78350f", marginBottom: 6, paddingLeft: 8, borderLeft: "2px solid #fbbf24" }}>
              <strong>Q:</strong> {r.q.question.slice(0, 80)}…<br />
              <strong>A:</strong> {r.q.answer}
            </div>
          ))}
        </div>
      )}

      {weakTopics.length > 0 && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 12, padding: "12px 16px", marginBottom: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 13, color: "#b91c1c", marginBottom: 6 }}>🔥 Your Weak Spots ({weakTopics.length} topics)</div>
          <div style={{ fontSize: 12, color: "#7f1d1d" }}>{weakTopics.join(" · ")}</div>
        </div>
      )}

      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={onRetry} style={{ flex: 1, padding: "12px", borderRadius: 10, background: cat.color, color: "#fff", border: "none", fontWeight: 600, cursor: "pointer", fontSize: 14 }}>Try Again</button>
        <button onClick={onHome} style={{ flex: 1, padding: "12px", borderRadius: 10, background: "var(--color-background-secondary)", color: "var(--color-text-primary)", border: "1px solid var(--color-border-secondary)", fontWeight: 600, cursor: "pointer", fontSize: 14 }}>Home</button>
      </div>
    </div>
  );
}