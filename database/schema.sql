-- RateBoard MVP — Database Schema
-- PostgreSQL + Supabase
-- UUID primary keys, updated_at triggers, RLS on all tables

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────
-- FUNCTION: auto-update updated_at on row change
-- ─────────────────────────────────────────────
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ─────────────────────────────────────────────
-- TABLE: brokers
-- ─────────────────────────────────────────────
create table if not exists brokers (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  name        text not null,
  name_ur     text,
  tagline     text,
  tagline_ur  text,
  phone       text,
  whatsapp    text,
  email       text,
  address     text,
  address_ur  text,
  announcement        text,
  announcement_ur     text,
  announcement_active boolean not null default false,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger brokers_updated_at
  before update on brokers
  for each row execute function update_updated_at_column();

alter table brokers enable row level security;

create policy "brokers_public_read"
  on brokers for select
  using (is_active = true);

-- ─────────────────────────────────────────────
-- TABLE: products
-- ─────────────────────────────────────────────
create table if not exists products (
  id            uuid primary key default gen_random_uuid(),
  broker_id     uuid not null references brokers(id) on delete cascade,
  name_en       text not null,
  name_ur       text not null,
  price         numeric(12, 2) not null default 0,
  unit          text not null default 'per 40 kg',
  sort_order    integer not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists products_broker_id_idx on products(broker_id);
create index if not exists products_sort_order_idx on products(broker_id, sort_order);

create trigger products_updated_at
  before update on products
  for each row execute function update_updated_at_column();

alter table products enable row level security;

create policy "products_public_read"
  on products for select
  using (is_active = true);

-- ─────────────────────────────────────────────
-- TABLE: price_history
-- Auto-populated by trigger on products update
-- ─────────────────────────────────────────────
create table if not exists price_history (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references products(id) on delete cascade,
  broker_id     uuid not null references brokers(id) on delete cascade,
  old_price     numeric(12, 2),
  new_price     numeric(12, 2) not null,
  changed_at    timestamptz not null default now()
);

create index if not exists price_history_product_id_idx on price_history(product_id);
create index if not exists price_history_changed_at_idx on price_history(changed_at desc);

alter table price_history enable row level security;

create policy "price_history_public_read"
  on price_history for select
  using (true);

-- FUNCTION + TRIGGER: auto-log price changes
create or replace function log_price_change()
returns trigger as $$
begin
  if (old.price is distinct from new.price) then
    insert into price_history (product_id, broker_id, old_price, new_price)
    values (new.id, new.broker_id, old.price, new.price);
  end if;
  return new;
end;
$$ language plpgsql;

create trigger products_price_history
  after update on products
  for each row execute function log_price_change();

-- ─────────────────────────────────────────────
-- TABLE: market_status
-- One row per broker
-- ─────────────────────────────────────────────
create table if not exists market_status (
  id          uuid primary key default gen_random_uuid(),
  broker_id   uuid unique not null references brokers(id) on delete cascade,
  is_open     boolean not null default true,
  message     text,
  message_ur  text,
  updated_at  timestamptz not null default now()
);

create trigger market_status_updated_at
  before update on market_status
  for each row execute function update_updated_at_column();

alter table market_status enable row level security;

create policy "market_status_public_read"
  on market_status for select
  using (true);
