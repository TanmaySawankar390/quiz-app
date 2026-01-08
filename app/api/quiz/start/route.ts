import { NextResponse } from "next/server";
import { fetchTrivia } from "@/lib/opentdb";
import type { QuizSession } from "@/lib/types";
import { saveSession } from "@/lib/store";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!valid) return NextResponse.json({ error: "invalid_email" }, { status: 400 });
    const questions = await fetchTrivia(15);
    const sessionId = randomUUID();
    const session: QuizSession = {
      id: sessionId,
      email,
      startedAt: new Date().toISOString(),
      submittedAt: null,
      questions,
      durationMinutes: 30
    };
    await saveSession(session);
    return NextResponse.json({ sessionId, questions });
  } catch {
    return NextResponse.json({ error: "unexpected_error" }, { status: 500 });
  }
}

