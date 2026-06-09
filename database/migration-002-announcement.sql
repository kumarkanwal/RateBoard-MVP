-- Migration 002 — broker announcement banner
-- Adds the columns that drive the client-board announcement bar
-- (e.g. "All types of Kabuli Chana available").
-- Idempotent: safe to run more than once.

alter table brokers
  add column if not exists announcement        text,
  add column if not exists announcement_ur     text,
  add column if not exists announcement_active boolean not null default false;
