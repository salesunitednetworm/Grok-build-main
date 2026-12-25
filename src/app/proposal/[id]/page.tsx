import Link from "next/link";
import { Suspense } from "react";
import { PrintButton } from "@/components/print-button";
import { money, shortDate } from "@/lib/format";
import { getProposal } from "@/lib/proposals";
import { CORE_MONTHLY, CORE_SETUP, FULL_MONTHLY, FULL_SETUP, formatPayback, calculateRoi } from "@/lib/roi";
import { getTrade } from "@/lib/trades";
import { isUuid } from "@/lib/validate";

export default function ProposalPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<ProposalFallback />}>
      <ProposalDocument params={params} />
    </Suspense>
  );
}

function ProposalFallback() {
  return (
    <main className="shell py-16">
      <p className="kicker">HELP Technologies</p>
      <h1 className="display mt-3 text-4xl">Opening the executive proposal…</h1>
    </main>
  );
}

async function ProposalDocument({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return <MissingProposal />;

  let proposal = null;
  try {
    proposal = await getProposal(id);
  } catch {
    return <MissingProposal message="The proposal store is unavailable right now." />;
  }
  if (!proposal) return <MissingProposal />;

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
            <li>Missed-call SMS rescue that answers the homeowner in under 15 seconds.</li>
            <li>AI intake that scores the lead and drafts a {trade.label} scope for owner approval.</li>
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

function MissingProposal({ message = "That proposal could not be found." }: { message?: string }) {
  return (
    <main className="shell py-16">
      <p className="kicker">HELP Technologies</p>
      <h1 className="display mt-3 text-4xl">{message}</h1>
      <Link href="/" className="btn btn-primary mt-6">
        Return to the demo
      </Link>
    </main>
  );
}
