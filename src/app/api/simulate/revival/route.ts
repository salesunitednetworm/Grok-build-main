import { cleanText } from "@/lib/format";
import { buildRevivalRun } from "@/lib/simulate-revival";
import { getTrade } from "@/lib/trades";
import { optionalInt, parseBrand } from "@/lib/validate";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "The revival request could not be read. Try again." }, { status: 400 });
  }

  const brand = parseBrand(body);
  if (!brand) {
    return Response.json({ error: "Trade, company name, and city are required." }, { status: 400 });
  }

  const trade = getTrade(brand.trade);
  const presetId = cleanText(body.presetId, 40);
  const preset = trade.deadQuotes.find((item) => item.id === presetId);
  const customer = cleanText(body.customer, 80) || preset?.customer || "";
  const job = cleanText(body.job, 80) || preset?.job || "";
  const amount = optionalInt(body.amount ?? preset?.amount, 100, 250000);
  const ageDays = optionalInt(body.ageDays ?? preset?.ageDays, 7, 90) ?? 28;

  if (customer.length < 2 || job.length < 2 || amount === null) {
    return Response.json({ error: "Customer, job, and quote amount are required." }, { status: 400 });
  }

  const run = buildRevivalRun({
    brand,
    customer,
    job,
    amount,
    ageDays,
    preset,
  });
  return Response.json(run);
}
