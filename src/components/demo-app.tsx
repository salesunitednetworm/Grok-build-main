"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { PipelineStudio } from "@/components/pipeline-studio";
import { ProposalPanel } from "@/components/proposal-panel";
import { RevivalStudio } from "@/components/revival-studio";
import { RoiPanel } from "@/components/roi-panel";
import { calculateRoi } from "@/lib/roi";
import { DEFAULT_BRAND, DEFAULT_COMPANIES, getTrade, TRADE_LIST } from "@/lib/trades";
import type { Brand, RoiInput, TradeId } from "@/lib/types";

const NAV = [
  { id: "pipeline", label: "Missed-call rescue" },
  { id: "revival", label: "Dead-quote reviver" },
  { id: "roi", label: "Revenue recovery" },
  { id: "proposal", label: "Proposal" },
];

const DEFAULT_ROI: RoiInput = {
  missedCallsPerWeek: 14,
  unclosedQuotes: 22,
  avgTicket: 2800,
  closeRate: 34,
};

function subscribeTheme(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("help-theme", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("help-theme", onStoreChange);
  };
}

function readTheme(): "dark" | "light" {
  return localStorage.getItem("help-theme") === "light" ? "light" : "dark";
}

export function DemoApp() {
  const [brand, setBrand] = useState<Brand>(DEFAULT_BRAND);
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "dark" as const);
  const [roi, setRoi] = useState<RoiInput>(DEFAULT_ROI);
  const trade = getTrade(brand.trade);
  const roiResult = useMemo(() => calculateRoi(roi), [roi]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.setProperty("--accent", trade.accent);
    document.documentElement.style.setProperty("--accent-soft", trade.accentSoft);
    document.documentElement.style.setProperty("--accent-ink", trade.inkOnAccent);
  }, [theme, trade]);

  function setTrade(next: TradeId) {
    const skin = getTrade(next);
    setBrand((current) => ({
      trade: next,
      city: current.city,
      companyName: DEFAULT_COMPANIES.includes(current.companyName) ? skin.defaultCompany : current.companyName,
    }));
  }

  return (
    <div className="pb-20">
      <header className="no-print sticky top-0 z-30 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] backdrop-blur-md">
        <div className="shell flex flex-col gap-3 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--accent)] text-sm font-bold text-[var(--accent-ink)]">
                H
              </div>
              <div>
                <p className="text-sm font-semibold tracking-tight">HELP Technologies</p>
                <p className="text-sm text-[var(--muted)]">60-second front desk demo</p>
                <p className="text-xs text-[var(--muted)] sm:hidden">Sample data · fictional homeowners</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--muted)] sm:inline">
                Sample data · no live customer records
              </span>
              <button
                type="button"
                className="btn btn-ghost min-h-10 px-3 text-sm"
                onClick={() => {
                  const next = theme === "dark" ? "light" : "dark";
                  localStorage.setItem("help-theme", next);
                  window.dispatchEvent(new Event("help-theme"));
                }}
              >
                {theme === "dark" ? "Light" : "Dark"}
              </button>
            </div>
          </div>

          <div className="trade-row">
            {TRADE_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                className="chip"
                aria-pressed={brand.trade === item.id}
                onClick={() => setTrade(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="shell pt-8">
        <section className="grid items-end gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div>
            <p className="kicker">Live walkthrough · {trade.label}</p>
            <h1 className="display mt-3 max-w-3xl text-5xl sm:text-6xl">
              {brand.companyName || "Your shop"} books the job before the voicemail finishes.
            </h1>
            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              <label className="text-sm text-[var(--muted)]">
                Company name
                <input
                  className="field mt-1"
                  value={brand.companyName}
                  maxLength={60}
                  onChange={(event) => setBrand((current) => ({ ...current, companyName: event.target.value }))}
                />
              </label>
              <label className="text-sm text-[var(--muted)]">
                City / state
                <input
                  className="field mt-1"
                  value={brand.city}
                  maxLength={60}
                  onChange={(event) => setBrand((current) => ({ ...current, city: event.target.value }))}
                />
              </label>
            </div>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--muted)]">
              Pick the trade, type the company and city, then drop a missed call or a cold estimate.
              The front desk texts the homeowner, qualifies the job, drafts a scope for owner approval,
              and puts a real appointment on the calendar — branded as {brand.companyName || "the contractor"} in{" "}
              {brand.city || "their market"}.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="btn btn-primary" href="#pipeline">
                Run the 60-second rescue
              </a>
              <a className="btn btn-ghost" href="#revival">
                Revive a dead quote
              </a>
            </div>
          </div>
          <aside className="panel p-5">
            <p className="kicker">What you will see</p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--muted)]">
              <li>Missed-call SMS in under 15 seconds, with a homeowner reply.</li>
              <li>HOT / WARM / COLD intake with the reasons a shop owner can defend.</li>
              <li>Trade-specific estimate range held behind a human approval gate.</li>
              <li>30-day revival sequence that brings a cold quote back to the calendar.</li>
            </ul>
            <p className="mt-4 text-sm text-[var(--ink)]">{trade.tagline}</p>
          </aside>
        </section>

        <nav className="no-print mt-8 flex flex-wrap gap-2 rounded-3xl border border-[var(--line)] bg-[var(--bg-elev)] p-1.5">
          {NAV.map((item) => (
            <a key={item.id} href={`#${item.id}`} className="chip">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-8 space-y-8">
          <PipelineStudio key={`pipeline-${brand.trade}`} brand={brand} />
          <RevivalStudio key={`revival-${brand.trade}`} brand={brand} />
          <RoiPanel value={roi} onChange={setRoi} result={roiResult} />
          <ProposalPanel brand={brand} roi={roi} result={roiResult} />
        </div>
      </main>

      <footer className="shell mt-12 border-t border-[var(--line)] py-6 text-sm text-[var(--muted)]">
        HELP Technologies · Plug-and-play front desk and quote revival for home-improvement contractors.
        Demo figures are fictional and built for a live walkthrough.
      </footer>
    </div>
  );
}
