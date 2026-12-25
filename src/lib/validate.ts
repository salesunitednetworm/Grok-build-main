import { cleanText } from "./format";
import { isTradeId } from "./trades";
import type { Brand, ProposalTier, TradeId } from "./types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseBrand(body: Record<string, unknown>): Brand | null {
  if (!isTradeId(body.trade)) return null;
  const companyName = cleanText(body.companyName, 60);
  const city = cleanText(body.city, 60);
  if (companyName.length < 2 || city.length < 2) return null;
  return { trade: body.trade, companyName, city };
}

export function parseTier(value: unknown): ProposalTier | null {
  return value === "core" || value === "full" ? value : null;
}

export function parseEmail(value: unknown): string | null {
  const email = cleanText(value, 120).toLowerCase();
  return EMAIL.test(email) ? email : null;
}

export function optionalInt(value: unknown, min: number, max: number): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return null;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export type { TradeId };
