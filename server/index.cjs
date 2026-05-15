const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const DATA_PATH = path.join(__dirname, 'data', 'questions.json');

function readBank() {
  try {
    const raw = fs.readFileSync(DATA_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read question bank:', err);
    return [];
  }
}

function sample(array, n) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

app.get('/questions', (req, res) => {
  const { category, topic, difficulty, limit } = req.query;
  const bank = readBank();
  let pool = bank;

  if (category) pool = pool.filter((q) => q.category === category);
  if (topic) pool = pool.filter((q) => q.topic === topic);
  if (difficulty && difficulty !== 'Mixed') pool = pool.filter((q) => (q.difficulty || '').toLowerCase() === difficulty.toLowerCase());
  const n = parseInt(limit, 10) || 5;

  // Fallback stages for sampling
  if (pool.length < n) {
    if (category) {
      const catOnly = bank.filter((q) => q.category === category);
      if (catOnly.length >= n) pool = catOnly;
    }
  }

  if (pool.length === 0) pool = bank;

  // Support paging: if page or pageSize provided, return deterministic slice
  const page = parseInt(req.query.page, 10);
  const pageSize = parseInt(req.query.pageSize, 10);
  if (!isNaN(page) || !isNaN(pageSize)) {
    const p = isNaN(page) ? 1 : Math.max(1, page);
    const ps = isNaN(pageSize) ? n : Math.max(1, pageSize);
    const total = pool.length;
    // Stable sort by id (if available) to make paging deterministic
    const ordered = [...pool].sort((a, b) => (a.id || '').localeCompare(b.id || ''));
    const start = (p - 1) * ps;
    const items = ordered.slice(start, start + ps);
    return res.json({ items, total, page: p, pageSize: ps });
  }

  // Otherwise do sampling
  const picked = sample(pool, Math.min(n, pool.length));
  return res.json({ items: picked, total: pool.length, page: 1, pageSize: picked.length });
});


// Topics ranking: by average difficulty and hot-question ratio
app.get('/topics/ranking', (req, res) => {
  const { category, limit } = req.query;
  const bank = readBank();
  let pool = bank;
  if (category) pool = pool.filter((q) => q.category === category);

  const difficultyScore = (d) => {
    if (!d) return 2;
    const s = String(d).toLowerCase();
    if (s.includes('easy')) return 1;
    if (s.includes('medium')) return 2;
    if (s.includes('hard')) return 3;
    return 2;
  };

  const topics = {};
  pool.forEach((q) => {
    const t = q.topic || 'General';
    if (!topics[t]) topics[t] = { topic: t, total: 0, hot: 0, difficultySum: 0 };
    topics[t].total += 1;
    topics[t].hot += q.hot ? 1 : 0;
    topics[t].difficultySum += difficultyScore(q.difficulty);
  });

  const arr = Object.values(topics).map((t) => {
    const avgDifficulty = t.difficultySum / t.total;
    const hotRatio = t.hot / t.total;
    const score = avgDifficulty * (1 + hotRatio); // higher if harder and more hot questions
    return { topic: t.topic, total: t.total, hot: t.hot, avgDifficulty: Number(avgDifficulty.toFixed(2)), hotRatio: Number(hotRatio.toFixed(2)), score: Number(score.toFixed(3)) };
  });

  const lim = parseInt(limit, 10) || arr.length;
  arr.sort((a, b) => b.score - a.score);
  res.json({ topics: arr.slice(0, lim), totalTopics: arr.length });
});

app.listen(PORT, () => {
  console.log(`Questions server listening on http://localhost:${PORT}`);
});
