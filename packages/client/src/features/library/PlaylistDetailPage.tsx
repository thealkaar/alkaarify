import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Play, Edit2, Trash2, Library, Loader2, Plus, ArrowUp, ArrowDown, Sparkles, Disc3 } from 'lucide-react'
import { clsx } from 'clsx'
import { api } from '@/shared/utils/api'
import { type Playlist, type Track } from '@alkaarify/core'
import { usePlaylists } from './PlaylistsProvider'
import { usePlayer } from '@/features/player/PlayerProvider'
import { SongRow } from '../search/SongRow'
import { formatTime } from '@/shared/utils'
import { useToast } from '@/shared/context/ToastContext'

export function PlaylistDetailPage() {
  const { playlistId } = useParams({ from: '/playlist/$playlistId', select: p => p.playlistId })
  const navigate = useNavigate()
  const { openEditModal, handleDeletePlaylist, handleRemoveSong, handleReorderSongs } = usePlaylists()
  const { playSong } = usePlayer()
  const queryClient = useQueryClient()

  const { error: toastError, info: toastInfo, success: toastSuccess } = useToast()
  const [playlist, setPlaylist] = useState<Playlist | null>(null)
  const [songs, setSongs] = useState<Track[]>([])
  const [loading, setLoading] = useState(true)

  const fetchPlaylistData = useCallback(async () => {
    if (!playlistId) return
    try {
      setLoading(true)
      const res = await api.get(`/playlists/${playlistId}`)
      setPlaylist(res.data.playlist)
      setSongs(res.data.songs || [])
    } catch (err) {
      console.error('Failed to load playlist:', err)
      toastError('Failed to load playlist')
    } finally {
      setLoading(false)
    }
  }, [playlistId])

  useEffect(() => {
    fetchPlaylistData()
  }, [fetchPlaylistData])

  const handlePlayAll = () => {
    if (songs.length > 0) {
      playSong(songs[0], songs)
    }
  }

  const handleRemove = async (song: Track) => {
    const success = await handleRemoveSong(playlistId, song.id!)
    if (success) {
      setSongs(prev => prev.filter(s => s.id !== song.id))
    }
  }

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${playlist?.name}"?`)) return
    const success = await handleDeletePlaylist(playlistId)
    if (success) {
      navigate({ to: '/library' })
    }
  }

  const handleMove = async (index: number, direction: number) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= songs.length) return

    const newSongs = [...songs]
    const [moved] = newSongs.splice(index, 1)
    newSongs.splice(targetIndex, 0, moved)

    setSongs(newSongs)

    const songIds = newSongs.map(s => s.id!)
    await handleReorderSongs(playlistId, songIds)
  }

  if (loading) {
    return (
      <div className="py-28 text-center">
        <Loader2 className="w-12 h-12 text-crimson-600 dark:text-crimson-400 animate-spin mx-auto" />
      </div>
    )
  }

  if (!playlist) {
    return (
      <div className="py-24 text-center max-w-md mx-auto space-y-4">
        <h3 className="text-xl font-black text-noir-900 dark:text-pure-white">Playlist not found</h3>
        <Link to="/search" className="text-sm text-crimson-600 dark:text-crimson-400 hover:underline font-bold">
          Return to Browse
        </Link>
      </div>
    )
  }

  const coverImage = songs[0]?.thumbnailUrl || null
  const totalDurationSec = songs.reduce((acc, s) => acc + s.durationSec, 0)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8 pb-32">
      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 sm:gap-8 p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-crimson-50/80 via-pure-white to-pure-canvas dark:from-crimson-950/30 dark:via-noir-900 dark:to-noir-900 border border-crimson-200 dark:border-crimson-800 shadow-lg relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-crimson-500/10 dark:bg-crimson-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="w-36 h-36 sm:w-48 sm:h-48 rounded-3xl bg-pure-white dark:bg-noir-800 overflow-hidden shadow-2xl shrink-0 flex items-center justify-center border border-neutral-200 dark:border-noir-700 ring-1 ring-crimson-300 dark:ring-crimson-700 relative z-10">
          {coverImage ? (
            <img src={coverImage} alt={playlist.name} className="w-full h-full object-cover" />
          ) : (
            <Library className="w-20 h-20 text-crimson-600 dark:text-crimson-400/40" />
          )}
        </div>

        <div className="flex-1 text-center sm:text-left space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-crimson-100/70 dark:bg-crimson-950/30 border border-crimson-300 dark:border-crimson-700 text-crimson-900 dark:text-crimson-100 text-[10px] font-mono font-bold tracking-widest uppercase shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-crimson-600 dark:text-crimson-400" />
            <span>MASTER PLAYLIST SUITE</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-black font-display text-noir-950 dark:text-pure-white tracking-tight leading-none">
            {playlist.name}
          </h1>
          {playlist.description && (
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 max-w-xl">
              {playlist.description}
            </p>
          )}

          <div className="flex items-center justify-center sm:justify-start gap-4 pt-3 text-xs text-neutral-500 dark:text-neutral-400 font-mono">
            <span className="text-noir-900 dark:text-pure-white font-bold">{songs.length} Master Track{songs.length !== 1 ? 's' : ''}</span>
            <span>•</span>
            <span>Runtime: {formatTime(totalDurationSec)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {songs.length > 0 && (
            <button
              onClick={handlePlayAll}
              className="px-8 py-3.5 bg-gradient-to-r from-crimson-600 via-crimson-700 to-crimson-900 text-white font-black rounded-2xl shadow-lg hover:from-crimson-700 hover:to-crimson-800 active:scale-95 transition-all flex items-center gap-2 text-xs font-sans tracking-wide"
            >
              <Play className="w-4 h-4 ml-0.5" />
              <span>PLAY ALL ({songs.length})</span>
            </button>
          )}

          <button
            onClick={() => openEditModal(playlist)}
            className="p-3.5 bg-pure-white dark:bg-noir-800 hover:bg-neutral-100 dark:hover:bg-noir-700 text-neutral-600 dark:text-neutral-400 hover:text-noir-900 dark:hover:text-pure-white border border-neutral-300 dark:border-noir-700 rounded-2xl transition-all active:scale-95 shadow-sm"
            title="Edit playlist metadata"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            onClick={handleDelete}
            className="p-3.5 bg-pure-white dark:bg-noir-800 hover:bg-crimson-50 dark:hover:bg-crimson-950/30 text-neutral-500 dark:text-neutral-400 hover:text-crimson-600 dark:hover:text-crimson-400 border border-neutral-300 dark:border-noir-700 hover:border-crimson-300 dark:hover:border-crimson-700 rounded-2xl transition-all active:scale-95 shadow-sm"
            title="Delete playlist"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <Link
          to="/search"
          className="px-5 py-2.5 rounded-2xl bg-pure-white dark:bg-noir-800 border border-crimson-300 dark:border-crimson-700 text-xs font-bold text-crimson-600 dark:text-crimson-400 hover:bg-crimson-50 dark:hover:bg-crimson-950/30 transition-all flex items-center gap-2 shadow-sm active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Tracks</span>
        </Link>
      </div>

      {songs.length === 0 ? (
        <div className="py-24 text-center max-w-md mx-auto space-y-4 bg-pure-white dark:bg-noir-800 rounded-3xl border border-dashed border-neutral-300 dark:border-noir-700 p-10 shadow-sm">
          <Disc3 className="w-14 h-14 text-neutral-400 dark:text-neutral-500 mx-auto animate-spin-slow" />
          <h3 className="text-xl font-black text-noir-900 dark:text-pure-white">This playlist is empty</h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
            Search tracks and add them to curate this session.
          </p>
          <Link to="/search" className="mt-3 px-6 py-2.5 bg-pure-white dark:bg-noir-800 hover:bg-neutral-100 dark:hover:bg-noir-700 text-crimson-600 dark:text-crimson-400 border border-crimson-300 dark:border-crimson-700 rounded-2xl text-xs font-bold transition-all shadow-sm active:scale-95 inline-block">
            Search Tracks
          </Link>
        </div>
      ) : (
        <div className="bg-pure-white dark:bg-noir-800 rounded-3xl border border-neutral-200 dark:border-noir-700 p-2 divide-y divide-neutral-200 dark:divide-noir-700 shadow-sm">
          {songs.map((song, index) => (
            <div key={`${song.id}-${song.videoId}`} className="group relative flex items-center">
              <div className="flex-1 min-w-0">
                <SongRow
                  song={song}
                  index={index}
                  playlistQueue={songs}
                  onRemove={handleRemove}
                />
              </div>

              <div className="hidden group-hover:flex items-center gap-1 pr-3">
                <button
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                  className="p-1.5 text-neutral-400 hover:text-crimson-600 disabled:opacity-20 hover:bg-neutral-100 dark:hover:bg-noir-700 rounded-xl transition-colors"
                  title="Move track up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  disabled={index === songs.length - 1}
                  onClick={() => handleMove(index, 1)}
                  className="p-1.5 text-neutral-400 hover:text-crimson-600 disabled:opacity-20 hover:bg-neutral-100 dark:hover:bg-noir-700 rounded-xl transition-colors"
                  title="Move track down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}