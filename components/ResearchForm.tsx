"use client";

import { useState } from "react";
import type { AssetClass, Horizon, Profile } from "@/lib/types";

const HORIZONS: { value: Horizon; label: string }[] = [
  { value: "intraday", label: "Intraday" },
  { value: "swing", label: "Days–weeks" },
  { value: "longer-term", label: "Longer-term" },
];

const ASSET_CLASSES: AssetClass[] = ["stocks", "ETFs", "crypto", "forex", "commodities"];
const REGIONS = ["US", "EU", "UK", "Asia", "Global"];
const CURRENCIES = ["USD", "EUR", "GBP", "CHF", "JPY"];

export default function ResearchForm({
  onSubmit,
  disabled,
}: {
  onSubmit: (profile: Profile) => void;
  disabled?: boolean;
}) {
  const [budget, setBudget] = useState<string>("5000");
  const [currency, setCurrency] = useState<string>("USD");
  const [horizon, setHorizon] = useState<Horizon>("swing");
  const [assetClasses, setAssetClasses] = useState<AssetClass[]>(["stocks", "ETFs"]);
  const [regions, setRegions] = useState<string[]>(["US"]);
  const [exclusions, setExclusions] = useState<string>("");
  const [error, setError] = useState<string>("");

  const toggle = <T,>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const budgetNum = Number(budget);
    if (!budgetNum || budgetNum <= 0) {
      setError("Enter a budget greater than 0.");
      return;
    }
    if (assetClasses.length === 0) {
      setError("Pick at least one asset class.");
      return;
    }
    setError("");
    onSubmit({
      budget: budgetNum,
      currency,
      risk: "Conservative", // app is safety-first by design
      horizon,
      assetClasses,
      regions,
      exclusions,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      {/* Budget */}
      <Field label="How much to deploy today">
        <div className="flex max-w-sm overflow-hidden rounded-xl border border-slate-300 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
          <input
            inputMode="decimal"
            value={budget}
            onChange={(e) => setBudget(e.target.value.replace(/[^0-9.]/g, ""))}
            className="w-full bg-transparent px-3.5 py-2.5 text-lg font-medium text-slate-900 outline-none"
            placeholder="5000"
            aria-label="Budget amount"
          />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="border-l border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-700 outline-none"
            aria-label="Currency"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </Field>

      {/* Horizon */}
      <Field label="Time horizon">
        <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
          {HORIZONS.map((h) => (
            <button
              key={h.value}
              type="button"
              onClick={() => setHorizon(h.value)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                horizon === h.value
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {h.label}
            </button>
          ))}
        </div>
      </Field>

      {/* Asset classes */}
      <Field label="Asset classes">
        <div className="flex flex-wrap gap-2">
          {ASSET_CLASSES.map((a) => (
            <Chip
              key={a}
              active={assetClasses.includes(a)}
              onClick={() => setAssetClasses((prev) => toggle(prev, a))}
            >
              {a}
            </Chip>
          ))}
        </div>
      </Field>

      {/* Regions */}
      <Field label="Markets">
        <div className="flex flex-wrap gap-2">
          {REGIONS.map((r) => (
            <Chip
              key={r}
              active={regions.includes(r)}
              onClick={() => setRegions((prev) => toggle(prev, r))}
            >
              {r}
            </Chip>
          ))}
        </div>
      </Field>

      {/* Exclusions */}
      <Field label="Anything to avoid?" hint="optional">
        <input
          value={exclusions}
          onChange={(e) => setExclusions(e.target.value)}
          placeholder="e.g. no tobacco, no meme coins"
          className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </Field>

      {error && (
        <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={disabled}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <SearchIcon />
        Find the safest ideas
      </button>
      <p className="mt-3 text-center text-xs text-slate-400">
        Scans newspapers, social media &amp; the web · 1–3 min
      </p>
    </form>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-5">
      <div className="mb-2 flex items-baseline gap-2">
        <label className="text-sm font-medium text-slate-800">{label}</label>
        {hint && <span className="text-xs text-slate-400">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-sm font-medium capitalize transition ${
        active
          ? "border-indigo-200 bg-indigo-100 text-indigo-700"
          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
      }`}
    >
      {children}
    </button>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M21 21l-4.3-4.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
