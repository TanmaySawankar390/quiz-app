"use client";

export default function OverviewPanel({
  count,
  currentIndex,
  visited,
  attempted,
  onJump
}: {
  count: number;
  currentIndex: number;
  visited: boolean[];
  attempted: boolean[];
  onJump: (i: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-medium">Overview</div>
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: count }).map((_, i) => {
          const isCurrent = i === currentIndex;
          const isVisited = visited[i];
          const isAttempted = attempted[i];
          return (
            <button
              key={i}
              onClick={() => onJump(i)}
              className={[
                "h-12 w-14 rounded-lg border text-base font-semibold flex items-center justify-center",
                isCurrent ? "border-brand-700 ring-2 ring-brand-300" : "border-gray-300",
                isAttempted ? "bg-brand-600 text-white" : isVisited ? "bg-gray-200" : "bg-white"
              ].join(" ")}
              aria-label={`Question ${i + 1}`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-3 text-xs text-gray-600">
        <div className="inline-flex items-center gap-1">
          <div className="h-3 w-3 rounded bg-brand-600"></div> Attempted
        </div>
        <div className="inline-flex items-center gap-1">
          <div className="h-3 w-3 rounded bg-gray-200"></div> Visited
        </div>
        <div className="inline-flex items-center gap-1">
          <div className="h-3 w-3 rounded border border-gray-300 bg-white"></div> Not visited
        </div>
      </div>
    </div>
  );
}
