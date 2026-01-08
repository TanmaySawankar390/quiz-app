"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Entry = {
  id: string;
  email: string;
  score: number;
  submittedAt: string | null;
};

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const r = await fetch("/api/leaderboard", { cache: "no-store" });
        if (!r.ok) throw new Error("Failed to load leaderboard");
        const data = (await r.json()) as Entry[];
        setEntries(data);
      } catch (e: any) {
        setError(e.message || "Failed to load leaderboard");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-6 py-6 space-y-6">
      <div className="rounded-xl border bg-white p-6">
        <div className="flex items-center justify-between">
          <div className="text-lg font-semibold">Leaderboard</div>
          <Link href="/" className="border  p-2 rounded-lg text-white bg-[#246ed4]">Take a new test</Link>
        </div>
      </div>
      <div className="rounded-xl border bg-white">
        {loading ? (
          <div className="p-6">Loading...</div>
        ) : error ? (
          <div className="p-6 text-red-700">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Rank</th>
                  <th className="px-4 py-3 text-left font-semibold">Email</th>
                  <th className="px-4 py-3 text-left font-semibold">Score</th>
                  <th className="px-4 py-3 text-left font-semibold">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {entries.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-gray-600">No entries yet</td>
                  </tr>
                ) : (
                  entries.map((e, i) => (
                    <tr key={e.id} className={i % 2 ? "bg-white" : "bg-gray-50"}>
                      <td className="px-4 py-3">{i + 1}</td>
                      <td className="px-4 py-3">{e.email}</td>
                      <td className="px-4 py-3">{e.score}</td>
                      <td className="px-4 py-3">{e.submittedAt ? new Date(e.submittedAt).toLocaleString() : "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
