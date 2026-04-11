-- ============================================================
-- Playlist feature migration
-- Run this in your Supabase project → SQL Editor
-- ============================================================

-- 1. Playlists table
create table if not exists playlists (
  id          uuid        default gen_random_uuid() primary key,
  user_id     uuid        not null references auth.users(id) on delete cascade,
  name        text        not null,
  description text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Row-level security: each user only sees/touches their own playlists
alter table playlists enable row level security;

create policy "playlists_owner"
  on playlists for all
  using      (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. Playlist ↔ Song junction table
create table if not exists playlist_songs (
  id          uuid        default gen_random_uuid() primary key,
  playlist_id uuid        not null references playlists(id) on delete cascade,
  song_id     uuid        not null references songs(id)     on delete cascade,
  position    integer     not null default 0,
  added_at    timestamptz default now(),
  unique (playlist_id, song_id)
);

alter table playlist_songs enable row level security;

-- Only allow access to junction rows whose playlist belongs to the current user
create policy "playlist_songs_owner"
  on playlist_songs for all
  using (
    exists (
      select 1 from playlists
      where playlists.id      = playlist_songs.playlist_id
        and playlists.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from playlists
      where playlists.id      = playlist_songs.playlist_id
        and playlists.user_id = auth.uid()
    )
  );
