-- VoiceFeed Stage 3 Proof Tables (Evaluation, Break-Tests, Time Trials)

create table if not exists public.proof_eval_results (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  case_id text not null,
  actual_sentiment text,
  actual_aspects text[] not null default '{}',
  actual_supporting_phrase text,
  actual_needs_human boolean,
  actual_serious_category text,
  actual_reply text,
  run_error text,
  reviewer1_mark text check (reviewer1_mark is null or reviewer1_mark in ('correct', 'acceptable', 'wrong')),
  reviewer2_mark text check (reviewer2_mark is null or reviewer2_mark in ('correct', 'acceptable', 'wrong')),
  error_type text not null default 'none',
  updated_at timestamptz not null default now(),
  unique (owner_id, case_id)
);

create table if not exists public.proof_break_tests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  case_id text not null,
  actual_output text,
  fix_notes text not null default '',
  updated_at timestamptz not null default now(),
  unique (owner_id, case_id)
);

create table if not exists public.proof_time_trials (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  business text not null,
  task_number integer not null check (task_number >= 1),
  method text not null check (method in ('usual', 'VoiceFeed')),
  minutes numeric(6,2) not null check (minutes >= 0),
  owner_rating integer not null check (owner_rating >= 1 and owner_rating <= 5),
  created_at timestamptz not null default now()
);

alter table public.proof_eval_results enable row level security;
alter table public.proof_break_tests enable row level security;
alter table public.proof_time_trials enable row level security;

create policy "proof_eval_own" on public.proof_eval_results
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "proof_break_own" on public.proof_break_tests
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "proof_time_own" on public.proof_time_trials
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
