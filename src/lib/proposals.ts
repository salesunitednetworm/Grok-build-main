import { sql } from "./db";
import type { ProposalRecord, ProposalTier, TradeId } from "./types";

type ProposalRow = {
  id: string;
  created_at: string | Date;
  company_name: string;
  city: string;
  trade: TradeId;
  tier: ProposalTier;
  contact_name: string;
  email: string;
  phone: string;
  onboarding_window: string;
  notes: string;
  missed_calls_per_week: number | null;
  unclosed_quotes: number | null;
  avg_ticket: number | null;
  close_rate: number | null;
  monthly_leaked: number | null;
  monthly_recovered: number | null;
};

function mapRow(row: ProposalRow): ProposalRecord {
  return {
    id: row.id,
    createdAt: new Date(row.created_at).toISOString(),
    companyName: row.company_name,
    city: row.city,
    trade: row.trade,
    tier: row.tier,
    contactName: row.contact_name,
    email: row.email,
    phone: row.phone,
    onboardingWindow: row.onboarding_window,
    notes: row.notes,
    missedCallsPerWeek: row.missed_calls_per_week,
    unclosedQuotes: row.unclosed_quotes,
    avgTicket: row.avg_ticket,
    closeRate: row.close_rate,
    monthlyLeaked: row.monthly_leaked,
    monthlyRecovered: row.monthly_recovered,
  };
}

export async function insertProposal(record: Omit<ProposalRecord, "createdAt">): Promise<ProposalRecord> {
  const rows = await sql<ProposalRow>(
    `insert into proposals (
      id, company_name, city, trade, tier, contact_name, email, phone,
      onboarding_window, notes, missed_calls_per_week, unclosed_quotes,
      avg_ticket, close_rate, monthly_leaked, monthly_recovered
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
    returning *`,
    [
      record.id,
      record.companyName,
      record.city,
      record.trade,
      record.tier,
      record.contactName,
      record.email,
      record.phone,
      record.onboardingWindow,
      record.notes,
      record.missedCallsPerWeek,
      record.unclosedQuotes,
      record.avgTicket,
      record.closeRate,
      record.monthlyLeaked,
      record.monthlyRecovered,
    ],
  );
  return mapRow(rows[0]);
}

export async function getProposal(id: string): Promise<ProposalRecord | null> {
  const rows = await sql<ProposalRow>("select * from proposals where id = $1", [id]);
  return rows[0] ? mapRow(rows[0]) : null;
}
