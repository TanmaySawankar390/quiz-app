import type { QuizSession } from "./types";
import { getSupabaseServerClient } from "./supabaseServer";

type MemoryStore = {
  sessions: Map<string, QuizSession>;
};

function getMemoryStore(): MemoryStore {
  const g = globalThis as any;
  if (!g.__QUIZ_STORE__) {
    g.__QUIZ_STORE__ = { sessions: new Map<string, QuizSession>() };
  }
  return g.__QUIZ_STORE__ as MemoryStore;
}

export async function saveSession(session: QuizSession): Promise<void> {
  const client = getSupabaseServerClient();
  if (client) {
    const { error } = await client.from("quiz_sessions").upsert({
      id: session.id,
      email: session.email,
      started_at: session.startedAt,
      submitted_at: session.submittedAt ?? null,
      questions: session.questions,
      answers: session.answers ?? null,
      score: session.score ?? null,
      duration_minutes: session.durationMinutes
    }, { onConflict: "id" });
    if (!error) return;
  }
  const mem = getMemoryStore();
  mem.sessions.set(session.id, session);
}

export async function getSession(id: string): Promise<QuizSession | null> {
  const client = getSupabaseServerClient();
  if (client) {
    const { data, error } = await client.from("quiz_sessions").select("*").eq("id", id).maybeSingle();
    if (!error && data) {
      return {
        id: data.id,
        email: data.email,
        startedAt: data.started_at,
        submittedAt: data.submitted_at,
        questions: data.questions,
        answers: data.answers ?? undefined,
        score: data.score ?? undefined,
        durationMinutes: data.duration_minutes
      };
    }
  }
  const mem = getMemoryStore();
  return mem.sessions.get(id) ?? null;
}

export async function submitAnswers(
  sessionId: string,
  answers: Record<string, string>
): Promise<{ score: number; submittedAt: string }> {
  const session = await getSession(sessionId);
  if (!session) throw new Error("Session not found");
  let score = 0;
  for (const q of session.questions) {
    const a = answers[q.id];
    if (a && a === q.correctAnswer) score += 1;
  }
  const submittedAt = new Date().toISOString();
  const client = getSupabaseServerClient();
  if (client) {
    const { error } = await client
      .from("quiz_sessions")
      .update({ answers, submitted_at: submittedAt, score })
      .eq("id", sessionId);
    if (!error) return { score, submittedAt };
  }
  const mem = getMemoryStore();
  mem.sessions.set(sessionId, {
    ...session,
    answers,
    score,
    submittedAt
  });
  return { score, submittedAt };
}

export async function listSubmittedSessions(): Promise<QuizSession[]> {
  const client = getSupabaseServerClient();
  if (client) {
    const { data, error } = await client
      .from("quiz_sessions")
      .select("*")
      .not("submitted_at", "is", null)
      .order("score", { ascending: false })
      .order("submitted_at", { ascending: true });
    if (!error && data) {
      return data.map((d: any) => ({
        id: d.id,
        email: d.email,
        startedAt: d.started_at,
        submittedAt: d.submitted_at,
        questions: d.questions,
        answers: d.answers ?? undefined,
        score: d.score ?? undefined,
        durationMinutes: d.duration_minutes
      }));
    }
  }
  const mem = getMemoryStore();
  return Array.from(mem.sessions.values())
    .filter((s) => !!s.submittedAt)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
}
