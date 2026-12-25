import type { RoiInput, RoiResult } from "./types";

export const WEEKS_PER_MONTH = 4.33;
export const CORE_SETUP = 5000;
export const CORE_MONTHLY = 1200;
export const FULL_SETUP = 8000;
export const FULL_MONTHLY = 2000;

/** Share of sitting quotes that would close this month with disciplined follow-up. */
export const QUOTE_MONTHLY_CLOSE_SHARE = 0.25;
/** Conservative share of missed-call leak HELP is modeled to recover. */
export const CALL_RECOVERY_RATE = 0.42;
/** Conservative share of quote leak HELP is modeled to recover. */
export const QUOTE_RECOVERY_RATE = 0.38;

export function calculateRoi(input: RoiInput): RoiResult {
  const close = input.closeRate / 100;
  const monthlyMissedCalls = input.missedCallsPerWeek * WEEKS_PER_MONTH;
  const missedCallLeak = monthlyMissedCalls * close * input.avgTicket;
  const quoteLeak = input.unclosedQuotes * close * input.avgTicket * QUOTE_MONTHLY_CLOSE_SHARE;
  const monthlyLeaked = missedCallLeak + quoteLeak;
  const recoveredFromCalls = missedCallLeak * CALL_RECOVERY_RATE;
  const recoveredFromQuotes = quoteLeak * QUOTE_RECOVERY_RATE;
  const monthlyRecovered = recoveredFromCalls + recoveredFromQuotes;
  const coreNetMonthly = monthlyRecovered - CORE_MONTHLY;
  const fullNetMonthly = monthlyRecovered - FULL_MONTHLY;

  return {
    monthlyMissedCalls,
    missedCallLeak,
    quoteLeak,
    monthlyLeaked,
    recoveredFromCalls,
    recoveredFromQuotes,
    monthlyRecovered,
    coreNetMonthly,
    fullNetMonthly,
    corePaybackMonths: coreNetMonthly > 0 ? CORE_SETUP / coreNetMonthly : null,
    fullPaybackMonths: fullNetMonthly > 0 ? FULL_SETUP / fullNetMonthly : null,
  };
}

export function formatPayback(months: number | null): string {
  if (months === null) return "Needs higher recovered volume";
  if (months < 1) return `${Math.max(1, Math.round(months * 30))} days`;
  if (months < 1.5) return "About 1 month";
  return `${months.toFixed(1)} months`;
}
