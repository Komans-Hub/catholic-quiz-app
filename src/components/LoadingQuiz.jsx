import { useState, useEffect } from "react";

export default function LoadingQuiz({ cat }) {
  const msgs = ["Consulting the scriptures…", "Preparing your questions…", "Searching the catechism…", "Almost ready…"];
  const [msgIdx, setMsgIdx] = useState(0);
  
  useEffect(() => {
    const t = setInterval(() => setMsgIdx((i) => (i + 1) % msgs.length), 1800);
    return () => clearInterval(t);
  }, []);
  
  return (
    <div style={{ textAlign: "center", padding: "3rem 1rem" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>{cat.icon}</div>
      <div style={{ width: 48, height: 48, border: `3px solid ${cat.color}20`, borderTop: `3px solid ${cat.color}`, borderRadius: "50%", margin: "0 auto 20px", animation: "spin 0.8s linear infinite" }} />
      <div style={{ color: "var(--color-text-secondary)", fontSize: 14, fontStyle: "italic" }}>{msgs[msgIdx]}</div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}