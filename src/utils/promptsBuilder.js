import { CATEGORIES } from "../assets/constants/quizData";

export function buildPrompt(category, topic, difficulty, count = 5) {
  const cat = CATEGORIES.find((c) => c.id === category);
  return `Generate ${count} unique competition-style quiz questions for a Catholic church quiz competition.
Category: "${cat?.label}"
Topic: "${topic}"
Difficulty: ${difficulty}

Return ONLY a JSON array of ${count} objects. Each object must have exactly these fields:
{
  "id": "unique string",
  "question": "the full question text",
  "type": "mcq" or "direct",
  "options": ["A. ...", "B. ...", "C. ...", "D. ..."] (for mcq) or null (for direct),
  "answer": "the correct option letter (A/B/C/D) for mcq, or the direct answer string",
  "explanation": "2-3 sentence explanation of the answer",
  "difficulty": "${difficulty}",
  "hot": true or false (true if commonly tested in competitions),
  "category": "${category}",
  "topic": "${topic}"
}
Make questions varied, factually accurate, and appropriately challenging. For mcq, all 4 options must be plausible. For direct answers, accept common variations. Return ONLY the JSON array, nothing else.`;
}