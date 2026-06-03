-- Migration 3: Multi-platform product comparison
-- Run in Supabase SQL Editor after 001_schema.sql

-- Product groups link multiple platform listings for the same item
create table if not exists product_groups (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  search_query text,
  image_url text,
  best_price numeric(10,2),
  best_platform text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Extend products for platform-aware listings
alter table products add column if not exists group_id uuid references product_groups(id) on delete cascade;
alter table products add column if not exists platform text;
alter table products add column if not exists original_price numeric(10,2);
alter table products add column if not exists discount_percent numeric(5,2);

-- One listing per platform per group
create unique index if not exists products_group_platform_unique
  on products (group_id, platform)
  where group_id is not null;

create index if not exists products_group_id_idx on products(group_id);
create index if not exists product_groups_user_id_idx on product_groups(user_id);

-- RLS for product_groups
alter table product_groups enable row level security;

create policy "Users can view their own product groups"
  on product_groups for select
  using (auth.uid() = user_id);

create policy "Users can insert their own product groups"
  on product_groups for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own product groups"
  on product_groups for update
  using (auth.uid() = user_id);

create policy "Users can delete their own product groups"
  on product_groups for delete
  using (auth.uid() = user_id);

-- Saved deal searches (optional history)
create table if not exists deal_searches (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  query text not null,
  results jsonb,
  created_at timestamp with time zone default now()
);

alter table deal_searches enable row level security;

create policy "Users can view their own deal searches"
  on deal_searches for select
  using (auth.uid() = user_id);

create policy "Users can insert their own deal searches"
  on deal_searches for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own deal searches"
  on deal_searches for delete
  using (auth.uid() = user_id);

create index if not exists deal_searches_user_id_idx on deal_searches(user_id);
