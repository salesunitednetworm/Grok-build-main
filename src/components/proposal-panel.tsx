"use client";

import { useState } from "react";
import { money } from "@/lib/format";
import { CORE_MONTHLY, CORE_SETUP, FULL_MONTHLY, FULL_SETUP, formatPayback } from "@/lib/roi";
import { getTrade } from "@/lib/trades";
import type { Brand, ProposalRecord, ProposalTier, RoiInput, RoiResult } from "@/lib/types";

const WINDOWS = ["This week", "Next week", "Within 30 days"];

export function ProposalPanel({
  brand,
  roi,
  result,
}: {
  brand: Brand;
  roi: RoiInput;
  result: RoiResult;
}) {
  const trade = getTrade(brand.trade);
  const [tier, setTier] = useState<ProposalTier>("core");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [onboardingWindow, setOnboardingWindow] = useState(WINDOWS[0]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<ProposalRecord | null>(null);

  const setup = tier === "core" ? CORE_SETUP : FULL_SETUP;
  const monthly = tier === "core" ? CORE_MONTHLY : FULL_MONTHLY;
  const payback = tier === "core" ? result.corePaybackMonths : result.fullPaybackMonths;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const response = await fetch("/api/proposals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        trade: brand.trade,
        companyName: brand.companyName.trim(),
        city: brand.city.trim(),
        tier,
        contactName,
        email,
        phone,
        onboardingWindow,
        notes,
        missedCallsPerWeek: roi.missedCallsPerWeek,
        unclosedQuotes: roi.unclosedQuotes,
        avgTicket: roi.avgTicket,
        closeRate: roi.closeRate,
      }),
    });
    const data = (await response.json()) as ProposalRecord & { error?: string };
    setSaving(false);
    if (!response.ok) {
      setError(data.error || "The proposal could not be saved.");
      return;
    }
    setSaved(data);
    try {
      localStorage.setItem(`help-proposal-${data.id}`, JSON.stringify(data));
    } catch {
      // The summary page can still load from the saved proposal when storage is unavailable.
    }
  }

  return (
    <section id="proposal" className="panel p-5 sm:p-7">
      <p className="kicker">Onboarding proposal</p>
      <h2 className="display mt-2 text-4xl">
        Proposal for {brand.companyName}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
        {trade.label} automation for {brand.city}. Choose the package, reserve an onboarding window, and open a
        printable executive summary.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <TierCard
          selected={tier === "core"}
          title="Core Front Desk + Quote Reviver"
          price={`${money(CORE_SETUP)} setup + ${money(CORE_MONTHLY)}/mo`}
          points={[
            "Missed-call SMS rescue and lead qualification",
            "Owner-approved estimate drafts",
            "30-day dead-quote revival sequence",
            "Appointment confirmation by text and email",
          ]}
          onSelect={() => setTier("core")}
        />
        <TierCard
          selected={tier === "full"}
          title="Full Intake-to-Closeout Automation Suite"
          price={`${money(FULL_SETUP)} setup + ${money(FULL_MONTHLY)}/mo`}
          points={[
            "Everything in Core",
            "Dispatch notes and job-status texts",
            "Review requests after closeout",
            "Weekly owner recovery report",
          ]}
          onSelect={() => setTier("full")}
        />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <SummaryStat label="Selected investment" value={`${money(setup)} + ${money(monthly)}/mo`} />
        <SummaryStat label="Modeled monthly recovery" value={money(result.monthlyRecovered)} />
        <SummaryStat label="Payback on this package" value={formatPayback(payback)} />
      </div>

      <form className="mt-6 grid gap-3 sm:grid-cols-2" onSubmit={submit}>
        <label className="text-sm text-[var(--muted)]">
          Contact name
          <input className="field mt-1" value={contactName} onChange={(event) => setContactName(event.target.value)} required />
        </label>
        <label className="text-sm text-[var(--muted)]">
          Email
          <input className="field mt-1" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label className="text-sm text-[var(--muted)]">
          Phone
          <input className="field mt-1" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </label>
        <label className="text-sm text-[var(--muted)]">
          Onboarding window
          <select className="field mt-1" value={onboardingWindow} onChange={(event) => setOnboardingWindow(event.target.value)}>
            {WINDOWS.map((window) => (
              <option key={window}>{window}</option>
            ))}
          </select>
        </label>
        <label className="text-sm text-[var(--muted)] sm:col-span-2">
          Notes for the onboarding team
          <textarea className="field mt-1 min-h-24" value={notes} onChange={(event) => setNotes(event.target.value)} />
        </label>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving || brand.companyName.trim().length < 2 || brand.city.trim().length < 2}
          >
            {saving ? "Saving proposal…" : "Generate proposal and reserve onboarding"}
          </button>
          {brand.companyName.trim().length < 2 || brand.city.trim().length < 2 ? (
            <p className="mt-3 text-sm text-[var(--muted)]">Enter a company name and city before generating the proposal.</p>
          ) : null}
          {error ? <p className="mt-3 text-sm text-[var(--bad)]">{error}</p> : null}
        </div>
      </form>

      {saved ? (
        <div className="reveal mt-6 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
          <p className="kicker">Executive proposal ready</p>
          <h3 className="mt-2 text-xl font-semibold">
            {saved.companyName} · {saved.tier === "core" ? "Core Front Desk" : "Full Suite"}
          </h3>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Reserved for {saved.contactName}. Onboarding window: {saved.onboardingWindow}.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a className="btn btn-primary" href={`/proposal/${saved.id}`} target="_blank" rel="noreferrer">
              Open printable summary
            </a>
            <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
              Print this page
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function TierCard({
  selected,
  title,
  price,
  points,
  onSelect,
}: {
  selected: boolean;
  title: string;
  price: string;
  points: string[];
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`rounded-2xl border p-4 text-left ${
        selected ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-[var(--line)] bg-[var(--bg)]"
      }`}
    >
      <p className="text-lg font-semibold">{title}</p>
      <p className="mt-1 text-sm text-[var(--muted)]">{price}</p>
      <ul className="mt-3 space-y-1 text-sm leading-6">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </button>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] p-3">
      <p className="kicker">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
