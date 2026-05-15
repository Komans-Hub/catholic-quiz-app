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

  // Fallback stages
  if (pool.length < n) {
    // try category-only
    if (category) {
      const catOnly = bank.filter((q) => q.category === category);
      if (catOnly.length >= n) pool = catOnly;
    }
  }

  if (pool.length === 0) pool = bank;

  const picked = sample(pool, Math.min(n, pool.length));
  res.json(picked);
});

app.listen(PORT, () => {
  console.log(`Questions server listening on http://localhost:${PORT}`);
});
