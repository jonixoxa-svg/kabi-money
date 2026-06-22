import type { Opportunity } from "@/lib/types";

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

const RISK_STYLES: Record<string, string> = {
  Low: "bg-emerald-50 text-emerald-600",
  Med: "bg-amber-50 text-amber-600",
  High: "bg-rose-50 text-rose-500",
};

function confidenceTone(pct: number) {
  if (pct >= 75) return { text: "text-emerald-600", bg: "bg-emerald-50/70", ring: "ring-emerald-100" };
  if (pct >= 55) return { text: "text-amber-600", bg: "bg-amber-50/70", ring: "ring-amber-100" };
  return { text: "text-rose-500", bg: "bg-rose-50/70", ring: "ring-rose-100" };
}

export default function OpportunityCard({
  opp,
  currency,
}: {
  opp: Opportunity;
  currency: string;
}) {
  const riskStyle = RISK_STYLES[opp.riskLevel] ?? RISK_STYLES.Med;
  const conf = Math.max(0, Math.min(100, Math.round(opp.confidencePct ?? 0)));
  const tone = confidenceTone(conf);

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-500 ring-1 ring-indigo-100">
              {opp.rank}
            </span>
            <div>
              <h3 className="text-base font-semibold leading-tight text-slate-900">
                {opp.asset}{" "}
                <span className="font-mono text-sm font-medium text-slate-400">{opp.ticker}</span>
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <Tag>{opp.assetClass}</Tag>
                {opp.region && <Tag>{opp.region}</Tag>}
                <span className={`rounded-md px-1.5 py-0.5 text-xs font-medium ${riskStyle}`}>
                  {opp.riskLevel} risk
                </span>
              </div>
            </div>
          </div>
          <div
            className={`shrink-0 rounded-xl px-3 py-2 text-center ring-1 ${tone.bg} ${tone.ring}`}
          >
            <div className={`text-xl font-semibold leading-none ${tone.text}`}>{conf}%</div>
            <div className="mt-1 text-[10px] font-medium uppercase tracking-wide text-slate-500">
              Confidence
            </div>
          </div>
        </div>

        {/* Thesis */}
        <p className="mt-4 text-sm leading-relaxed text-slate-700">{opp.thesis}</p>

        {/* Position sizing */}
        <div className="mt-4 flex flex-wrap items-stretch gap-3">
          <div className="flex-1 rounded-xl border border-indigo-100 bg-indigo-50/40 px-4 py-3">
            <div className="text-xs text-indigo-400">Suggested allocation</div>
            <div className="mt-0.5 text-lg font-semibold text-indigo-600">
              {opp.positionSizePct}% of budget
            </div>
            <div className="text-xs text-indigo-400">≈ {fmt(opp.positionSizeAmount, currency)}</div>
          </div>
          <div className="flex-1 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
            <div className="text-xs text-slate-500">
              Illustrative entry{" "}
              <span className="font-normal italic text-slate-400">(not a call)</span>
            </div>
            <div className="mt-0.5 text-sm font-medium text-slate-800">{opp.entryZone}</div>
            <div className="mt-1 text-xs text-slate-500">
              Stop idea: <span className="text-slate-700">{opp.stopIdea}</span>
            </div>
          </div>
        </div>

        {/* Risk + invalidation */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Callout tone="rose" label="Biggest risk">
            {opp.biggestRisk}
          </Callout>
          <Callout tone="slate" label={`The "I was wrong" signal`}>
            {opp.invalidationSignal}
          </Callout>
        </div>

        {/* Catalysts + sentiment */}
        {(opp.catalysts || opp.sentiment) && (
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            {opp.catalysts && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Upcoming catalysts
                </div>
                <p className="mt-1 text-slate-700">{opp.catalysts}</p>
              </div>
            )}
            {opp.sentiment && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Sentiment
                </div>
                <p className="mt-1 text-slate-700">{opp.sentiment}</p>
              </div>
            )}
          </div>
        )}

        {opp.dataFreshness && (
          <p className="mt-4 text-xs text-slate-400">
            <span className="font-medium text-slate-500">Data freshness: </span>
            {opp.dataFreshness}
          </p>
        )}
      </div>

      {/* Expandable sources & reasoning */}
      <details className="group border-t border-slate-100 bg-slate-50/50">
        <summary className="flex items-center justify-between px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:px-6">
          <span className="inline-flex items-center gap-2">
            <DocIcon />
            Sources &amp; reasoning
            {opp.supportingData?.length > 0 && (
              <span className="rounded-full bg-slate-200 px-1.5 text-xs text-slate-600">
                {opp.supportingData.length}
              </span>
            )}
          </span>
          <ChevronIcon />
        </summary>
        <div className="space-y-4 px-5 pb-5 pt-1 sm:px-6">
          {opp.supportingData?.length > 0 && (
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Key data points
              </h4>
              <ul className="space-y-2.5">
                {opp.supportingData.map((s, i) => (
                  <li key={i} className="text-sm text-slate-700">
                    <span>{s.point}</span>{" "}
                    {s.sourceUrl ? (
                      <a
                        href={s.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-indigo-600 underline decoration-indigo-200 underline-offset-2 hover:decoration-indigo-500"
                      >
                        {s.sourceTitle || "source"}
                        <ExternalIcon />
                      </a>
                    ) : (
                      s.sourceTitle && <span className="text-slate-400">({s.sourceTitle})</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {opp.reasoning && (
            <div>
              <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Full reasoning
              </h4>
              <p className="text-sm leading-relaxed text-slate-700">{opp.reasoning}</p>
            </div>
          )}
        </div>
      </details>
    </article>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium capitalize text-slate-600">
      {children}
    </span>
  );
}

function Callout({
  tone,
  label,
  children,
}: {
  tone: "rose" | "slate";
  label: string;
  children: React.ReactNode;
}) {
  const map = {
    rose: "border-rose-100 bg-rose-50/40",
    slate: "border-slate-100 bg-slate-50/70",
  } as const;
  return (
    <div className={`rounded-xl border px-3.5 py-3 ${map[tone]}`}>
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
      <p className="mt-1 text-sm text-slate-700">{children}</p>
    </div>
  );
}

function DocIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 3h7l5 5v13a0 0 0 01 0 0H7a1 1 0 01-1-1V4a1 1 0 011-1z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M14 3v5h5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="text-slate-400 transition-transform group-open:rotate-180"
    >
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14 5h5v5M19 5l-9 9M11 5H6a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1v-5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
