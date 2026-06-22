import Anthropic from "@anthropic-ai/sdk";
import type { NextRequest } from "next/server";
import { buildSystemPrompt, buildUserMessage } from "@/lib/prompt";
import { buildTools } from "@/lib/schema";
import type { Profile, ResearchResult } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Deep research with many web searches can take a while; give it headroom.
export const maxDuration = 300;

// The user explicitly requested this model in the build spec.
const MODEL = "claude-sonnet-4-6";

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return jsonError(
      "Missing ANTHROPIC_API_KEY. Add your key to daily-edge/.env.local and restart the dev server.",
      500,
    );
  }

  let profile: Profile;
  try {
    profile = (await req.json()) as Profile;
  } catch {
    return jsonError("Invalid request body.", 400);
  }

  if (!profile || typeof profile.budget !== "number" || profile.budget <= 0) {
    return jsonError("A positive budget is required.", 400);
  }
  if (!profile.assetClasses || profile.assetClasses.length === 0) {
    return jsonError("Select at least one asset class.", 400);
  }

  const client = new Anthropic({ apiKey });
  const encoder = new TextEncoder();
  const todayISO = new Date().toISOString().slice(0, 10);

  const system = buildSystemPrompt(todayISO);
  const tools = buildTools();
  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: buildUserMessage(profile, todayISO) },
  ];

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      const send = (obj: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
        } catch {
          /* controller already closed */
        }
      };
      const close = () => {
        if (closed) return;
        closed = true;
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      };

      // Keep the connection warm through long search rounds / proxies.
      const ping = setInterval(() => send({ type: "ping" }), 15000);

      try {
        send({ type: "status", message: "Briefing the analyst and planning searches…" });

        let result: ResearchResult | null = null;
        let searchCount = 0;
        const MAX_TURNS = 6; // each turn may run several searches before a pause_turn

        for (let turn = 0; turn < MAX_TURNS; turn++) {
          const partialJson: Record<number, string> = {};
          const blockType: Record<number, string> = {};
          const blockName: Record<number, string> = {};

          const ms = client.messages.stream(
            {
              model: MODEL,
              max_tokens: 32000,
              thinking: { type: "adaptive" },
              system,
              tools: tools as unknown as Anthropic.ToolUnion[],
              messages,
            },
            { signal: req.signal },
          );

          for await (const event of ms) {
            if (event.type === "content_block_start") {
              const cb = event.content_block as { type: string; name?: string };
              blockType[event.index] = cb.type;
              if (cb.type === "server_tool_use") {
                blockName[event.index] = cb.name ?? "";
                partialJson[event.index] = "";
                if (cb.name === "web_search") {
                  send({ type: "status", message: "Searching the web…" });
                }
              } else if (cb.type === "tool_use") {
                blockName[event.index] = cb.name ?? "";
                if (cb.name === "present_research") {
                  send({ type: "status", message: "Compiling your ranked opportunities…" });
                }
              } else if (cb.type === "thinking") {
                send({ type: "status", message: "Analyzing and synthesizing the findings…" });
              }
            } else if (event.type === "content_block_delta") {
              const d = event.delta as { type: string; partial_json?: string };
              if (d.type === "input_json_delta") {
                partialJson[event.index] = (partialJson[event.index] ?? "") + (d.partial_json ?? "");
              }
            } else if (event.type === "content_block_stop") {
              if (
                blockType[event.index] === "server_tool_use" &&
                blockName[event.index] === "web_search"
              ) {
                try {
                  const q = JSON.parse(partialJson[event.index] || "{}").query;
                  if (q) {
                    searchCount += 1;
                    send({ type: "search", query: String(q), count: searchCount });
                  }
                } catch {
                  /* ignore partial/invalid json */
                }
              }
            }
          }

          const msg = await ms.finalMessage();

          const presented = msg.content.find(
            (b) => b.type === "tool_use" && b.name === "present_research",
          );
          if (presented && presented.type === "tool_use") {
            result = presented.input as ResearchResult;
            break;
          }

          // No final report yet — carry the assistant turn forward.
          messages.push({ role: "assistant", content: msg.content });

          if (msg.stop_reason === "pause_turn") {
            send({
              type: "status",
              message: `Running deeper searches… (${searchCount} queries so far)`,
            });
            continue;
          }

          // Ended without calling present_research and not paused: stop trying.
          break;
        }

        if (result) {
          send({ type: "final", payload: result, searches: searchCount });
        } else {
          send({
            type: "error",
            message:
              "The analyst finished without producing a structured report. Please try again.",
          });
        }
      } catch (err: unknown) {
        const anyErr = err as { error?: { error?: { message?: string } }; message?: string; name?: string };
        if (anyErr?.name === "AbortError") {
          // Client navigated away / cancelled — nothing to report.
        } else {
          const message =
            anyErr?.error?.error?.message || anyErr?.message || "Unexpected error during research.";
          send({ type: "error", message: String(message) });
        }
      } finally {
        clearInterval(ping);
        send({ type: "done" });
        close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
