import { calculateRoi } from "@/lib/roi";
import { insertProposal } from "@/lib/proposals";
import { cleanText } from "@/lib/format";
import { optionalInt, parseBrand, parseEmail, parseTier } from "@/lib/validate";

const hits = new Map<string, number[]>();

function limited(key: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const recent = (hits.get(key) ?? []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= 20) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return Response.json({ error: "Too many proposals from this session. Try again later." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "The proposal request could not be read. Try again." }, { status: 400 });
  }

  const brand = parseBrand(body);
  const tier = parseTier(body.tier);
  const contactName = cleanText(body.contactName, 80);
  const email = parseEmail(body.email);
  const phone = cleanText(body.phone, 40);
  const onboardingWindow = cleanText(body.onboardingWindow, 80);
  const notes = cleanText(body.notes, 500);

  if (!brand || !tier || contactName.length < 2 || !email || onboardingWindow.length < 2) {
    return Response.json(
      { error: "Company, tier, contact name, email, and onboarding window are required." },
      { status: 400 },
    );
  }

  const missedCallsPerWeek = optionalInt(body.missedCallsPerWeek, 0, 80);
  const unclosedQuotes = optionalInt(body.unclosedQuotes, 0, 400);
  const avgTicket = optionalInt(body.avgTicket, 100, 100000);
  const closeRate = optionalInt(body.closeRate, 1, 90);

  let monthlyLeaked: number | null = null;
  let monthlyRecovered: number | null = null;
  if (
    missedCallsPerWeek !== null &&
    unclosedQuotes !== null &&
    avgTicket !== null &&
    closeRate !== null
  ) {
    const roi = calculateRoi({ missedCallsPerWeek, unclosedQuotes, avgTicket, closeRate });
    monthlyLeaked = Math.round(roi.monthlyLeaked);
    monthlyRecovered = Math.round(roi.monthlyRecovered);
  }

  const draft = {
    id: crypto.randomUUID(),
    companyName: brand.companyName,
    city: brand.city,
    trade: brand.trade,
    tier,
    contactName,
    email,
    phone,
    onboardingWindow,
    notes,
    missedCallsPerWeek,
    unclosedQuotes,
    avgTicket,
    closeRate,
    monthlyLeaked,
    monthlyRecovered,
  };

  try {
    const proposal = await insertProposal(draft);
    return Response.json(proposal);
  } catch {
    return Response.json({
      ...draft,
      createdAt: new Date().toISOString(),
    });
  }
}
