import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

const TRASH_DAYS = 10

export function useLibrary() {
  const { user } = useAuth()
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchSongs = useCallback(async () => {
    if (!user) { setSongs([]); setLoading(false); return }
    setLoading(true)
    const { data, error } = await supabase
      .from('songs')
      .select('*')
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    if (error) setError('Failed to load your library. Please refresh.')
    else setSongs(data)
    setLoading(false)
  }, [user])

  useEffect(() => { fetchSongs() }, [fetchSongs])

  const addSong = async (songData) => {
    const { data, error } = await supabase
      .from('songs')
      .insert([{ ...songData, user_id: user.id }])
      .select()
      .single()

    if (error) throw new Error('Could not save the song. Please try again.')
    setSongs(prev => [data, ...prev])
    return data
  }

  // Soft-delete: sets deleted_at timestamp
  const trashSong = async (id) => {
    const { error } = await supabase
      .from('songs')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw new Error('Could not move the song to trash. Please try again.')
    setSongs(prev => prev.filter(s => s.id !== id))
  }

  return { songs, loading, error, addSong, trashSong, refetch: fetchSongs }
}

export function useTrash() {
  const { user } = useAuth()
  const [trashedSongs, setTrashedSongs] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchTrash = useCallback(async () => {
    if (!user) { setTrashedSongs([]); setLoading(false); return }
    setLoading(true)

    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - TRASH_DAYS)

    // Hard-delete anything older than 10 days first
    await supabase
      .from('songs')
      .delete()
      .eq('user_id', user.id)
      .not('deleted_at', 'is', null)
      .lt('deleted_at', cutoff.toISOString())

    // Then fetch what's left in trash
    const { data } = await supabase
      .from('songs')
      .select('*')
      .eq('user_id', user.id)
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false })

    setTrashedSongs(data ?? [])
    setLoading(false)
  }, [user])

  useEffect(() => { fetchTrash() }, [fetchTrash])

  const restoreSong = async (id) => {
    const { error } = await supabase
      .from('songs')
      .update({ deleted_at: null })
      .eq('id', id)
    if (error) throw new Error('Could not restore the song. Please try again.')
    setTrashedSongs(prev => prev.filter(s => s.id !== id))
  }

  const permanentlyDelete = async (id) => {
    const { error } = await supabase.from('songs').delete().eq('id', id)
    if (error) throw new Error('Could not permanently delete the song.')
    setTrashedSongs(prev => prev.filter(s => s.id !== id))
  }

  // Days remaining before permanent deletion
  const daysRemaining = (deletedAt) => {
    const expiry = new Date(deletedAt)
    expiry.setDate(expiry.getDate() + TRASH_DAYS)
    const diff = Math.ceil((expiry - Date.now()) / (1000 * 60 * 60 * 24))
    return Math.max(0, diff)
  }

  return { trashedSongs, loading, restoreSong, permanentlyDelete, daysRemaining, refetch: fetchTrash }
}
