-- VoiceFeed Initial Schema & Row-Level Security (RLS)
-- Stage 1: Businesses, Reviews, Replies, Reply History, and API Usage Logs

create extension if not exists "pgcrypto";

-- 1. Businesses
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  description text not null default '',
  tone text not null default 'Warm & welcoming',
  reply_language text not null default 'English' check (reply_language in ('English', 'Hindi', 'Hinglish')),
  phrases_to_use text not null default '',
  claims_to_avoid text not null default '',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_businesses_owner_id on public.businesses(owner_id);

-- 2. Reviews
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  review_text text not null,
  rating integer check (rating is null or (rating >= 1 and rating <= 5)),
  review_date date,
  platform text not null default 'Google',
  location text not null default '',
  reviewer_name text not null default '',
  dedup_hash text not null,
  analysis_status text not null default 'pending' check (analysis_status in ('pending', 'completed', 'failed')),
  sentiment text check (sentiment is null or sentiment in ('positive', 'neutral', 'negative', 'mixed')),
  aspects text[] not null default '{}',
  supporting_phrase text,
  needs_human boolean not null default false,
  serious_category text not null default 'none' check (serious_category in ('none', 'food_safety', 'injury', 'harassment', 'legal_threat')),
  confidence numeric(4,3) check (confidence is null or (confidence >= 0 and confidence <= 1)),
  analysis_error text,
  model_used text,
  created_at timestamptz not null default now(),
  unique (business_id, dedup_hash)
);

create index if not exists idx_reviews_business_id on public.reviews(business_id);
create index if not exists idx_reviews_sentiment on public.reviews(business_id, sentiment);
create index if not exists idx_reviews_date on public.reviews(business_id, review_date desc);

-- 3. Replies
create table if not exists public.replies (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews(id) on delete cascade unique,
  business_id uuid not null references public.businesses(id) on delete cascade,
  draft_text text not null,
  final_text text not null,
  status text not null default 'draft' check (status in ('draft', 'approved', 'rejected', 'posted')),
  flagged_wrong boolean not null default false,
  flag_reason text not null default '',
  model_used text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_replies_business_id on public.replies(business_id);
create index if not exists idx_replies_status on public.replies(business_id, status);

-- 4. Reply Approval History
create table if not exists public.reply_history (
  id uuid primary key default gen_random_uuid(),
  reply_id uuid not null references public.replies(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check (action in ('generated', 'regenerated', 'edited', 'approved', 'rejected', 'marked_posted', 'flagged_wrong')),
  previous_text text,
  new_text text,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_reply_history_reply_id on public.reply_history(reply_id, created_at desc);

-- 5. Real Token & API Usage Log
create table if not exists public.api_usage_logs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  operation text not null check (operation in ('analyze', 'reply')),
  model text not null,
  prompt_tokens integer not null default 0,
  output_tokens integer not null default 0,
  total_tokens integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_api_usage_business_id on public.api_usage_logs(business_id, created_at desc);

-- Enable Row Level Security on all tables
alter table public.businesses enable row level security;
alter table public.reviews enable row level security;
alter table public.replies enable row level security;
alter table public.reply_history enable row level security;
alter table public.api_usage_logs enable row level security;

-- RLS Policies: Tenant isolation via businesses.owner_id = auth.uid()

-- Businesses
create policy "businesses_select_own" on public.businesses
  for select using (owner_id = auth.uid());

create policy "businesses_insert_own" on public.businesses
  for insert with check (owner_id = auth.uid());

create policy "businesses_update_own" on public.businesses
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "businesses_delete_own" on public.businesses
  for delete using (owner_id = auth.uid());

-- Reviews
create policy "reviews_select_own" on public.reviews
  for select using (
    exists (
      select 1 from public.businesses b
      where b.id = reviews.business_id and b.owner_id = auth.uid()
    )
  );

create policy "reviews_insert_own" on public.reviews
  for insert with check (
    exists (
      select 1 from public.businesses b
      where b.id = reviews.business_id and b.owner_id = auth.uid()
    )
  );

create policy "reviews_update_own" on public.reviews
  for update using (
    exists (
      select 1 from public.businesses b
      where b.id = reviews.business_id and b.owner_id = auth.uid()
    )
  );

create policy "reviews_delete_own" on public.reviews
  for delete using (
    exists (
      select 1 from public.businesses b
      where b.id = reviews.business_id and b.owner_id = auth.uid()
    )
  );

-- Replies
create policy "replies_select_own" on public.replies
  for select using (
    exists (
      select 1 from public.businesses b
      where b.id = replies.business_id and b.owner_id = auth.uid()
    )
  );

create policy "replies_insert_own" on public.replies
  for insert with check (
    exists (
      select 1 from public.businesses b
      where b.id = replies.business_id and b.owner_id = auth.uid()
    )
  );

create policy "replies_update_own" on public.replies
  for update using (
    exists (
      select 1 from public.businesses b
      where b.id = replies.business_id and b.owner_id = auth.uid()
    )
  );

create policy "replies_delete_own" on public.replies
  for delete using (
    exists (
      select 1 from public.businesses b
      where b.id = replies.business_id and b.owner_id = auth.uid()
    )
  );

-- Reply History
create policy "reply_history_select_own" on public.reply_history
  for select using (
    exists (
      select 1 from public.businesses b
      where b.id = reply_history.business_id and b.owner_id = auth.uid()
    )
  );

create policy "reply_history_insert_own" on public.reply_history
  for insert with check (
    exists (
      select 1 from public.businesses b
      where b.id = reply_history.business_id and b.owner_id = auth.uid()
    )
  );

-- API Usage Logs
create policy "api_usage_select_own" on public.api_usage_logs
  for select using (
    exists (
      select 1 from public.businesses b
      where b.id = api_usage_logs.business_id and b.owner_id = auth.uid()
    )
  );

create policy "api_usage_insert_own" on public.api_usage_logs
  for insert with check (
    exists (
      select 1 from public.businesses b
      where b.id = api_usage_logs.business_id and b.owner_id = auth.uid()
    )
  );
