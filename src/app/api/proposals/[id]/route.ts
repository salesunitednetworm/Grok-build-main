import { getProposal } from "@/lib/proposals";
import { isUuid } from "@/lib/validate";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!isUuid(id)) {
    return Response.json({ error: "Proposal not found." }, { status: 404 });
  }
  try {
    const proposal = await getProposal(id);
    if (!proposal) return Response.json({ error: "Proposal not found." }, { status: 404 });
    return Response.json(proposal);
  } catch {
    return Response.json({ error: "Proposal could not be loaded." }, { status: 500 });
  }
}
