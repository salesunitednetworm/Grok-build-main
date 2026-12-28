import { buildSlots, slotLabel } from "./calendar";
import { cleanText, phrase } from "./format";
import { getTrade } from "./trades";
import type { Brand, InboundPreset, InboundRun, JobTemplate, LeadScore, SmsMessage } from "./types";

const HOT_WORDS = [
  "today",
  "tonight",
  "asap",
  "emergency",
  "now",
  "spark",
  "smoke",
  "burning",
  "leak",
  "flood",
  "no heat",
  "no cool",
  "no hot water",
  "died",
  "backed up",
];

const COLD_WORDS = ["just looking", "someday", "next year", "ballpark only", "not urgent", "maybe later"];

function pickJob(tradeId: Brand["trade"], inquiry: string): JobTemplate {
  const trade = getTrade(tradeId);
  const text = inquiry.toLowerCase();
  let best: JobTemplate | null = null;
  let bestHits = 0;
  for (const job of trade.jobs) {
    const hits = job.keywords.filter((keyword) => text.includes(keyword)).length;
    if (hits > bestHits) {
      best = job;
      bestHits = hits;
    }
  }
  return best ?? trade.jobs[0];
}

function extractName(inquiry: string, fallback: string): string {
  const patterns = [
    /(?:this is|i am|i'm|my name is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i,
    /^([A-Z][a-z]+\s+[A-Z][a-z]+)\b/,
  ];
  for (const pattern of patterns) {
    const match = inquiry.match(pattern);
    if (match?.[1]) return match[1].replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return fallback;
}

function extractProperty(inquiry: string, city: string): string {
  const sqft = inquiry.match(/(\d{1,2},?\d{3})\s*(sq\.?\s*ft|square feet)/i);
  const age = inquiry.match(/(\d{1,2})\s*(?:years?|yrs?)\s*old/i);
  const stories = inquiry.match(/(\d)\s*-?\s*stor(?:y|ies)/i);
  const parts = [
    sqft ? `${sqft[1].replace(",", "")} sq ft` : null,
    stories ? `${stories[1]}-story` : null,
    age ? `${age[1]}-year-old equipment or roof` : null,
    city,
  ].filter(Boolean);
  return parts.join(" · ");
}

function scoreLead(inquiry: string, job: JobTemplate): { score: LeadScore; reasons: string[]; urgency: string } {
  const text = inquiry.toLowerCase();
  const hotHits = HOT_WORDS.filter((word) => text.includes(word));
  const coldHits = COLD_WORDS.filter((word) => text.includes(word));
  const reasons: string[] = [];

  if (hotHits.length > 0) {
    reasons.push(`The homeowner used urgent language: ${hotHits.slice(0, 3).join(", ")}.`);
  }
  if (job.high >= 8000) {
    reasons.push(`${job.label} is a high-ticket job if the homeowner stays engaged.`);
  } else {
    reasons.push(`${job.label} can usually be dispatched from the first conversation.`);
  }
  if (text.includes("insurance")) {
    reasons.push("Insurance mentioned — documentation and a fast inspection protect the claim window.");
  }
  if (coldHits.length > 0 && hotHits.length === 0) {
    reasons.push("Homeowner signaled low urgency, so the sequence should educate before asking for a decision.");
    return { score: "COLD", reasons, urgency: "Planning window" };
  }
  if (hotHits.length > 0) {
    reasons.push("A same-day or next-morning slot is the right ask.");
    return { score: "HOT", reasons, urgency: "Same day" };
  }
  reasons.push("Clear job intent without an emergency marker — book a consult while the inquiry is fresh.");
  return { score: "WARM", reasons, urgency: "This week" };
}

function firstName(full: string): string {
  return full.split(" ")[0] || full;
}

export function buildInboundRun(input: {
  brand: Brand;
  inquiry: string;
  preset?: InboundPreset;
  startedAt?: string;
}): InboundRun {
  const trade = getTrade(input.brand.trade);
  const inquiry = cleanText(input.inquiry, 800) || trade.inboundPresets[0].inquiry;
  const preset = input.preset;
  const homeowner = preset?.homeowner ?? extractName(inquiry, "Jordan Hale");
  const phone = preset?.phone ?? "(864) 555-0100";
  const job = pickJob(input.brand.trade, inquiry);
  const scored = scoreLead(inquiry, job);
  const startedAt = input.startedAt ?? new Date().toISOString();
  const company = input.brand.companyName;
  const city = input.brand.city;
  const slots = buildSlots(startedAt);
  const firstSlot = slots[0];

  const sms: SmsMessage[] = [
    {
      id: "sms-1",
      from: "system",
      offsetSec: 8,
      text: `Hi ${firstName(homeowner)}, this is ${company} in ${city}. Sorry we missed your call — we are on a job and did not want you waiting. Reply with a photo or a sentence about what is going on and we will get you on the schedule.`,
    },
    {
      id: "sms-2",
      from: "homeowner",
      offsetSec: 19,
      text: inquiry.length > 180 ? `${inquiry.slice(0, 177)}…` : inquiry,
    },
    {
      id: "sms-3",
      from: "system",
      offsetSec: 27,
      text: `Thank you, ${firstName(homeowner)}. I have this as ${phrase(job.label)} with ${scored.urgency.toLowerCase()} urgency. A coordinator is drafting the visit scope now. You will see times in a moment — nothing is booked until you pick one.`,
    },
  ];

  return {
    mode: "inbound",
    brand: input.brand,
    startedAt,
    homeowner,
    phone,
    inquiry,
    missedCallAt: startedAt,
    sms,
    intake: {
      jobType: job.label,
      urgency: scored.urgency,
      property: extractProperty(inquiry, city),
      score: scored.score,
      reasons: scored.reasons,
      extracted: [
        { label: "Homeowner", value: homeowner },
        { label: "Callback", value: phone },
        { label: "Job", value: job.label },
        { label: "Urgency", value: scored.urgency },
        { label: "Market", value: city },
        { label: "Source", value: "Missed call + SMS reply" },
      ],
    },
    estimate: {
      title: `${job.label} · ${company}`,
      scope: job.scope,
      low: job.low,
      high: job.high,
      lines: job.lines,
      notes: `Draft only. ${company} reviews and approves every number before it is sent to ${firstName(homeowner)}. Range assumes typical access in ${city}.`,
    },
    slots,
    confirmation: {
      sms: `${firstName(homeowner)}, you are confirmed with ${company} for ${firstSlot ? slotLabel(firstSlot) : "the selected window"}. Reply C to reschedule. We will text when the tech is on the way.`,
      emailSubject: `${company} visit confirmed`,
      emailBody: `Hello ${homeowner},\n\nYour ${phrase(job.label)} visit with ${company} is confirmed for ${firstSlot ? slotLabel(firstSlot) : "the selected window"} in ${city}.\n\nScope on file: ${job.scope}\n\nIf anything changes, reply to this email or text the same number that reached you.\n\n— ${company}`,
    },
  };
}

export function confirmationForSlot(run: InboundRun, slotId: string): InboundRun["confirmation"] {
  const slot = run.slots.find((item) => item.id === slotId) ?? run.slots[0];
  const when = slot ? slotLabel(slot) : "the selected window";
  const first = firstName(run.homeowner);
  return {
    sms: `${first}, you are confirmed with ${run.brand.companyName} for ${when}. Reply C to reschedule. We will text when the tech is on the way.`,
    emailSubject: `${run.brand.companyName} visit confirmed`,
    emailBody: `Hello ${run.homeowner},\n\nYour ${phrase(run.intake.jobType)} visit with ${run.brand.companyName} is confirmed for ${when} in ${run.brand.city}.\n\nScope on file: ${run.estimate.scope}\n\nIf anything changes, reply to this email or text the same number that reached you.\n\n— ${run.brand.companyName}`,
  };
}
