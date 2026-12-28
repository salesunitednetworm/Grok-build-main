import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell py-16">
      <p className="kicker">HELP Technologies</p>
      <h1 className="display mt-3 text-4xl">That page is not part of this demo.</h1>
      <p className="mt-4 max-w-xl text-[var(--muted)]">
        Return to the front desk walkthrough to rescue a missed call, revive a quote, or open a proposal.
      </p>
      <Link href="/" className="btn btn-primary mt-6">
        Back to the demo
      </Link>
    </main>
  );
}
