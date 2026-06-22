"use client";

import { useCallback, useRef, useState } from "react";
import ResearchForm from "@/components/ResearchForm";
import ProgressFeed from "@/components/ProgressFeed";
import SummaryHeader from "@/components/SummaryHeader";
import OpportunityCard from "@/components/OpportunityCard";
import Disclaimer from "@/components/Disclaimer";
import type { Profile, ResearchResult, StreamEvent } from "@/lib/types";

type Phase = "form" | "researching" | "results" | "error";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("form");
  const [status, setStatus] = useState<string>("");
  const [searches, setSearches] = useState<string[]>([]);
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [searchTotal, setSearchTotal] = useState<number>(0);
  const [error, setError] = useState<string>("");
  const [startedAt, setStartedAt] = useState<number>(0);
  const abortRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setPhase("form");
    setStatus("");
    setSearches([]);
    setResult(null);
    setError("");
  }, []);

  const runResearch = useCallback(async (profile: Profile) => {
    setPhase("researching");
    setStatus("Connecting…");
    setSearches([]);
    setResult(null);
    setError("");
    setStartedAt(Date.now());

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        let msg = `Request failed (${res.status}).`;
        try {
          const data = await res.json();
          if (data?.error) msg = data.error;
        } catch {
          /* not json */
        }
        setError(msg);
        setPhase("error");
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      const handle = (evt: StreamEvent) => {
        switch (evt.type) {
          case "status":
            setStatus(evt.message);
            break;
          case "search":
            setSearches((prev) => [...prev, evt.query]);
            setStatus("Searching the web…");
            break;
          case "final":
            setResult(evt.payload);
            setSearchTotal(evt.searches);
            setPhase("results");
            break;
          case "error":
            setError(evt.message);
            setPhase("error");
            break;
          case "ping":
          case "done":
          default:
            break;
        }
      };

      // Parse the Server-Sent Events stream.
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let sep: number;
        while ((sep = buffer.indexOf("\n\n")) !== -1) {
          const chunk = buffer.slice(0, sep);
          buffer = buffer.slice(sep + 2);
          for (const line of chunk.split("\n")) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const data = trimmed.slice(5).trim();
            if (!data) continue;
            try {
              handle(JSON.parse(data) as StreamEvent);
            } catch {
              /* ignore malformed line */
            }
          }
        }
      }
    } catch (err: unknown) {
      if ((err as Error)?.name === "AbortError") return; // user cancelled
      setError((err as Error)?.message || "Something went wrong.");
      setPhase("error");
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Header onReset={phase !== "form" ? reset : undefined} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">
        {phase === "form" && (
          <div className="mx-auto max-w-xl">
            <Hero />
            <ResearchForm onSubmit={runResearch} />
          </div>
        )}

        {phase === "researching" && (
          <ProgressFeed
            status={status}
            searches={searches}
            startedAt={startedAt}
            onCancel={reset}
          />
        )}

        {phase === "results" && result && (
          <div className="space-y-5">
            <SummaryHeader result={result} searches={searchTotal} />
            <div className="space-y-4">
              {[...result.opportunities]
                .sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99))
                .map((opp, i) => (
                  <OpportunityCard key={`${opp.ticker}-${i}`} opp={opp} currency={result.currency} />
                ))}
            </div>
            <div className="flex justify-center pt-2">
              <button
                onClick={reset}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                Start new research
              </button>
            </div>
          </div>
        )}

        {phase === "error" && (
          <div className="rounded-2xl border border-rose-100 bg-rose-50/70 p-6 text-center">
            <h2 className="text-base font-semibold text-rose-700">Research couldn&apos;t complete</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-rose-600">{error}</p>
            <button
              onClick={reset}
              className="mt-5 rounded-xl bg-rose-400 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500"
            >
              Back to start
            </button>
          </div>
        )}
      </main>

      <Disclaimer />
    </div>
  );
}

function Header({ onReset }: { onReset?: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
        <button
          onClick={onReset}
          disabled={!onReset}
          className="flex items-center gap-2.5 text-left disabled:cursor-default"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-400 to-violet-400 text-white">
            <EdgeMark />
          </span>
          <span>
            <span className="block text-sm font-bold leading-none text-slate-900">Kabi Money</span>
            <span className="block text-[11px] leading-none text-slate-400">
              research, not signals
            </span>
          </span>
        </button>
        <a
          href="https://console.anthropic.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden text-xs text-slate-400 hover:text-slate-600 sm:block"
        >
          Powered by Claude · web search
        </a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <div className="mb-6 text-center">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        The <span className="text-indigo-500">safest ideas</span>, found for you.
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        Kabi Money scans newspapers, social media, and the web, then suggests 4–5 of the safest
        investments — each with a confidence score. You make the final call.
      </p>
    </div>
  );
}

function EdgeMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 16l5-6 4 4 7-9"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="5" r="1.6" fill="currentColor" />
    </svg>
  );
}
