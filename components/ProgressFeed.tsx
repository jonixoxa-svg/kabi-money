"use client";

import { useEffect, useRef, useState } from "react";

export default function ProgressFeed({
  status,
  searches,
  startedAt,
  onCancel,
}: {
  status: string;
  searches: string[];
  startedAt: number;
  onCancel: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  useEffect(() => {
    // Keep the newest query in view.
    feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "smooth" });
  }, [searches.length]);

  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-300 animate-pulse-ring" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-indigo-400" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900">Researching the markets…</h2>
            <p className="text-sm text-slate-500">{status}</p>
          </div>
        </div>
        <button
          onClick={onCancel}
          className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>

      <div className="mt-5 flex items-center gap-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <SearchIcon />
          <span className="font-semibold text-slate-700">{searches.length}</span> searches
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ClockIcon />
          {mins > 0 ? `${mins}m ` : ""}
          {secs}s elapsed
        </span>
      </div>

      <div
        ref={feedRef}
        className="feed-scroll mt-4 max-h-64 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50/70 p-3"
      >
        {searches.length === 0 ? (
          <p className="px-1 py-2 text-sm text-slate-400">Planning the first queries…</p>
        ) : (
          <ul className="space-y-1.5">
            {searches.map((q, i) => (
              <li
                key={`${i}-${q}`}
                className="flex animate-fade-in-up items-start gap-2 text-sm text-slate-700"
              >
                <span className="mt-0.5 shrink-0 font-mono text-[11px] text-slate-400">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <SearchIcon className="mt-0.5 shrink-0 text-indigo-300" />
                <span className="leading-snug">{q}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mt-4 text-xs text-slate-400">
        Deep, multi-source research takes a little patience — typically 1–3 minutes. Sources are
        gathered now and shown with every idea.
      </p>
    </div>
  );
}

function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M21 21l-4.3-4.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
