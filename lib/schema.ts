// Tool definitions for the Anthropic Messages API.
//
// We give the model two tools:
//   1. web_search  — a server-side tool Anthropic executes automatically. The
//      model issues many specific queries; we surface each one to the UI.
//   2. present_research — a custom (client-side) tool. The model calls it once,
//      at the very end, with the fully structured report. We never "execute" it;
//      we simply read its `input` as the final result. Using a tool (rather than
//      free-form JSON) gives us a reliable, schema-shaped payload.
//
// Tool versions / shapes are taken verbatim from the Anthropic API reference.

const supportingPoint = {
  type: "object",
  additionalProperties: false,
  properties: {
    point: {
      type: "string",
      description: "A specific, factual data point that supports the thesis.",
    },
    sourceTitle: {
      type: "string",
      description: "Human-readable title of the source (publication or page).",
    },
    sourceUrl: {
      type: "string",
      description:
        "The real URL of the source, taken from your web_search results. Never invent a URL.",
    },
  },
  required: ["point", "sourceTitle", "sourceUrl"],
};

const opportunity = {
  type: "object",
  additionalProperties: false,
  properties: {
    rank: {
      type: "integer",
      description: "1 = best fit for this user's profile. Rank ascending.",
    },
    asset: { type: "string", description: "Full asset name, e.g. 'Apple Inc.'." },
    ticker: {
      type: "string",
      description: "Ticker / symbol, e.g. 'AAPL', 'BTC-USD', 'EUR/USD', 'XAU'.",
    },
    assetClass: {
      type: "string",
      enum: ["stocks", "ETFs", "crypto", "forex", "commodities"],
    },
    region: { type: "string", description: "Primary market/region, e.g. 'US', 'EU', 'Global'." },
    thesis: {
      type: "string",
      description: "2-3 sentences: why this is interesting NOW. No hype, no guarantees.",
    },
    supportingData: {
      type: "array",
      description: "3-5 key supporting data points, each with a real source.",
      items: supportingPoint,
    },
    riskLevel: { type: "string", enum: ["Low", "Med", "High"] },
    confidencePct: {
      type: "integer",
      description:
        "Safety / confidence score from 0-100: how safe and well-supported this idea is right now, given the evidence you found. Higher = safer and more confident. Rank opportunities by this, safest first.",
    },
    biggestRisk: {
      type: "string",
      description: "The single biggest risk to this idea, stated plainly.",
    },
    invalidationSignal: {
      type: "string",
      description:
        "The 'I was wrong' signal: the specific, observable event or level that would invalidate the thesis.",
    },
    positionSizePct: {
      type: "number",
      description: "Suggested position size as a percentage of total budget (0-100).",
    },
    positionSizeAmount: {
      type: "number",
      description: "Suggested position size as an actual amount in the user's currency.",
    },
    entryZone: {
      type: "string",
      description: "ILLUSTRATIVE entry zone. Must be clearly framed as illustrative, not a call.",
    },
    stopIdea: {
      type: "string",
      description: "ILLUSTRATIVE stop / risk-control idea. Clearly framed as illustrative.",
    },
    catalysts: {
      type: "string",
      description: "Upcoming catalysts: earnings dates, economic releases, events, with dates.",
    },
    sentiment: {
      type: "string",
      description: "Current market sentiment / positioning around this asset.",
    },
    reasoning: {
      type: "string",
      description:
        "Longer reasoning that connects the data to the thesis and to this user's profile. Shown in the expandable 'Sources & reasoning' section.",
    },
    dataFreshness: {
      type: "string",
      description:
        "How fresh and well-confirmed the data is. Explicitly flag anything stale or unconfirmed.",
    },
  },
  required: [
    "rank",
    "asset",
    "ticker",
    "assetClass",
    "region",
    "thesis",
    "supportingData",
    "riskLevel",
    "confidencePct",
    "biggestRisk",
    "invalidationSignal",
    "positionSizePct",
    "positionSizeAmount",
    "entryZone",
    "stopIdea",
    "catalysts",
    "sentiment",
    "reasoning",
    "dataFreshness",
  ],
};

export function buildTools() {
  const webSearch = {
    type: "web_search_20260209",
    name: "web_search",
    max_uses: 20,
  };

  const presentResearch = {
    name: "present_research",
    description:
      "Present the final, ranked investment research to the user. Call this EXACTLY ONCE, and only after you have finished all web searching. Provide 4 to 5 of the SAFEST, highest-confidence opportunities you can find, ranked safest-first by confidencePct. Every supporting data point must include a real source URL from your searches.",
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        asOf: {
          type: "string",
          description: "The date this research reflects, ISO format YYYY-MM-DD.",
        },
        macroSummary: {
          type: "string",
          description:
            "2-4 sentences on today's macro backdrop: rates, inflation, central-bank signals, key economic releases.",
        },
        marketUncertaintyNote: {
          type: "string",
          description:
            "A plain statement that markets are uncertain and nothing here is guaranteed.",
        },
        budget: { type: "number", description: "The user's total budget for today." },
        currency: { type: "string", description: "Currency code/symbol, e.g. 'USD'." },
        totalAllocated: {
          type: "number",
          description: "Sum of all suggested position amounts. Must be <= budget.",
        },
        reserve: {
          type: "number",
          description: "Amount to keep in reserve / cash. budget - totalAllocated.",
        },
        staleDataFlag: {
          type: "string",
          description:
            "If any data could not be confirmed or may be stale, summarize it here. Otherwise an empty string.",
        },
        opportunities: {
          type: "array",
          description: "4 to 5 opportunities, ranked safest-first by confidencePct.",
          items: opportunity,
        },
      },
      required: [
        "asOf",
        "macroSummary",
        "marketUncertaintyNote",
        "budget",
        "currency",
        "totalAllocated",
        "reserve",
        "staleDataFlag",
        "opportunities",
      ],
    },
  };

  return [webSearch, presentResearch];
}
