"use client";
import type { QuizSession } from "@/lib/types";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function ReportPage() {
  const params = useParams<{ id: string }>();
  const [session, setSession] = useState<QuizSession | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [notFound, setNotFound] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const id = params.id;
    async function load() {
      let s: QuizSession | null = null;
      try {
        const r = await fetch(`/api/quiz/session?id=${id}`, { cache: "no-store" });
        if (r.ok) s = (await r.json()) as QuizSession;
      } catch {}
      if (!s) {
        try {
          const raw = localStorage.getItem(`quiz:session:${id}`);
          if (raw) s = JSON.parse(raw) as QuizSession;
        } catch {}
      }
      if (!s) {
        setNotFound(true);
        return;
      }
      setSession(s);
      try {
        const aRaw = localStorage.getItem(`quiz:answers:${s.id}`);
        if (aRaw) setAnswers(JSON.parse(aRaw));
      } catch {}
    }
    load();
  }, [params.id]);

  if (!session) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="rounded-xl border bg-white p-6">
          {notFound ? "Session not found" : "Loading..."}
        </div>
      </div>
    );
  }
  const total = session.questions.length;
  const score = session.score ?? session.questions.reduce((acc, q) => acc + ((answers[q.id] === q.correctAnswer) ? 1 : 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-6 py-6 space-y-6">
      <div className="flex justify-end">
        <a href="/" className="rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700">Take a new test</a>
      </div>
      <div className="rounded-xl border bg-white p-2 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xl font-semibold">Quiz Report</div>
            <div className="text-sm text-gray-600">{session.email}</div>
          </div>
          <div className="text-right">
            <div className="text-xl sm:text-2xl font-bold">{score}/{total}</div>
            <div className="text-sm text-gray-600">Correct answers</div>
          </div>
        </div>
      </div>
      <div className="space-y-3">
        {session.questions.map((q, i) => {
          const user = (session.answers ?? answers)[q.id];
          const correct = q.correctAnswer;
          const ok = user === correct;
          const isOpen = !!open[q.id];
          return (
            <div key={q.id} className="rounded-xl border bg-white">
              <button
                onClick={() => setOpen((m) => ({ ...m, [q.id]: !m[q.id] }))}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50 rounded-t-xl"
                aria-expanded={isOpen}
              >
                <div className="text-sm sm:text-base font-semibold">Q{i + 1}. {q.prompt}</div>
                <div className="flex items-center gap-2">
                  <span className={["px-2 py-1 rounded text-xs font-medium", user ? (ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700") : "bg-gray-100 text-gray-700"].join(" ")}>
                    {user ? (ok ? "Correct" : "Incorrect") : "No answer"}
                  </span>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    className={["transition-transform", isOpen ? "rotate-180" : "rotate-0"].join(" ")}
                  >
                    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </button>
              {isOpen && (
                <div className="px-4 pb-4 animate-fade-in">
                  <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-lg border p-3">
                      <div className="text-sm text-gray-600">Your Answer</div>
                      <div className={["mt-1 font-medium", ok ? "text-green-700" : "text-red-700"].join(" ")}>
                        {user ?? "No answer"}
                      </div>
                    </div>
                    <div className="rounded-lg border p-3">
                      <div className="text-sm text-gray-600">Correct Answer</div>
                      <div className="mt-1 font-medium text-gray-900">{correct}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
