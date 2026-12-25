import { buildSlots, slotLabel } from "./calendar";
import { cleanText, money, phrase, shortDate } from "./format";
import { getTrade } from "./trades";
import type { Brand, DeadQuotePreset, RevivalRun, SmsMessage } from "./types";

function firstName(full: string): string {
  return full.split(" ")[0] || full;
}

function quoteDateFromAge(startedAt: string, ageDays: number): string {
  const date = new Date(startedAt);
  date.setDate(date.getDate() - ageDays);
  return date.toISOString();
}

export function buildRevivalRun(input: {
  brand: Brand;
  customer: string;
  job: string;
  amount: number;
  ageDays: number;
  phone?: string;
  email?: string;
  preset?: DeadQuotePreset;
  startedAt?: string;
}): RevivalRun {
  const trade = getTrade(input.brand.trade);
  const startedAt = input.startedAt ?? new Date().toISOString();
  const customer = cleanText(input.customer, 80) || trade.deadQuotes[0].customer;
  const job = cleanText(input.job, 80) || trade.deadQuotes[0].job;
  const amount = Number.isFinite(input.amount) ? Math.max(0, Math.round(input.amount)) : trade.deadQuotes[0].amount;
  const ageDays = Math.min(90, Math.max(7, Math.round(input.ageDays || 28)));
  const phone = input.preset?.phone ?? input.phone ?? "(864) 555-0100";
  const email = input.preset?.email ?? input.email ?? "homeowner@example.com";
  const company = input.brand.companyName;
  const city = input.brand.city;
  const first = firstName(customer);
  const quoteDate = quoteDateFromAge(startedAt, ageDays);
  const slots = buildSlots(startedAt);
  const price = money(amount);

  const touches: RevivalRun["touches"] = [
    {
      day: 1,
      channel: "sms",
      title: "Friendly check-in",
      preview: `Hi ${first}, just checking that the ${phrase(job)} quote still matches what you need.`,
      body: `Hi ${first}, this is ${company}. We sent your ${phrase(job)} proposal (${price}) on ${shortDate(quoteDate)} and I wanted to make sure it landed cleanly. No pressure — reply YES if you want me to hold a time, or tell me what changed.`,
    },
    {
      day: 4,
      channel: "email",
      title: "Value and financing angle",
      subject: `${job} — options that keep the monthly number comfortable`,
      preview: `A short note on scope, warranty, and a payment path for the ${price} proposal.`,
      body: `Hello ${customer},\n\nI am following up on the ${phrase(job)} proposal for your home in ${city}. The ${price} figure still includes the scope we walked: equipment or materials, labor, permit where required, and the workmanship term ${company} stands behind.\n\nIf the full amount is the sticking point, we can review a monthly option and a phased start. Reply with a good time and I will send two windows.\n\n${company}`,
    },
    {
      day: 10,
      channel: "sms",
      title: "Seasonal urgency",
      preview: trade.seasonHook,
      body: `${first}, ${trade.seasonHook} Your ${phrase(job)} quote is still on file at ${price}. If you want it honored, reply HOLD and I will reserve an install window this month.`,
    },
    {
      day: 21,
      channel: "owner",
      title: "Direct owner check-in",
      preview: `A personal note from the owner of ${company}, not another automated blast.`,
      body: `${first}, this is the owner at ${company}. I reviewed your open ${phrase(job)} quote myself. If the scope, timing, or number needs a second look, call or text me directly and I will take it from there. I would rather close the loop with you than leave a ${ageDays}-day-old proposal sitting in a folder.`,
    },
    {
      day: 30,
      channel: "sms",
      title: "Close-the-file note",
      preview: `Last note before we archive the ${price} proposal.`,
      body: `${first}, I am closing the file on the ${phrase(job)} proposal (${price}) at the end of this week so we do not keep nudging you. If you still want the work, reply SCHEDULE and we will reopen it at the quoted scope. If the timing is wrong, no reply is needed.`,
    },
  ];

  const recoverySms: SmsMessage[] = [
    {
      id: "rev-1",
      from: "system",
      offsetSec: 2,
      text: touches[0].body,
    },
    {
      id: "rev-2",
      from: "homeowner",
      offsetSec: 8,
      text: "Actually yes, can we get on the schedule? This week if you have anything.",
    },
    {
      id: "rev-3",
      from: "system",
      offsetSec: 12,
      text: `Glad you reached back out, ${first}. I have the ${phrase(job)} scope at ${price} ready. Pick a window below and I will lock it in for ${company}.`,
    },
  ];

  const firstSlot = slots[0];
  return {
    mode: "revival",
    brand: input.brand,
    startedAt,
    customer,
    phone,
    email,
    job,
    amount,
    ageDays,
    quoteDate,
    touches,
    recoverySms,
    slots,
    confirmation: {
      sms: `${first}, you are back on the schedule with ${company} for ${firstSlot ? slotLabel(firstSlot) : "the selected window"}. The ${phrase(job)} scope at ${price} is held for that visit.`,
      emailSubject: `${company} reopened your ${job} proposal`,
      emailBody: `Hello ${customer},\n\nThank you for coming back to the ${phrase(job)} proposal. ${company} has you confirmed for ${firstSlot ? slotLabel(firstSlot) : "the selected window"} in ${city}.\n\nQuoted amount on file: ${price}\nOriginal proposal date: ${shortDate(quoteDate)}\n\n— ${company}`,
    },
  };
}

export function revivalConfirmationForSlot(run: RevivalRun, slotId: string): RevivalRun["confirmation"] {
  const slot = run.slots.find((item) => item.id === slotId) ?? run.slots[0];
  const when = slot ? slotLabel(slot) : "the selected window";
  const first = firstName(run.customer);
  return {
    sms: `${first}, you are back on the schedule with ${run.brand.companyName} for ${when}. The ${phrase(run.job)} scope at ${money(run.amount)} is held for that visit.`,
    emailSubject: `${run.brand.companyName} reopened your ${run.job} proposal`,
    emailBody: `Hello ${run.customer},\n\nThank you for coming back to the ${phrase(run.job)} proposal. ${run.brand.companyName} has you confirmed for ${when} in ${run.brand.city}.\n\nQuoted amount on file: ${money(run.amount)}\nOriginal proposal date: ${shortDate(run.quoteDate)}\n\n— ${run.brand.companyName}`,
  };
}
