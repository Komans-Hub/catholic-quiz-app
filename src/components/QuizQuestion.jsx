import { useState } from "react";

export default function QuizQuestion({ q, qIndex, total, cat, onAnswer, answered, selectedOption, streak }) {
  const [directInput, setDirectInput] = useState("");
  const isCorrect = answered && (
    q.type === "mcq"
      ? selectedOption === q.answer.charAt(0).toUpperCase()
      : answered === "correct"
  );

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Question {qIndex + 1} of {total}</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {q.hot && <span className="badge badge-warning">⭐ HOT</span>}
          <span className="badge" style={{ background: q.difficulty === "Easy" ? "#dcfce7" : q.difficulty === "Hard" ? "#fee2e2" : "#fef9c3", color: q.difficulty === "Easy" ? "#16a34a" : q.difficulty === "Hard" ? "#dc2626" : "#a16207" }}>{q.difficulty}</span>
          {streak > 1 && <span className="badge badge-info">🔥 {streak} streak</span>}
        </div>
      </div>

      <div style={{ height: 6, background: "var(--color-border-tertiary)", borderRadius: 6, marginBottom: 18 }}>
        <div style={{ height: 6, width: `${((qIndex + 1) / total) * 100}%`, background: cat.accent, borderRadius: 6, transition: "width 0.4s" }} />
      </div>

      <div style={{
        fontFamily: "var(--font-serif)",
        fontSize: 18,
        fontWeight: 500,
        lineHeight: 1.6,
        color: "var(--color-text-main)",
        marginBottom: 22,
        padding: "20px",
        background: "var(--color-bg-app)",
        borderRadius: 10,
        borderLeft: `4px solid ${cat.color}`,
      }}>
        {q.question}
      </div>

      {q.type === "mcq" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {q.options.map((opt) => {
            const letter = opt.charAt(0).toUpperCase();
            const isSelected = selectedOption === letter;
            const isCorrectOpt = letter === q.answer.charAt(0).toUpperCase();
            let bg = "var(--color-background-secondary)";
            let border = "var(--color-border-tertiary)";
            let color = "var(--color-text-primary)";
            if (answered) {
              if (isCorrectOpt) { bg = "#dcfce7"; border = "#16a34a"; color = "#15803d"; }
              else if (isSelected && !isCorrectOpt) { bg = "#fee2e2"; border = "#dc2626"; color = "#b91c1c"; }
            } else if (isSelected) { bg = `${cat.color}10`; border = cat.accent; }
            return (
              <div key={letter} onClick={() => !answered && onAnswer(letter)}
                style={{ padding: "14px 18px", borderRadius: 12, border: `1.5px solid ${border}`, background: bg, color, cursor: answered ? "default" : "pointer", fontSize: 15, transition: "all 0.15s", display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span style={{ fontWeight: 800, minWidth: 26 }}>{letter}.</span>
                <span style={{ lineHeight: 1.5 }}>{opt.slice(3)}</span>
                {answered && isCorrectOpt && <span style={{ marginLeft: "auto", color: "#15803d", fontWeight: 700 }}>✓</span>}
                {answered && isSelected && !isCorrectOpt && <span style={{ marginLeft: "auto", color: "#b91c1c", fontWeight: 700 }}>✗</span>}
              </div>
            );
          })}
        </div>
      ) : (
        <div>
          <input
            value={directInput}
            onChange={(e) => setDirectInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !answered && directInput.trim()) { onAnswer(directInput.trim()); } }}
            disabled={!!answered}
            placeholder="Type your answer and press Enter…"
            style={{ width: "100%", padding: "12px 16px", borderRadius: 10, border: "1.5px solid var(--color-border-secondary)", fontSize: 14, boxSizing: "border-box", background: answered ? "var(--color-background-secondary)" : "var(--color-background-primary)" }}
          />
          {!answered && (
            <button onClick={() => directInput.trim() && onAnswer(directInput.trim())} className="btn-primary" style={{ marginTop: 10 }}>
              Submit Answer
            </button>
          )}
        </div>
      )}

      {answered && (
        <div style={{ marginTop: 16, padding: "14px 16px", background: isCorrect ? "#f0fdf4" : "#fef2f2", border: `1px solid ${isCorrect ? "#86efac" : "#fca5a5"}`, borderRadius: 12 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: isCorrect ? "#15803d" : "#b91c1c", marginBottom: 8 }}>
            {isCorrect ? "✓ Correct!" : `✗ Incorrect — Correct answer: ${q.type === "mcq" ? q.answer : q.answer}`}
          </div>
          <div style={{ fontSize: 14, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{q.explanation}</div>
        </div>
      )}
    </div>
  );
}