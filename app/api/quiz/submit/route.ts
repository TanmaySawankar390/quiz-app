import { NextResponse } from "next/server";
import { saveSession, submitAnswers, getSession } from "@/lib/store";
import type { QuizSession } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const sessionId = typeof body?.sessionId === "string" ? body.sessionId : "";
    const answers = typeof body?.answers === "object" && body.answers ? body.answers : {};
    const snapshot = body?.sessionSnapshot as QuizSession | undefined;
    if (!sessionId) return NextResponse.json({ error: "missing_session" }, { status: 400 });
    let existing = await getSession(sessionId);
    let score: number, submittedAt: string;
    if (existing) {
      const res = await submitAnswers(sessionId, answers);
      score = res.score;
      submittedAt = res.submittedAt;
    } else if (snapshot && Array.isArray(snapshot.questions)) {
      score = 0;
      for (const q of snapshot.questions) {
        const a = answers[q.id];
        if (a && a === q.correctAnswer) score += 1;
      }
      submittedAt = new Date().toISOString();
      await saveSession({
        ...snapshot,
        id: sessionId,
        answers,
        score,
        submittedAt
      });
    } else {
      return NextResponse.json({ error: "session_not_found" }, { status: 404 });
    }
    return NextResponse.json({ score, submittedAt });
  } catch {
    return NextResponse.json({ error: "unexpected_error" }, { status: 500 });
  }
}
