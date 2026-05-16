export default function SessionSummary({ results, cat, onRetry, onHome, weakTopics }) {
  const correct = results.filter((r) => r.correct).length;
  const pct = Math.round((correct / results.length) * 100);
  const hotMissed = results.filter((r) => !r.correct && r.q.hot);
  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ textAlign: "center", marginBottom: 18 }}>
        <div style={{ fontSize: 48, marginBottom: 6 }}>{pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📖"}</div>
        <div style={{ fontSize: 28, fontWeight: 800, color: pct >= 70 ? "#16a34a" : pct >= 40 ? "#ca8a04" : "#dc2626" }}>{pct}%</div>
        <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginTop: 6 }}>{correct} of {results.length} correct</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 18 }}>
        {[{ label: "Correct", val: correct, color: "#16a34a" }, { label: "Incorrect", val: results.length - correct, color: "#dc2626" }, { label: "Hot Topics", val: results.filter(r => r.q.hot && r.correct).length + "/" + results.filter(r => r.q.hot).length, color: "#ca8a04" }].map((s) => (
          <div key={s.label} style={{ textAlign: "center", padding: "12px 8px", borderRadius: 10, background: "var(--color-background-secondary)" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {hotMissed.length > 0 && (
        <div style={{ background: "#fff8e1", border: "1px solid #fde047", borderRadius: 10, padding: "12px 14px", marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: "#92400e", marginBottom: 8 }}>⭐ Hot Topics Missed — Study These!</div>
          {hotMissed.map((r, i) => (
            <div key={i} style={{ fontSize: 13, color: "#78350f", marginBottom: 8, paddingLeft: 8, borderLeft: "3px solid #fbbf24" }}>
              <div style={{ fontWeight: 700 }}>{r.q.question.slice(0, 120)}{r.q.question.length > 120 ? '…' : ''}</div>
              <div style={{ marginTop: 6 }}><strong>Answer:</strong> {r.q.answer}</div>
            </div>
          ))}
        </div>
      )}

      {weakTopics.length > 0 && (
        <div style={{ background: "#fff1f2", border: "1px solid #fca5a5", borderRadius: 10, padding: "12px 14px", marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: "#b91c1c", marginBottom: 6 }}>🔥 Your Weak Spots ({weakTopics.length} topics)</div>
          <div style={{ fontSize: 13, color: "#7f1d1d" }}>{weakTopics.join(" · ")}</div>
        </div>
      )}

      <div style={{ display: "flex", gap: 12 }}>
        <button onClick={onRetry} className="btn-primary" style={{ flex: 1 }}>Try Again</button>
        <button onClick={onHome} className="btn-secondary" style={{ flex: 1 }}>Home</button>
      </div>
    </div>
  );
}