import { cleanText } from "@/lib/format";
import { buildInboundRun } from "@/lib/simulate-inbound";
import { getTrade } from "@/lib/trades";
import { parseBrand } from "@/lib/validate";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "The rescue request could not be read. Try again." }, { status: 400 });
  }

  const brand = parseBrand(body);
  if (!brand) {
    return Response.json({ error: "Trade, company name, and city are required." }, { status: 400 });
  }

  const trade = getTrade(brand.trade);
  const presetId = cleanText(body.presetId, 40);
  const preset = trade.inboundPresets.find((item) => item.id === presetId);
  const inquiry = cleanText(body.inquiry, 800) || preset?.inquiry || "";
  if (inquiry.length < 8) {
    return Response.json({ error: "Add a homeowner inquiry of at least a sentence." }, { status: 400 });
  }

  const run = buildInboundRun({ brand, inquiry, preset });
  return Response.json(run);
}
