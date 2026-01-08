"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Timer from "@/components/Timer";
import OverviewPanel from "@/components/OverviewPanel";
import QuestionCard from "@/components/QuestionCard";
import type { QuizSession } from "@/lib/types";

export default function QuizPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [session, setSession] = useState<QuizSession | null>(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [visited, setVisited] = useState<boolean[]>(Array(15).fill(false));
  const [attempted, setAttempted] = useState<boolean[]>(Array(15).fill(false));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const id = params.id;
    async function load() {
      let data: QuizSession | null = null;
      try {
        const r = await fetch(`/api/quiz/session?id=${id}`, { cache: "no-store" });
        if (r.ok) {
          data = (await r.json()) as QuizSession;
        }
      } catch {}
      if (!data) {
        try {
          const raw = localStorage.getItem(`quiz:session:${id}`);
          if (raw) data = JSON.parse(raw) as QuizSession;
        } catch {}
      }
      if (!data) {
        setError("Failed to load session");
        return;
      }
      setSession(data);
      try {
        localStorage.setItem(`quiz:session:${data.id}`, JSON.stringify(data));
      } catch {}
      setVisited((v) => {
        const nv = [...v];
        nv[0] = true;
        return nv;
      });
      setAttempted(Array(data.questions.length).fill(false));
    }
    load();
  }, [params.id]);

  const count = useMemo(() => session?.questions.length ?? 0, [session]);

  const onSelect = (value: string) => {
    if (!session) return;
    const q = session.questions[current];
    setAnswers((a) => {
      const na = { ...a, [q.id]: value };
      try {
        localStorage.setItem(`quiz:answers:${session.id}`, JSON.stringify(na));
      } catch {}
      return na;
    });
    setAttempted((at) => {
      const n = [...at];
      n[current] = true;
      return n;
    });
  };

  const jump = (i: number) => {
    if (!session) return;
    setCurrent(i);
    setVisited((v) => {
      const nv = [...v];
      nv[i] = true;
      return nv;
    });
  };

  const next = () => jump(Math.min(current + 1, Math.max(0, count - 1)));
  const prev = () => jump(Math.max(current - 1, 0));
  const allAttempted = useMemo(() => {
    if (!session) return false;
    const c = session.questions.length;
    return attempted.slice(0, c).every(Boolean);
  }, [attempted, session]);

  const onExpire = () => {
    handleSubmit();
  };

  const handleSubmit = async () => {
    if (!session || submitting) return;
    setSubmitting(true);
    try {
      try {
        localStorage.setItem(`quiz:answers:${session.id}`, JSON.stringify(answers));
      } catch {}
      const r = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.id, answers, sessionSnapshot: session })
      });
      if (!r.ok) throw new Error("Failed to submit");
      router.push(`/report/${session.id}`);
    } catch (e: any) {
      setError(e.message || "Submission failed");
    } finally {
      setSubmitting(false);
      setConfirmOpen(false);
    }
  };

  if (!session) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="rounded-xl border bg-white p-6">
          Loading...
        </div>
      </div>
    );
  }

  const q = session.questions[current];
  const selected = answers[q.id] ?? null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="text-sm text-gray-600 truncate">Email: {session.email}</div>
        <Timer minutes={session.durationMinutes} onExpire={onExpire} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-xl border bg-white p-6">
            <div className="flex flex-col min-h-[450px]">
              <div key={q.id} className="animate-fade-scale">
                <QuestionCard
                  index={current}
                  prompt={q.prompt}
                  choices={q.choices}
                  selected={selected}
                  onSelect={onSelect}
                />
              </div>
              <div className="mt-auto flex items-center justify-between pt-6">
              <div className="flex items-center gap-2">
                <button onClick={prev} className="btn-ripple rounded-lg border text-sm sm:text-base sm:px-4 px-2 py-2 hover:bg-gray-50">
                  Prev
                </button>
                <button
                  onClick={() => {
                    if (!session) return;
                    const qq = session.questions[current];
                    setAnswers((a) => {
                      const na = { ...a };
                      delete na[qq.id];
                      try {
                        localStorage.setItem(`quiz:answers:${session.id}`, JSON.stringify(na));
                      } catch {}
                      return na;
                    });
                    setAttempted((at) => {
                      const n = [...at];
                      n[current] = false;
                      return n;
                    });
                  }}
                  className="btn-ripple rounded-lg border text-sm sm:text-base sm:px-4 px-2 py-2 hover:bg-gray-50"
                >
                  Clear
                </button>
                <button
                  onClick={next}
                  disabled={current >= Math.max(0, count - 1)}
                  className="btn-ripple rounded-lg bg-brand-600 text-white text-sm sm:text-base sm:px-4 px-2 py-2 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
                
              </div>
              <button
                onClick={() => setConfirmOpen(true)}
                disabled={submitting}
                className={[
                  "btn-ripple rounded-lg text-sm sm:text-base sm:px-4 px-2 py-2 text-white disabled:opacity-50",
                  allAttempted ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"
                ].join(" ")}
              >
                {submitting ? "Submitting..." : "Submit"}
              </button>
              </div>
            </div>
            {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
            {confirmOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 animate-fade-in">
                <div className="rounded-xl bg-white p-6 shadow-xl w-[90%] max-w-md">
                  <div className="text-lg font-semibold">Submit Quiz</div>
                  <div className="mt-2 text-sm text-gray-700">
                    {allAttempted
                      ? "You have attempted all questions. Are you sure you want to submit?"
                      : "Some questions are not attempted. Are you sure you want to submit?"}
                  </div>
                  <div className="mt-4 flex items-center justify-end gap-2">
                    <button
                      onClick={() => setConfirmOpen(false)}
                      className="rounded-lg border px-4 py-2 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmit}
                      className="rounded-lg bg-brand-600 px-4 py-2 text-white hover:bg-brand-700"
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="lg:col-span-1">
          <div className="rounded-xl border bg-white p-6">
            <OverviewPanel
              count={count}
              currentIndex={current}
              visited={visited}
              attempted={attempted}
              onJump={jump}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
