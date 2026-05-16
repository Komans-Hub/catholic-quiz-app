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

function sampleWithPadding(array, n) {
  if (!Array.isArray(array) || array.length === 0) return [];
  // If enough items, sample without replacement
  if (array.length >= n) return sample(array, n);
  // Otherwise, take all shuffled items and pad by sampling with replacement
  const picked = sample(array, array.length);
  while (picked.length < n) {
    const idx = Math.floor(Math.random() * array.length);
    picked.push(array[idx]);
  }
  // Final shuffle to mix duplicates
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked;
}

// Simple string -> uint32 hash
function hashStringToSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

// Mulberry32 PRNG for deterministic sequences
function mulberry32(seed) {
  let t = seed >>> 0;
  return function() {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Shuffle with optional RNG and rounds
function shuffleInPlace(arr, rng = Math.random, rounds = 1) {
  for (let r = 0; r < Math.max(1, rounds); r++) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
}

// Replace sample and sampleWithPadding usages to accept rng and rounds
function sampleWithOptions(array, n, rng = Math.random, rounds = 1) {
  if (!Array.isArray(array) || array.length === 0) return [];
  const copy = [...array];
  shuffleInPlace(copy, rng, rounds);
  if (copy.length >= n) return copy.slice(0, n);
  // pad with replacement using rng
  const picked = [...copy];
  while (picked.length < n) {
    const idx = Math.floor(rng() * array.length);
    picked.push(array[idx]);
  }
  shuffleInPlace(picked, rng, rounds);
  return picked;
}

app.get('/questions', (req, res) => {
  const { category, topic, difficulty, limit } = req.query;
  const bank = readBank();
  let pool = bank;

  if (category) pool = pool.filter((q) => q.category === category);
  if (topic) pool = pool.filter((q) => q.topic === topic);
  if (difficulty && difficulty !== 'Mixed') pool = pool.filter((q) => (q.difficulty || '').toLowerCase() === difficulty.toLowerCase());
  const n = parseInt(limit, 10) || 10;
  const rounds = Math.max(1, parseInt(req.query.shuffleRounds, 10) || 1);
  const seedParam = req.query.seed;
  let rng = Math.random;
  if (typeof seedParam !== 'undefined') {
    const seed = hashStringToSeed(String(seedParam));
    rng = mulberry32(seed);
  }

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

  // Otherwise do sampling (pad to requested n with repeats if necessary)
  const picked = sampleWithOptions(pool, n, rng, rounds);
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
