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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Question {qIndex + 1} of {total}</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {q.hot && <span style={{ fontSize: 10, background: "#fef3c7", color: "#92400e", padding: "2px 8px", borderRadius: 20, fontWeight: 600 }}>⭐ HOT TOPIC</span>}
          <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, fontWeight: 600,
            background: q.difficulty === "Easy" ? "#dcfce7" : q.difficulty === "Hard" ? "#fee2e2" : "#fef9c3",
            color: q.difficulty === "Easy" ? "#16a34a" : q.difficulty === "Hard" ? "#dc2626" : "#a16207" }}>
            {q.difficulty}
          </span>
          {streak > 1 && <span style={{ fontSize: 10, background: "#f3e8ff", color: "#7c3aed", padding: "2px 8px", borderRadius: 20, fontWeight: 600 }}>🔥 {streak} streak</span>}
        </div>
      </div>

      <div style={{ height: 4, background: "var(--color-border-tertiary)", borderRadius: 4, marginBottom: 20 }}>
        <div style={{ height: 4, width: `${((qIndex + 1) / total) * 100}%`, background: cat.accent, borderRadius: 4, transition: "width 0.4s" }} />
      </div>

      <div style={{ 
  fontFamily: "var(--font-serif)", 
  fontSize: 18, 
  fontWeight: 500, 
  lineHeight: 1.7, 
  color: "var(--color-text-main)", 
  marginBottom: 28, 
  padding: "24px", 
  background: "var(--color-bg-app)", 
  borderRadius: 8, 
  borderLeft: `4px solid ${cat.color}`,
  boxShadow: "inset 0 2px 4px rgba(0,0,0,0.02)"
}}>
  {q.question}
</div>

      {q.type === "mcq" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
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
                style={{ padding: "12px 16px", borderRadius: 10, border: `1.5px solid ${border}`, background: bg, color, cursor: answered ? "default" : "pointer", fontSize: 14, transition: "all 0.15s", display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ fontWeight: 700, minWidth: 20 }}>{letter}.</span>
                <span>{opt.slice(3)}</span>
                {answered && isCorrectOpt && <span style={{ marginLeft: "auto" }}>✓</span>}
                {answered && isSelected && !isCorrectOpt && <span style={{ marginLeft: "auto" }}>✗</span>}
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
            <button onClick={() => directInput.trim() && onAnswer(directInput.trim())}
              style={{ marginTop: 10, width: "100%", padding: "10px", borderRadius: 10, background: cat.color, color: "#fff", border: "none", fontWeight: 600, cursor: "pointer", fontSize: 14 }}>
              Submit Answer
            </button>
          )}
        </div>
      )}

      {answered && (
        <div style={{ marginTop: 16, padding: "14px 16px", background: isCorrect ? "#f0fdf4" : "#fef2f2", border: `1px solid ${isCorrect ? "#86efac" : "#fca5a5"}`, borderRadius: 12 }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: isCorrect ? "#15803d" : "#b91c1c", marginBottom: 6 }}>
            {isCorrect ? "✓ Correct!" : `✗ Incorrect — Correct answer: ${q.type === "mcq" ? q.answer : q.answer}`}
          </div>
          <div style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{q.explanation}</div>
        </div>
      )}
    </div>
  );
}