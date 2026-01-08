import he from "he";
import type { ApiQuestion, QuizQuestion } from "./types";
import { randomUUID } from "crypto";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function tryFetch(url: string) {
  try {
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) return null;
    const json = await r.json().catch(() => null);
    return json;
  } catch {
    return null;
  }
}

export async function fetchTrivia(amount: number): Promise<QuizQuestion[]> {
  const bad = await tryFetch(`https://opentdb.com/apLphp?amount=${amount}`);
  const src = bad && Array.isArray(bad.results) ? bad : await tryFetch(`https://opentdb.com/api.php?amount=${amount}`);
  const results: ApiQuestion[] = src && Array.isArray(src.results) ? src.results : [];
  const mapped: QuizQuestion[] = results.map((q) => {
    const prompt = he.decode(q.question);
    const correct = he.decode(q.correct_answer);
    const choices = shuffle([correct, ...q.incorrect_answers.map((x) => he.decode(x))]);
    return {
      id: randomUUID(),
      prompt,
      choices,
      correctAnswer: correct
    };
  });
  return mapped;
}

