/**
 * Minimal SQL migration runner.
 * Usage: node scripts/run-migration.js ../database/migration-002-announcement.sql
 *
 * Parses DATABASE_URL manually because the password contains an '@'.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

function parseDbUrl(url) {
  // postgresql://USER:PASS@HOST:PORT/DB  (PASS may itself contain '@' and ':')
  const m = url.match(/^postgres(?:ql)?:\/\/([^:]+):(.*)@([^:/@]+):(\d+)\/(.+)$/);
  if (!m) throw new Error('Could not parse DATABASE_URL');
  const [, user, password, host, port, database] = m;
  return { user, password, host, port: Number(port), database };
}

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error('Pass the .sql file path as the first argument');
  const sql = fs.readFileSync(path.resolve(file), 'utf8');

  const cfg = parseDbUrl(process.env.DATABASE_URL);
  const client = new Client({ ...cfg, ssl: { rejectUnauthorized: false } });

  await client.connect();
  console.log(`Connected to ${cfg.host}:${cfg.port}/${cfg.database}`);
  await client.query(sql);
  console.log('✓ Migration applied:', path.basename(file));

  // Confirm the new columns exist
  const { rows } = await client.query(
    `select column_name from information_schema.columns
     where table_name = 'brokers' and column_name like 'announcement%'
     order by column_name`
  );
  console.log('brokers announcement columns:', rows.map((r) => r.column_name).join(', '));

  await client.end();
}

main()
  .then(() => process.exit(0))
  .catch((err) => { console.error('FAILED:', err.message || err); process.exit(1); });
