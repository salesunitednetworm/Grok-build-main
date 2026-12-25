import { describe, expect, it } from "vitest";
import { calculateRoi, WEEKS_PER_MONTH } from "../src/lib/roi";

describe("calculateRoi", () => {
  it("computes leaked and recovered revenue from the published assumptions", () => {
    const result = calculateRoi({
      missedCallsPerWeek: 12,
      unclosedQuotes: 18,
      avgTicket: 2400,
      closeRate: 35,
    });

    const missedLeak = 12 * WEEKS_PER_MONTH * 0.35 * 2400;
    const quoteLeak = 18 * 0.35 * 2400 * 0.25;
    expect(result.missedCallLeak).toBeCloseTo(missedLeak, 5);
    expect(result.quoteLeak).toBeCloseTo(quoteLeak, 5);
    expect(result.monthlyLeaked).toBeCloseTo(missedLeak + quoteLeak, 5);
    expect(result.monthlyRecovered).toBeCloseTo(missedLeak * 0.42 + quoteLeak * 0.38, 5);
    expect(result.corePaybackMonths).toBeGreaterThan(0);
  });

  it("returns no payback when recovered revenue cannot cover the monthly fee", () => {
    const result = calculateRoi({
      missedCallsPerWeek: 1,
      unclosedQuotes: 0,
      avgTicket: 200,
      closeRate: 10,
    });
    expect(result.corePaybackMonths).toBeNull();
    expect(result.fullPaybackMonths).toBeNull();
  });
});
