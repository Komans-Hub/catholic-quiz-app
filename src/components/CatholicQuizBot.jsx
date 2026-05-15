import { useState, useCallback, useRef } from "react";
import { CATEGORIES, SYSTEM_PROMPT } from "../assets/constants/quizData";
import { buildPrompt } from "../utils/promptsBuilder";
import CategoryCard from "./CategoryCard";
import TopicSelector from "./TopicSelector";
import DifficultySelector from "./DifficultySelector";
import LoadingQuiz from "./LoadingQuiz";
import QuizQuestion from "./QuizQuestion";
import SessionSummary from "./SessionSummary";
import StudyPlan from "./studyPlan";

export default function CatholicQuizBot() {
  const [screen, setScreen] = useState("home");
  const [selectedCat, setSelectedCat] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [difficulty, setDifficulty] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [sessionResults, setSessionResults] = useState([]);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showStudyPlan, setShowStudyPlan] = useState(false);
  const [stats, setStats] = useState({ total: 0, correct: 0, byCategory: {}, topicStats: {} });
  const [weakTopics, setWeakTopics] = useState([]);
  const totalQuestionsRef = useRef(0);
  const questionsCacheRef = useRef(null);
  const topicsCacheRef = useRef({});
  const TOPICS_CACHE_TTL_MS = 1000 * 60 * 5; // 5 minutes
  const [serverPickedDrillTopic, setServerPickedDrillTopic] = useState(null);
  const [cacheClearedAt, setCacheClearedAt] = useState(null);

  const clearTopicsCache = useCallback(() => {
    topicsCacheRef.current = {};
    setServerPickedDrillTopic(null);
    setCacheClearedAt(Date.now());
    setTimeout(() => setCacheClearedAt(null), 3000);
  }, []);

  const computeWeakTopics = useCallback((topicStats) => {
    return Object.entries(topicStats)
      .filter(([, s]) => s.total >= 3 && s.correct / s.total < 0.5)
      .map(([t]) => t);
  }, []);

  const fetchQuestions = useCallback(async (catId, topic, diff) => {
    setLoading(true);
    setError(null);
    try {
      // determine target topic (resolve drill) - try server ranking first, then fallback to weakTopics
      let targetTopic = topic;
      if (topic === "__drill__") {
        try {
          const cacheKey = `cat:${catId}`;
          // reset previous server pick
          setServerPickedDrillTopic(null);
          const entry = topicsCacheRef.current[cacheKey];
          if (entry && Date.now() - entry.ts < TOPICS_CACHE_TTL_MS) {
            targetTopic = entry.topic;
            setServerPickedDrillTopic(targetTopic);
          } else {
            if (entry) delete topicsCacheRef.current[cacheKey];
            const r = await fetch(`http://localhost:4000/topics/ranking?category=${encodeURIComponent(catId)}&limit=1`);
            if (r.ok) {
              const body = await r.json();
              if (body && Array.isArray(body.topics) && body.topics.length > 0) {
                targetTopic = body.topics[0].topic;
                topicsCacheRef.current[cacheKey] = { topic: targetTopic, ts: Date.now() };
                setServerPickedDrillTopic(targetTopic);
              } else {
                targetTopic = weakTopics && weakTopics.length ? weakTopics[0] : null;
              }
            } else {
              targetTopic = weakTopics && weakTopics.length ? weakTopics[0] : null;
            }
          }
        } catch (e) {
          console.warn('topics ranking fetch failed, using local weakTopics', e);
          targetTopic = weakTopics && weakTopics.length ? weakTopics[0] : null;
        }
      }

      // Try remote first
      let selected = null;
      try {
        const params = new URLSearchParams();
        if (catId) params.set('category', catId);
        if (targetTopic) params.set('topic', targetTopic);
        if (diff && diff !== 'Mixed') params.set('difficulty', diff);
        params.set('limit', '5');

        const res = await fetch(`http://localhost:4000/questions?${params.toString()}`);
        if (res.ok) {
          const body = await res.json();
          if (Array.isArray(body) && body.length > 0) {
            selected = body;
          }
        }
      } catch (netErr) {
        console.warn('Remote questions fetch failed, falling back to local bank', netErr);
      }

      // Fallback to local dynamic import if remote failed or returned empty
      if (!selected) {
        if (!questionsCacheRef.current) {
          const module = await import("../data/questions.json");
          questionsCacheRef.current = module.default || module;
        }
        let bank = questionsCacheRef.current;
        let pool = bank.filter((q) => q.category === catId);
        if (targetTopic) pool = pool.filter((q) => q.topic === targetTopic);
        if (diff && diff !== 'Mixed') pool = pool.filter((q) => (q.difficulty || '').toLowerCase() === diff.toLowerCase());
        if (pool.length < 5) {
          let relaxed = bank.filter((q) => q.category === catId);
          if (targetTopic) {
            const topicPool = relaxed.filter((q) => q.topic === targetTopic);
            if (topicPool.length >= 5) relaxed = topicPool;
          }
          if (relaxed.length >= 5) pool = relaxed;
        }
        if (pool.length === 0) pool = bank;
        const shuffled = [...pool].sort(() => 0.5 - Math.random());
        selected = shuffled.slice(0, Math.min(5, shuffled.length));
      }

      totalQuestionsRef.current += (selected || []).length;

      setQuestions(selected || []);
      setQIndex(0);
      setAnswered(null);
      setSelectedOption(null);
      setSessionResults([]);
      setStreak(0);
      setScreen("quiz");
    } catch (err) {
      console.error(err);
      setError("Failed to load questions.");
    } finally {
      setLoading(false);
    }
  }, [weakTopics]);

  const handleAnswer = useCallback((choice) => {
    const q = questions[qIndex];
    let isCorrect = false;
    if (q.type === "mcq") {
      isCorrect = choice.toUpperCase() === q.answer.charAt(0).toUpperCase();
      setSelectedOption(choice.toUpperCase());
      setAnswered(isCorrect ? "correct" : "wrong");
    } else {
      const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
      isCorrect = norm(choice).includes(norm(q.answer.split(" ")[0])) || norm(q.answer).includes(norm(choice));
      setAnswered(isCorrect ? "correct" : "wrong");
    }
    const newStreak = isCorrect ? streak + 1 : 0;
    setStreak(newStreak);
    const newResults = [...sessionResults, { q, correct: isCorrect, choice }];
    setSessionResults(newResults);
    setStats((prev) => {
      const newTotal = prev.total + 1;
      const newCorrect = prev.correct + (isCorrect ? 1 : 0);
      const topicKey = q.topic || selectedTopic;
      const ts = prev.topicStats[topicKey] || { total: 0, correct: 0 };
      const newTopicStats = { ...prev.topicStats, [topicKey]: { total: ts.total + 1, correct: ts.correct + (isCorrect ? 1 : 0) } };
      const newWeak = computeWeakTopics(newTopicStats);
      setWeakTopics(newWeak);
      const catStats = prev.byCategory[selectedCat] || { total: 0, correct: 0 };
      return { ...prev, total: newTotal, correct: newCorrect, byCategory: { ...prev.byCategory, [selectedCat]: { total: catStats.total + 1, correct: catStats.correct + (isCorrect ? 1 : 0) } }, topicStats: newTopicStats };
    });
  }, [questions, qIndex, streak, sessionResults, selectedTopic, selectedCat, computeWeakTopics]);

  const handleNext = useCallback(() => {
    if (qIndex < questions.length - 1) {
      setQIndex((i) => i + 1);
      setAnswered(null);
      setSelectedOption(null);
    } else {
      setScreen("summary");
    }
  }, [qIndex, questions.length]);

  const cat = CATEGORIES.find((c) => c.id === selectedCat);
  const overallPct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : null;

  if (showStudyPlan) {
    return (
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "1.5rem 1rem" }}>
        <StudyPlan stats={stats} weakTopics={weakTopics} onClose={() => setShowStudyPlan(false)} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "2rem 1rem", fontFamily: "var(--font-sans)" }}>
      
      {/* Header Section */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderBottom: "2px solid var(--color-vatican-gold)", paddingBottom: "1rem", marginBottom: "2rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
            <span style={{ fontSize: 28, color: "var(--color-vatican-gold)" }}>☩</span>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 26, color: "var(--color-vatican-blue)", letterSpacing: "0.5px" }}>
              Catholic QuizBot
            </div>
          </div>
          <div style={{ fontSize: 13, color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 500 }}>
            {totalQuestionsRef.current > 0 ? `${totalQuestionsRef.current}+ questions answered` : "Competition Readiness Engine"}
          </div>
        </div>
        
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {overallPct !== null && (
            <div style={{ textAlign: "center", padding: "8px 16px", background: "var(--color-vatican-blue)", color: "white", borderRadius: 8, boxShadow: "0 4px 12px rgba(0,40,85,0.15)" }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{overallPct}%</div>
              <div style={{ fontSize: 10, textTransform: "uppercase", opacity: 0.8 }}>accuracy</div>
            </div>
          )}
          <button onClick={() => setShowStudyPlan(true)} style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid var(--color-vatican-gold)", background: "var(--color-bg-card)", color: "var(--color-vatican-blue)", fontSize: 13, fontWeight: 600, cursor: "pointer", boxShadow: "0 2px 4px rgba(0,0,0,0.05)", transition: "all 0.2s" }}>
            📋 Study Plan
          </button>
          <button onClick={clearTopicsCache} title="Clear server topic ranking cache" style={{ padding: "8px 12px", borderRadius: 8, border: "1px dashed var(--color-vatican-gold)", background: "transparent", color: "var(--color-vatican-blue)", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            ♻️ Clear Topic Cache
          </button>
          {cacheClearedAt && (
            <div style={{ marginLeft: 8, fontSize: 12, color: "var(--color-vatican-gold)", fontWeight: 600 }}>Cache cleared</div>
          )}
        </div>
      </div>

      {weakTopics.length > 0 && screen === "home" && (
        <div style={{ background: "#FDF2F2", borderLeft: "4px solid var(--color-cardinal-red)", borderRadius: "0 8px 8px 0", padding: "12px 16px", marginBottom: 24, boxShadow: "0 2px 8px rgba(139,0,0,0.05)" }}>
          <span style={{ fontSize: 13, color: "var(--color-cardinal-red)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>🔥 Weak Spots Detected: </span>
          <span style={{ fontSize: 13, color: "var(--color-text-main)" }}>{weakTopics.slice(0, 3).join(", ")}{weakTopics.length > 3 ? ` +${weakTopics.length - 3} more` : ""}</span>
        </div>
      )}

      {/* Main Container */}
      {/* Main Container */}
<div className="animate-slide-up" style={{ background: "var(--color-bg-card)", borderRadius: 12, padding: "2.5rem", minHeight: 400, boxShadow: "0 20px 40px -10px rgba(0,0,0,0.15)", border: "1px solid var(--color-border-subtle)", backdropFilter: "blur(10px)" }}>

        {screen === "home" && (
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 18, color: "var(--color-vatican-blue)", marginBottom: 20, textAlign: "center" }}>
              Select a Discipline
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
              {CATEGORIES.map((c) => (
                <CategoryCard key={c.id} cat={c} stats={stats.byCategory[c.id]} onClick={() => { setSelectedCat(c.id); setScreen("topics"); }} />
              ))}
            </div>
          </div>
        )}

        {screen === "topics" && cat && (
          <div>
            <button onClick={() => setScreen("home")} style={{ background: "none", border: "none", color: "var(--color-text-muted)", cursor: "pointer", fontSize: 14, marginBottom: 24, padding: 0, fontWeight: 500 }}>← Return to Disciplines</button>
            <TopicSelector cat={cat} weakTopics={weakTopics} onSelect={(t) => { setSelectedTopic(t); setScreen("difficulty"); }} />
          </div>
        )}

        {screen === "difficulty" && cat && (
          <div>
            <button onClick={() => setScreen("topics")} style={{ background: "none", border: "none", color: "var(--color-text-muted)", cursor: "pointer", fontSize: 14, marginBottom: 24, padding: 0, fontWeight: 500 }}>← Return to Topics</button>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 20, color: "var(--color-vatican-blue)", marginBottom: 8, textAlign: "center" }}>
              Select Difficulty
            </div>
            <div style={{ fontSize: 14, color: "var(--color-text-muted)", marginBottom: 32, textAlign: "center" }}>
              {selectedTopic === "__drill__" ? "🔥 Drilling your weak spots" : `Topic: ${selectedTopic}`}
            </div>
            <DifficultySelector onSelect={(d) => { setDifficulty(d); fetchQuestions(selectedCat, selectedTopic, d); }} />
          </div>
        )}

        {loading && cat && <LoadingQuiz cat={cat} />}

        {error && (
          <div style={{ textAlign: "center", padding: "3rem 1rem" }}>
            <div style={{ fontSize: 14, color: "var(--color-cardinal-red)", marginBottom: 20, fontWeight: 500 }}>{error}</div>
            <button onClick={() => fetchQuestions(selectedCat, selectedTopic, difficulty)} style={{ padding: "12px 24px", borderRadius: 8, background: "var(--color-cardinal-red)", color: "#fff", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600 }}>Retry</button>
          </div>
        )}

        {screen === "quiz" && !loading && questions[qIndex] && cat && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div style={{ fontSize: 12, color: cat.color, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px" }}>{cat.label.split(",")[0]}</div>
              <div style={{ fontSize: 13, color: "var(--color-text-muted)", fontStyle: "italic" }}>{selectedTopic === "__drill__" ? "Drill Mode" : selectedTopic}</div>
            </div>
            {selectedTopic === "__drill__" && serverPickedDrillTopic && (
              <div style={{ textAlign: "center", marginTop: 8, fontSize: 13, color: "var(--color-vatican-gold)", fontWeight: 600 }}>
                Server-picked topic: {serverPickedDrillTopic}
              </div>
            )}
            <QuizQuestion
              q={questions[qIndex]}
              qIndex={qIndex}
              total={questions.length}
              cat={cat}
              onAnswer={handleAnswer}
              answered={answered}
              selectedOption={selectedOption}
              streak={streak}
            />
            {answered && (
  <button
    className="hover-glow animate-fade-in"
    onClick={handleNext}
    style={{ width: "100%", marginTop: 24, padding: "16px", borderRadius: 8, background: "var(--color-vatican-gold)", color: "var(--color-vatican-blue)", border: "none", fontWeight: 700, cursor: "pointer", fontSize: 16, transition: "background 0.2s" }}>
    {qIndex < questions.length - 1 ? "Next Question →" : "View Final Results"}
  </button>
)}
          </div>
        )}

        {screen === "summary" && cat && (
          <SessionSummary
            results={sessionResults}
            cat={cat}
            weakTopics={weakTopics}
            onRetry={() => fetchQuestions(selectedCat, selectedTopic, difficulty)}
            onHome={() => { setScreen("home"); setQuestions([]); }}
          />
        )}
      </div>

      <div style={{ textAlign: "center", marginTop: 32, fontSize: 12, color: "var(--color-text-muted)", opacity: 0.8 }}>
        Powered by local database · Verify theological questions against the CCC.
      </div>
    </div>
  );
}