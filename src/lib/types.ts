export const TRADE_IDS = ["hvac", "roofing", "solar", "electrical", "plumbing"] as const;
export type TradeId = (typeof TRADE_IDS)[number];

export type LeadScore = "HOT" | "WARM" | "COLD";
export type ProposalTier = "core" | "full";

export type Brand = {
  trade: TradeId;
  companyName: string;
  city: string;
};

export type JobTemplate = {
  id: string;
  label: string;
  keywords: string[];
  scope: string;
  low: number;
  high: number;
  lines: { item: string; detail: string; low: number; high: number }[];
};

export type InboundPreset = {
  id: string;
  label: string;
  homeowner: string;
  phone: string;
  inquiry: string;
};

export type DeadQuotePreset = {
  id: string;
  customer: string;
  phone: string;
  email: string;
  job: string;
  amount: number;
  ageDays: number;
  notes: string;
};

export type TradeSkin = {
  id: TradeId;
  label: string;
  shortLabel: string;
  noun: string;
  accent: string;
  accentSoft: string;
  inkOnAccent: string;
  defaultCompany: string;
  tagline: string;
  seasonHook: string;
  jobs: JobTemplate[];
  inboundPresets: InboundPreset[];
  deadQuotes: DeadQuotePreset[];
};

export type SmsMessage = {
  id: string;
  from: "system" | "homeowner";
  text: string;
  offsetSec: number;
};

export type CalendarSlot = {
  id: string;
  dayLabel: string;
  timeLabel: string;
  iso: string;
};

export type InboundRun = {
  mode: "inbound";
  brand: Brand;
  startedAt: string;
  homeowner: string;
  phone: string;
  inquiry: string;
  missedCallAt: string;
  sms: SmsMessage[];
  intake: {
    jobType: string;
    urgency: string;
    property: string;
    score: LeadScore;
    reasons: string[];
    extracted: { label: string; value: string }[];
  };
  estimate: {
    title: string;
    scope: string;
    low: number;
    high: number;
    lines: { item: string; detail: string; low: number; high: number }[];
    notes: string;
  };
  slots: CalendarSlot[];
  confirmation: {
    sms: string;
    emailSubject: string;
    emailBody: string;
  };
};

export type RevivalTouch = {
  day: 1 | 4 | 10 | 21 | 30;
  channel: "sms" | "email" | "owner";
  title: string;
  preview: string;
  body: string;
  subject?: string;
};

export type RevivalRun = {
  mode: "revival";
  brand: Brand;
  startedAt: string;
  customer: string;
  phone: string;
  email: string;
  job: string;
  amount: number;
  ageDays: number;
  quoteDate: string;
  touches: RevivalTouch[];
  recoverySms: SmsMessage[];
  slots: CalendarSlot[];
  confirmation: {
    sms: string;
    emailSubject: string;
    emailBody: string;
  };
};

export type RoiInput = {
  missedCallsPerWeek: number;
  unclosedQuotes: number;
  avgTicket: number;
  closeRate: number;
};

export type RoiResult = {
  monthlyMissedCalls: number;
  missedCallLeak: number;
  quoteLeak: number;
  monthlyLeaked: number;
  recoveredFromCalls: number;
  recoveredFromQuotes: number;
  monthlyRecovered: number;
  corePaybackMonths: number | null;
  fullPaybackMonths: number | null;
  coreNetMonthly: number;
  fullNetMonthly: number;
};

export type ProposalRecord = {
  id: string;
  createdAt: string;
  companyName: string;
  city: string;
  trade: TradeId;
  tier: ProposalTier;
  contactName: string;
  email: string;
  phone: string;
  onboardingWindow: string;
  notes: string;
  missedCallsPerWeek: number | null;
  unclosedQuotes: number | null;
  avgTicket: number | null;
  closeRate: number | null;
  monthlyLeaked: number | null;
  monthlyRecovered: number | null;
};
