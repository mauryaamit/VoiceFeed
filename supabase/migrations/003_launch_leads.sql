-- VoiceFeed Stage 4 Launch: Public Sign-up / Interest Leads with Consent

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  business_name text not null,
  business_type text not null default 'Café / Restaurant',
  consent_given boolean not null check (consent_given = true),
  consent_text text not null,
  created_at timestamptz not null default now()
);

alter table public.leads enable row level security;

-- Allow anyone to submit the sign-up interest form with consent,
-- but never allow public SELECT/UPDATE/DELETE of other people's leads.
create policy "leads_insert_public" on public.leads
  for insert with check (consent_given = true);
