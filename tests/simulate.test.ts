import { describe, expect, it } from "vitest";
import { confirmationForSlot, buildInboundRun } from "../src/lib/simulate-inbound";
import { buildRevivalRun } from "../src/lib/simulate-revival";
import { TRADE_LIST } from "../src/lib/trades";

describe("inbound simulation", () => {
  it("rebrands every trade and scores an emergency as HOT", () => {
    for (const trade of TRADE_LIST) {
      const preset = trade.inboundPresets[0];
      const run = buildInboundRun({
        brand: { trade: trade.id, companyName: "Northline Pros", city: "Greenville, SC" },
        inquiry: preset.inquiry,
        preset,
        startedAt: "2026-04-14T15:00:00.000Z",
      });
      expect(run.sms[0].text).toContain("Northline Pros");
      expect(run.estimate.title).toContain("Northline Pros");
      expect(run.slots.length).toBeGreaterThan(4);
      expect(run.intake.score).toMatch(/HOT|WARM|COLD/);
    }

    const hot = buildInboundRun({
      brand: { trade: "hvac", companyName: "Carolina Comfort Air", city: "Greenville, SC" },
      inquiry: "AC died and the upstairs is 86. Can someone come today?",
      startedAt: "2026-04-14T15:00:00.000Z",
    });
    expect(hot.intake.score).toBe("HOT");
    expect(hot.intake.jobType.toLowerCase()).toContain("cool");
  });

  it("rewrites confirmation copy for the chosen slot", () => {
    const run = buildInboundRun({
      brand: { trade: "plumbing", companyName: "Piedmont Pipe & Drain", city: "Greenville, SC" },
      inquiry: "No hot water this morning and the tank is leaking.",
      startedAt: "2026-04-14T15:00:00.000Z",
    });
    const slot = run.slots[2];
    const confirmation = confirmationForSlot(run, slot.id);
    expect(confirmation.sms).toContain(slot.timeLabel);
    expect(confirmation.emailBody).toContain("Piedmont Pipe & Drain");
  });
});

describe("revival simulation", () => {
  it("builds the five-touch 30-day sequence for a custom dead quote", () => {
    const run = buildRevivalRun({
      brand: { trade: "hvac", companyName: "Carolina Comfort Air", city: "Greenville, SC" },
      customer: "Robert Hale",
      job: "AC Replacement",
      amount: 11400,
      ageDays: 28,
      startedAt: "2026-04-14T15:00:00.000Z",
    });
    expect(run.touches.map((touch) => touch.day)).toEqual([1, 4, 10, 21, 30]);
    expect(run.touches[0].body).toContain("Carolina Comfort Air");
    expect(run.touches[1].body).toContain("$11,400");
    expect(run.touches[0].body).toContain("AC replacement");
    expect(run.recoverySms[1].text).toContain("Actually yes");
  });
});
