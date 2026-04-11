/**
 * Database migration script
 * Runs all migrations against the Supabase Postgres database directly.
 *
 * Requires SUPABASE_DB_URL in your .env.local:
 *   SUPABASE_DB_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
 *
 * Find it at: Supabase dashboard → Settings → Database → Connection string → URI
 */

import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import pg from 'pg'

const { Client } = pg
const __dirname = dirname(fileURLToPath(import.meta.url))

// Load .env.local manually (no dotenv dependency needed)
function loadEnv() {
  try {
    const envFile = readFileSync(join(__dirname, '../.env.local'), 'utf8')
    for (const line of envFile.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const [key, ...rest] = trimmed.split('=')
      if (key && rest.length) {
        process.env[key.trim()] = rest.join('=').trim()
      }
    }
  } catch {
    console.error('Could not read .env.local')
    process.exit(1)
  }
}

const migrations = [
  {
    name: '002_add_deleted_at_to_songs',
    sql: `
      alter table songs add column if not exists deleted_at timestamptz default null;
    `,
  },
  {
    name: '001_create_songs_table',
    sql: `
      -- Create songs table (idempotent)
      create table if not exists songs (
        id          uuid primary key default gen_random_uuid(),
        user_id     uuid references auth.users(id) on delete cascade not null,
        youtube_id  text not null,
        title       text not null,
        thumbnail   text not null,
        author_name text,
        created_at  timestamptz default now()
      );

      -- Enable Row Level Security
      alter table songs enable row level security;

      -- Policy: users can only see and manage their own songs
      do $$
      begin
        if not exists (
          select 1 from pg_policies
          where schemaname = 'public'
            and tablename  = 'songs'
            and policyname = 'Users can manage their own songs'
        ) then
          create policy "Users can manage their own songs"
            on songs for all
            using (auth.uid() = user_id);
        end if;
      end
      $$;
    `,
  },
]

async function migrate() {
  loadEnv()

  const dbUrl = process.env.SUPABASE_DB_URL
  if (!dbUrl) {
    console.error('\n  Missing SUPABASE_DB_URL in .env.local')
    console.error('  Add it from: Supabase dashboard → Settings → Database → Connection string → URI\n')
    process.exit(1)
  }

  const client = new Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } })

  try {
    await client.connect()
    console.log('Connected to database\n')

    for (const migration of migrations) {
      process.stdout.write(`  Running ${migration.name} ... `)
      await client.query(migration.sql)
      console.log('done')
    }

    console.log('\nAll migrations applied successfully.')
  } catch (err) {
    console.error('\nMigration failed:', err.message)
    process.exit(1)
  } finally {
    await client.end()
  }
}

migrate()
