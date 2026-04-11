import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

// ── All playlists for the current user ───────────────────────────────────────
export function usePlaylists() {
  const { user } = useAuth()
  const [playlists, setPlaylists] = useState([])
  const [loading,   setLoading]   = useState(true)

  const fetchPlaylists = useCallback(async () => {
    if (!user) { setPlaylists([]); setLoading(false); return }
    setLoading(true)

    // Fetch playlists with all their joined songs (for count + cover thumbnail)
    const { data } = await supabase
      .from('playlists')
      .select(`*, playlist_songs(position, songs(thumbnail))`)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    setPlaylists(data ?? [])
    setLoading(false)
  }, [user])

  useEffect(() => { fetchPlaylists() }, [fetchPlaylists])

  const createPlaylist = async (name) => {
    const { data, error } = await supabase
      .from('playlists')
      .insert([{ name: name.trim(), user_id: user.id }])
      .select()
      .single()
    if (error) throw error
    // Optimistic update — new playlist has no songs yet
    setPlaylists((prev) => [{ ...data, playlist_songs: [] }, ...prev])
    return data
  }

  const deletePlaylist = async (id) => {
    const { error } = await supabase.from('playlists').delete().eq('id', id)
    if (error) throw error
    setPlaylists((prev) => prev.filter((p) => p.id !== id))
  }

  const renamePlaylist = async (id, name) => {
    const { data, error } = await supabase
      .from('playlists')
      .update({ name: name.trim(), updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    setPlaylists((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)))
    return data
  }

  return { playlists, loading, createPlaylist, deletePlaylist, renamePlaylist, refetch: fetchPlaylists }
}

// ── Single playlist detail (songs in order) ──────────────────────────────────
export function usePlaylistDetail(playlistId) {
  const { user } = useAuth()
  const [playlist, setPlaylist] = useState(null)
  const [songs,    setSongs]    = useState([])
  const [loading,  setLoading]  = useState(true)

  const fetch = useCallback(async () => {
    if (!user || !playlistId) return
    setLoading(true)

    const [{ data: pl }, { data: ps }] = await Promise.all([
      supabase.from('playlists').select('*').eq('id', playlistId).single(),
      supabase
        .from('playlist_songs')
        .select('position, added_at, songs(*)')
        .eq('playlist_id', playlistId)
        .order('position', { ascending: true })
        .order('added_at', { ascending: true }),
    ])

    setPlaylist(pl)
    setSongs(ps?.map((r) => r.songs).filter(Boolean) ?? [])
    setLoading(false)
  }, [user, playlistId])

  useEffect(() => { fetch() }, [fetch])

  const removeSong = async (songId) => {
    const { error } = await supabase
      .from('playlist_songs')
      .delete()
      .eq('playlist_id', playlistId)
      .eq('song_id', songId)
    if (error) throw error
    setSongs((prev) => prev.filter((s) => s.id !== songId))
  }

  return { playlist, songs, loading, removeSong, refetch: fetch }
}

// ── Standalone: add a song to a playlist (used from AddToPlaylistModal) ──────
export async function addSongToPlaylist(playlistId, songId) {
  // Determine next position
  const { data: existing } = await supabase
    .from('playlist_songs')
    .select('position')
    .eq('playlist_id', playlistId)
    .order('position', { ascending: false })
    .limit(1)

  const position = existing?.[0]?.position != null ? existing[0].position + 1 : 0

  const { error } = await supabase
    .from('playlist_songs')
    .insert([{ playlist_id: playlistId, song_id: songId, position }])

  if (error) {
    if (error.code === '23505') throw new Error('already_in_playlist')
    throw error
  }
}

// ── Check which playlists already contain a given song ───────────────────────
export async function getPlaylistsContainingSong(songId) {
  const { data } = await supabase
    .from('playlist_songs')
    .select('playlist_id')
    .eq('song_id', songId)
  return new Set((data ?? []).map((r) => r.playlist_id))
}
