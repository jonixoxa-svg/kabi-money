export type Risk = "Conservative" | "Moderate" | "Aggressive";
export type Horizon = "intraday" | "swing" | "longer-term";
export type AssetClass = "stocks" | "ETFs" | "crypto" | "forex" | "commodities";

export interface Profile {
  budget: number;
  currency: string;
  risk: Risk;
  horizon: Horizon;
  assetClasses: AssetClass[];
  regions: string[];
  exclusions: string;
}

export interface SupportingPoint {
  point: string;
  sourceTitle: string;
  sourceUrl: string;
}

export interface Opportunity {
  rank: number;
  asset: string;
  ticker: string;
  assetClass: string;
  region: string;
  thesis: string;
  supportingData: SupportingPoint[];
  riskLevel: "Low" | "Med" | "High";
  confidencePct: number;
  biggestRisk: string;
  invalidationSignal: string;
  positionSizePct: number;
  positionSizeAmount: number;
  entryZone: string;
  stopIdea: string;
  catalysts: string;
  sentiment: string;
  reasoning: string;
  dataFreshness: string;
}

export interface ResearchResult {
  asOf: string;
  macroSummary: string;
  marketUncertaintyNote: string;
  budget: number;
  currency: string;
  totalAllocated: number;
  reserve: number;
  staleDataFlag: string;
  opportunities: Opportunity[];
}

// Server-Sent Event payloads streamed from /api/research to the browser.
export type StreamEvent =
  | { type: "status"; message: string }
  | { type: "search"; query: string; count: number }
  | { type: "final"; payload: ResearchResult; searches: number }
  | { type: "error"; message: string }
  | { type: "ping" }
  | { type: "done" };
