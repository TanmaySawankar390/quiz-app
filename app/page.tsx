"use client";

import { MouseEvent, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function StartPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onStart = async () => {
    setError(null);
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!valid) {
      setError("Enter a valid email address");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/quiz/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      if (!res.ok) {
        throw new Error("Failed to start quiz");
      }
      const data = await res.json();
      try {
        const session = {
          id: data.sessionId as string,
          email,
          startedAt: new Date().toISOString(),
          submittedAt: null as string | null,
          questions: data.questions as any[],
          durationMinutes: 30
        };
        localStorage.setItem(`quiz:session:${session.id}`, JSON.stringify(session));
        localStorage.setItem(`quiz:answers:${session.id}`, JSON.stringify({}));
      } catch {}
      router.push(`/quiz/${data.sessionId}`);
    } catch (e: any) {
      setError(e.message || "Failed to start quiz");
    } finally {
      setLoading(false);
    }
  };
  const onRipple = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--ripple-x", `${x}px`);
    e.currentTarget.style.setProperty("--ripple-y", `${y}px`);
  };
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onStart();
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:min-h-[70vh] flex items-center">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center w-full">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">Start Your Quiz</h1>
          <p className="text-gray-600 text-justify">
            Submit your email to begin a 15-question quiz. You have 30 minutes to complete it. Your answers will be summarized on a report page when you finish or when the timer ends.
          </p>
          <form className="space-y-3" onSubmit={onSubmit}>
            <label className="block text-sm font-medium">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm"
            />
            {error && <div className="text-red-600 text-sm">{error}</div>}
            <button
              onClick={onStart}
              onMouseDown={onRipple}
              disabled={loading}
              type="submit"
              className="btn-ripple inline-flex items-center justify-center rounded-lg bg-brand-600 px-5 py-2.5 text-white transition transform hover:scale-[1.03] hover:shadow-lg hover:bg-brand-700 disabled:opacity-50"
            >
              {loading ? "Starting..." : "Start Quiz"}
            </button>
            <div className="text-sm text-gray-600">
              <Link href="/leaderboard" className="hover:text-brand-700">View leaderboard</Link>
            </div>
          </form>
        </div>
        <div className="hidden md:block">
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 p-8 text-white shadow-xl">
            <div className="text-2xl font-semibold flex items-center gap-2">
              <span>15 Questions</span>
            </div>
            <div className="mt-2 text-white/90 flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="opacity-90">
                  <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="2" />
                  <path d="M12 7v6l4 2" stroke="white" strokeWidth="2" strokeLinecap="round" />
                </svg>
                30 minutes
              </span>
              <span className="inline-flex items-center gap-1">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="opacity-90">
                  <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Instant report
              </span>
            </div>
            <div className="mt-6 grid grid-cols-5 gap-2">
              {Array.from({ length: 15 }).map((_, i) => (
                <div key={i} className="h-14 rounded-lg bg-white/15 flex items-center justify-center text-sm font-semibold animate-fade-in-up" style={{ animationDelay: `${i * 20}ms` }}>
                  {i + 1}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
