import { NextResponse } from "next/server";
import { listSubmittedSessions } from "@/lib/store";

export async function GET() {
  try {
    const sessions = await listSubmittedSessions();
    const entries = sessions.map((s) => ({
      id: s.id,
      email: s.email,
      score: s.score ?? 0,
      submittedAt: s.submittedAt
    }));
    return NextResponse.json(entries);
  } catch {
    return NextResponse.json({ error: "unexpected_error" }, { status: 500 });
  }
}

