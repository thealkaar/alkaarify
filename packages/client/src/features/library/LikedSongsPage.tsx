import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Heart, Play, Search, Sparkles, Loader2 } from 'lucide-react'
import { clsx } from 'clsx'
import { useLikes } from './LikesProvider'
import { usePlayer } from '@/features/player/PlayerProvider'
import { SongRow } from '../search/SongRow'
import { formatTime } from '@/shared/utils'

export function LikedSongsPage() {
  const { likedSongs, loading } = useLikes()
  const { playSong } = usePlayer()
  const navigate = useNavigate()
  const [filterText, setFilterText] = useState('')

  const filteredSongs = likedSongs.filter((song) => {
    if (!filterText.trim()) return true
    const q = filterText.toLowerCase()
    return song.title.toLowerCase().includes(q) || song.artist.toLowerCase().includes(q)
  })

  const totalDurationSec = likedSongs.reduce((acc, s) => acc + s.durationSec, 0)

  const handlePlayAll = () => {
    if (filteredSongs.length > 0) {
      playSong(filteredSongs[0], filteredSongs)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8 pb-32">
      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 sm:gap-8 p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-crimson-50/80 via-pure-white to-pure-canvas dark:from-crimson-950/30 dark:via-noir-900 dark:to-noir-900 border border-crimson-200 dark:border-crimson-800 shadow-lg relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-72 h-72 bg-crimson-500/10 dark:bg-crimson-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="w-36 h-36 sm:w-48 sm:h-48 rounded-3xl bg-gradient-to-tr from-crimson-600 via-crimson-700 to-crimson-900 flex items-center justify-center text-white shadow-lg shrink-0 border border-crimson-300 dark:border-crimson-700 relative z-10">
          <Heart className="w-20 h-20 fill-white drop-shadow-xl" />
        </div>

        <div className="flex-1 text-center sm:text-left space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-crimson-100/70 dark:bg-crimson-950/30 border border-crimson-300 dark:border-crimson-700 text-crimson-900 dark:text-crimson-100 text-[10px] font-mono font-bold tracking-widest uppercase shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-crimson-600 dark:text-crimson-400" />
            <span>PERSONAL MASTER VAULT</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-black font-display text-noir-950 dark:text-pure-white tracking-tight leading-none">
            Liked Songs
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
            Your private treasury of favorited high-fidelity tracks
          </p>

          <div className="flex items-center justify-center sm:justify-start gap-4 pt-3 text-xs text-neutral-500 dark:text-neutral-400 font-mono">
            <span className="text-noir-900 dark:text-pure-white font-bold">{likedSongs.length} Master Track{likedSongs.length !== 1 ? 's' : ''}</span>
            <span>•</span>
            <span>Estimated Runtime: {formatTime(totalDurationSec)}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {likedSongs.length > 0 && (
            <button
              onClick={handlePlayAll}
              className="px-8 py-3.5 bg-gradient-to-r from-crimson-600 via-crimson-700 to-crimson-900 text-white font-black rounded-2xl shadow-lg hover:from-crimson-700 hover:to-crimson-800 active:scale-95 transition-all flex items-center gap-2 text-xs font-sans tracking-wide"
            >
              <Play className="w-4 h-4 ml-0.5" />
              <span>PLAY ALL ({filteredSongs.length})</span>
            </button>
          )}
        </div>

        {likedSongs.length > 0 && (
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter within liked tracks..."
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-pure-white dark:bg-noir-800 border border-neutral-300 dark:border-noir-700 text-xs text-noir-900 dark:text-pure-white placeholder-neutral-400 focus:outline-none focus:border-crimson-500 shadow-sm transition-colors"
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-28 text-center">
          <Loader2 className="w-12 h-12 text-crimson-600 dark:text-crimson-400 animate-spin mx-auto" />
        </div>
      ) : likedSongs.length === 0 ? (
        <div className="py-24 text-center max-w-md mx-auto space-y-4 bg-pure-white dark:bg-noir-800 rounded-3xl border border-dashed border-neutral-300 dark:border-noir-700 p-10 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-crimson-50 dark:bg-crimson-950/30 text-crimson-600 dark:text-crimson-400 flex items-center justify-center mx-auto border border-crimson-200 dark:border-crimson-800 shadow-sm">
            <Heart className="w-8 h-8 fill-crimson-100 dark:fill-crimson-900/30 text-crimson-600 dark:text-crimson-400" />
          </div>
          <h3 className="text-xl font-black text-noir-900 dark:text-pure-white">No liked tracks yet</h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
            Tap the heart icon on any track to add it to your personal high-fidelity vault.
          </p>
          <Link
            to="/search"
            className="mt-3 px-6 py-2.5 bg-pure-white dark:bg-noir-800 hover:bg-neutral-100 dark:hover:bg-noir-700 text-crimson-600 dark:text-crimson-400 border border-crimson-300 dark:border-crimson-700 rounded-2xl text-xs font-bold transition-all shadow-sm active:scale-95 inline-block"
          >
            Discover Music
          </Link>
        </div>
      ) : (
        <div className="bg-pure-white dark:bg-noir-800 rounded-3xl border border-neutral-200 dark:border-noir-700 p-2 divide-y divide-neutral-200 dark:divide-noir-700 shadow-sm">
          {filteredSongs.map((song, index) => (
            <SongRow
              key={`${song.videoId}-${index}`}
              song={song}
              index={index}
              playlistQueue={filteredSongs}
            />
          ))}
        </div>
      )}
    </div>
  )
}