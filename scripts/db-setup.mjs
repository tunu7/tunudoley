// Creates the admin dashboard's tables. Safe to run more than once.
//   node --env-file=.env.local scripts/db-setup.mjs
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

await sql`create table if not exists content_versions (
  id         bigint generated always as identity primary key,
  data       jsonb not null,
  created_at timestamptz not null default now()
)`;
await sql`create table if not exists visits (
  id         uuid primary key,
  visitor    text not null,
  country    text,
  referrer   text,
  device     text not null,
  furthest   smallint not null default 0,
  created_at timestamptz not null default now()
)`;
await sql`create index if not exists visits_created_at on visits (created_at)`;
await sql`create table if not exists login_failures (
  who        text not null,
  created_at timestamptz not null default now()
)`;
console.log("Tables ready.");
