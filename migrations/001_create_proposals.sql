create table if not exists proposals (
  id text primary key,
  created_at timestamptz not null default now(),
  company_name text not null,
  city text not null,
  trade text not null,
  tier text not null,
  contact_name text not null,
  email text not null,
  phone text not null default '',
  onboarding_window text not null,
  notes text not null default '',
  missed_calls_per_week integer,
  unclosed_quotes integer,
  avg_ticket integer,
  close_rate integer,
  monthly_leaked integer,
  monthly_recovered integer
);

create index if not exists proposals_created_at_idx on proposals (created_at desc);
