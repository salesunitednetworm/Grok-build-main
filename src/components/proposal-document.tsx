"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PrintButton } from "@/components/print-button";
import { money, shortDate } from "@/lib/format";
import { CORE_MONTHLY, CORE_SETUP, FULL_MONTHLY, FULL_SETUP, calculateRoi, formatPayback } from "@/lib/roi";
import { getTrade } from "@/lib/trades";
import type { ProposalRecord } from "@/lib/types";

export function ProposalDocument({ id }: { id: string }) {
  const [proposal, setProposal] = useState<ProposalRecord | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`/api/proposals/${id}`);
        if (response.ok) {
          const data = (await response.json()) as ProposalRecord & { found?: boolean };
          if (data && data.id && data.found !== false) {
            if (!cancelled) {
              setProposal(data);
              setStatus("ready");
            }
            return;
          }
        }
      } catch {
        // Fall through to the copy saved in this browser.
      }

      try {
        const raw = localStorage.getItem(`help-proposal-${id}`);
        if (raw) {
          const data = JSON.parse(raw) as ProposalRecord;
          if (!cancelled) {
            setProposal(data);
            setStatus("ready");
          }
          return;
        }
      } catch {
        // Ignore a corrupt local copy and show the missing state.
      }

      if (!cancelled) setStatus("missing");
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (status === "loading") {
    return (
      <main className="shell py-16">
        <p className="kicker">HELP Technologies</p>
        <h1 className="display mt-3 text-4xl">Opening the executive proposal…</h1>
      </main>
    );
  }

  if (status === "missing" || !proposal) {
    return (
      <main className="shell py-16">
        <p className="kicker">HELP Technologies</p>
        <h1 className="display mt-3 text-4xl">That proposal could not be found.</h1>
        <p className="mt-4 max-w-xl text-[var(--muted)]">
          Generate the proposal again from the live demo, then open the printable summary from that same browser.
        </p>
        <Link href="/" className="btn btn-primary mt-6">
          Return to the demo
        </Link>
      </main>
    );
  }

  const trade = getTrade(proposal.trade);
  const setup = proposal.tier === "core" ? CORE_SETUP : FULL_SETUP;
  const monthly = proposal.tier === "core" ? CORE_MONTHLY : FULL_MONTHLY;
  const roi =
    proposal.missedCallsPerWeek !== null &&
    proposal.unclosedQuotes !== null &&
    proposal.avgTicket !== null &&
    proposal.closeRate !== null
      ? calculateRoi({
          missedCallsPerWeek: proposal.missedCallsPerWeek,
          unclosedQuotes: proposal.unclosedQuotes,
          avgTicket: proposal.avgTicket,
          closeRate: proposal.closeRate,
        })
      : null;
  const payback = roi ? (proposal.tier === "core" ? roi.corePaybackMonths : roi.fullPaybackMonths) : null;

  return (
    <main className="shell py-10">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="btn btn-ghost">
          Back to the live demo
        </Link>
        <PrintButton />
      </div>

      <article className="panel p-6 sm:p-10">
        <p className="kicker">HELP Technologies · Executive proposal</p>
        <h1 className="display mt-3 text-5xl">{proposal.companyName}</h1>
        <p className="mt-3 text-[var(--muted)]">
          {trade.label} · {proposal.city} · Prepared {shortDate(proposal.createdAt)}
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Fact label="Package" value={proposal.tier === "core" ? "Core Front Desk + Quote Reviver" : "Full Intake-to-Closeout Suite"} />
          <Fact label="Investment" value={`${money(setup)} setup + ${money(monthly)}/mo`} />
          <Fact label="Onboarding window" value={proposal.onboardingWindow} />
        </div>

        <section className="mt-8">
          <h2 className="text-xl font-semibold">What {proposal.companyName} is buying</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-[var(--muted)]">
            <li>Missed-call text rescue that answers the homeowner in under 15 seconds.</li>
            <li>Lead intake that scores the job and drafts a {trade.label} scope for owner approval.</li>
            <li>A 30-day revival sequence for quotes that went quiet after the estimate.</li>
            <li>Calendar booking with confirmation text and email under the {proposal.companyName} name.</li>
            {proposal.tier === "full" ? (
              <li>Dispatch notes, closeout review requests, and a weekly owner recovery report.</li>
            ) : null}
          </ul>
        </section>

        {roi ? (
          <section className="mt-8 grid gap-3 sm:grid-cols-3">
            <Fact label="Monthly leaked revenue" value={money(roi.monthlyLeaked)} />
            <Fact label="Conservative monthly recovered" value={money(roi.monthlyRecovered)} />
            <Fact label="Payback" value={formatPayback(payback)} />
          </section>
        ) : null}

        <section className="mt-8 rounded-2xl border border-[var(--line)] p-4 text-sm leading-6">
          <p className="kicker">Reserved by</p>
          <p className="mt-2 font-semibold">{proposal.contactName}</p>
          <p>{proposal.email}</p>
          {proposal.phone ? <p>{proposal.phone}</p> : null}
          {proposal.notes ? <p className="mt-3 text-[var(--muted)]">{proposal.notes}</p> : null}
        </section>

        <p className="mt-8 text-xs leading-5 text-[var(--muted)]">
          Figures on this page use the shop inputs captured during the live demo. They are a planning model, not a
          guarantee of recovered revenue. Sample homeowner records in the demo are fictional.
        </p>
      </article>
    </main>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] p-4">
      <p className="kicker">{label}</p>
      <p className="mt-2 font-semibold">{value}</p>
    </div>
  );
}
