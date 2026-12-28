import { getProposal } from "@/lib/proposals";
import { isUuid } from "@/lib/validate";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!isUuid(id)) {
    return Response.json({ found: false });
  }
  try {
    const proposal = await getProposal(id);
    if (!proposal) return Response.json({ found: false });
    return Response.json(proposal);
  } catch {
    return Response.json({ found: false });
  }
}
