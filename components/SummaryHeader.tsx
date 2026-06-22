import type { ResearchResult } from "@/lib/types";

function fmt(n: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(n);
  } catch {
    return `${Math.round(n).toLocaleString()} ${currency}`;
  }
}

export default function SummaryHeader({
  result,
  searches,
}: {
  result: ResearchResult;
  searches: number;
}) {
  const budget = result.budget || 0;
  const allocated = result.totalAllocated || 0;
  const reserve = result.reserve ?? Math.max(budget - allocated, 0);
  const pct = budget > 0 ? Math.min(100, Math.round((allocated / budget) * 100)) : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Today&apos;s research</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            As of {result.asOf} · {result.opportunities?.length ?? 0} ideas · {searches} web searches
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600 ring-1 ring-emerald-100">
          Ideas to evaluate — not signals
        </span>
      </div>

      {/* Allocation bar */}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <Stat label="Budget" value={fmt(budget, result.currency)} tone="slate" />
        <Stat label="Suggested allocation" value={fmt(allocated, result.currency)} tone="indigo" />
        <Stat label="Keep in reserve" value={fmt(reserve, result.currency)} tone="emerald" />
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex justify-between text-xs text-slate-500">
          <span>Allocated {pct}% of budget</span>
          <span>{100 - pct}% reserve</span>
        </div>
        <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div className="bg-indigo-300" style={{ width: `${pct}%` }} />
          <div className="bg-emerald-300" style={{ width: `${100 - pct}%` }} />
        </div>
      </div>

      {/* Macro */}
      {result.macroSummary && (
        <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Macro backdrop
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{result.macroSummary}</p>
        </div>
      )}

      {/* Honesty notes */}
      {result.marketUncertaintyNote && (
        <p className="mt-4 text-sm text-slate-600">
          <span aria-hidden="true">⚠️ </span>
          {result.marketUncertaintyNote}
        </p>
      )}
      {result.staleDataFlag && result.staleDataFlag.trim() && (
        <p className="mt-3 rounded-lg bg-amber-50/80 px-3 py-2 text-sm text-amber-700 ring-1 ring-amber-100">
          <span className="font-semibold">Data caveat: </span>
          {result.staleDataFlag}
        </p>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "slate" | "indigo" | "emerald";
}) {
  const toneMap = {
    slate: "text-slate-700",
    indigo: "text-indigo-600",
    emerald: "text-emerald-600",
  } as const;
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-4 py-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`mt-0.5 text-xl font-semibold ${toneMap[tone]}`}>{value}</div>
    </div>
  );
}
