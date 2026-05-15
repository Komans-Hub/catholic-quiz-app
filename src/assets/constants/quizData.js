export const CATEGORIES = [
  {
    id: "youth",
    label: "Youth & Current Affairs",
    icon: "🌍",
    color: "#005F73", // Deep Teal
    bg: "#EAF4F6",
    accent: "#0A9396",
    topics: ["Global News 2024–2025", "Youth Culture & Trends", "Climate & Environment", "Technology & AI", "Human Rights & Justice", "African Affairs", "Sports & Entertainment"],
  },
  {
    id: "catholic",
    label: "Catholic Doctrine, Bible & Marian Dogma",
    icon: "☩",
    color: "#8B0000", // Cardinal Red
    bg: "#F9EAEA",
    accent: "#BA1826",
    topics: ["Marian Dogmas", "The Bible & Scripture", "Sacraments", "Papal History & Encyclicals", "The Catechism", "Saints & Canonisation", "Liturgy & Worship", "Church Councils (Vatican I & II)", "Catholic Social Teaching"],
  },
  {
    id: "general",
    label: "Social, Educational & General Knowledge",
    icon: "🏛️",
    color: "#002855", // Marian Blue
    bg: "#E8EDF2",
    accent: "#003A7A",
    topics: ["World History", "Science & Technology", "Geography & Countries", "Notable Figures", "Literature & Arts", "Economics & Governance", "Health & Medicine"],
  },
];

export const SYSTEM_PROMPT = `You are a Catholic church quiz competition expert and educator with deep knowledge of Catholic doctrine, current affairs, Bible, Marian dogmas, and general knowledge. Generate high-quality, competition-style quiz questions. Always respond ONLY with valid JSON — no markdown, no preamble, no explanation outside the JSON.`;