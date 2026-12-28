import { Suspense } from "react";
import Link from "next/link";
import { ProposalDocument } from "@/components/proposal-document";
import { isUuid } from "@/lib/validate";

export default function ProposalPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<ProposalFallback />}>
      <ProposalLoader params={params} />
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

async function ProposalLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) {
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

  return <ProposalDocument id={id} />;
}
