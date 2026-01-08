"use client";

import { useEffect, useRef, useState } from "react";

export default function Timer({
  minutes,
  onExpire
}: {
  minutes: number;
  onExpire: () => void;
}) {
  const total = minutes * 60;
  const [remaining, setRemaining] = useState(total);
  const expired = useRef(false);

  useEffect(() => {
    const id = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1 && !expired.current) {
          expired.current = true;
          onExpire();
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [onExpire]);

  const m = Math.max(0, Math.floor(remaining / 60));
  const s = Math.max(0, remaining % 60);
  const str = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  const pct = Math.max(0, Math.min(100, Math.round((remaining / total) * 100)));

  return (
    <div className="flex items-center gap-3">
      <div className="w-16 sm:w-32">
        <div className="h-2 rounded bg-gray-200">
          <div className="h-2 rounded bg-brand-600 " style={{ width: `${pct}%` }}></div>
        </div>
      </div>
      <div className="inline-flex items-center gap-1 font-mono text-sm">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <path d="M12 7v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        {str}
      </div>
    </div>
  );
}
