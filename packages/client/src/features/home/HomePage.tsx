import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { AudioWaveform as Waveform, Play, Pause, Plus, Compass, Sparkles, TrendingUp, Flame, ChevronRight, Heart, Loader2 } from 'lucide-react'
import { clsx } from 'clsx'
import { api } from '@/shared/utils/api'
import { type Track } from '@alkaarify/core'
import { SongCard } from '../search/SongCard'
import { SongRow } from '../search/SongRow'
import { usePlayer } from '@/features/player/PlayerProvider'
import { useLikes } from '@/features/library/LikesProvider'
import { usePlaylists } from '@/features/library/PlaylistsProvider'
import { formatTime } from '@/shared/utils'

const GENRE_CATEGORIES = [
  { id: 'pop', name: 'Pop Hits', query: 'Top Pop Hits 2026', gradient: 'from-pink-600 to-rose-900', accent: '#f43f5e' },
  { id: 'hiphop', name: 'Hip-Hop & Rap', query: 'Hip Hop Rap Hits', gradient: 'from-amber-600 to-yellow-900', accent: '#f59e0b' },
  { id: 'electronic', name: 'Dance & EDM', query: 'Electronic Dance Music EDM', gradient: 'from-indigo-600 to-blue-900', accent: '#6366f1' },
  { id: 'rock', name: 'Rock Classics', query: 'Rock Classics Rock Anthems', gradient: 'from-red-600 to-amber-950', accent: '#ef4444' },
  { id: 'lofi', name: 'Lo-Fi Chill Beats', query: 'Lofi Chill Beats Study', gradient: 'from-emerald-600 to-teal-950', accent: '#10b981' },
  { id: 'chill', name: 'Acoustic & Chill', query: 'Acoustic Chill Coffeehouse', gradient: 'from-sky-600 to-slate-900', accent: '#0ea5e9' },
  { id: 'classical', name: 'Neo-Classical', query: 'Classical Piano Orchestral', gradient: 'from-purple-600 to-indigo-950', accent: '#a855f7' },
  { id: 'ambient', name: 'Ambient & Space', query: 'Deep Ambient Synthwave', gradient: 'from-cyan-600 to-blue-950', accent: '#06b6d4' },
]

export function HomePage() {
  const { playSong, pauseSong, currentSong, isPlaying } = usePlayer()
  const { likedSongs } = useLikes()
  const { playlists, openCreateModal } = usePlaylists()
  const navigate = useNavigate()

  const [topHits, setTopHits] = useState<Track[]>([])
  const [spotlightTrack, setSpotlightTrack] = useState<Track | null>(null)
  const [loading, setLoading] = useState(true)

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  const { data } = useQuery({
    queryKey: ['home-catalog'],
    queryFn: async () => {
      const res = await api.get('/search', { params: { q: '', limit: 16 } })
      return res.data.results as Track[]
    },
    staleTime: 1000 * 60 * 10,
  })

  useEffect(() => {
    if (data) {
      setTopHits(data)
      if (data.length > 0) setSpotlightTrack(data[0])
      setLoading(false)
    }
  }, [data])

  const isSpotlightPlaying = spotlightTrack && currentSong && currentSong.videoId === spotlightTrack.videoId && isPlaying

  const handleToggleSpotlight = () => {
    if (!spotlightTrack) return
    if (isSpotlightPlaying) {
      pauseSong()
    } else {
      playSong(spotlightTrack, topHits)
    }
  }

  return (
    <div className="space-y-10 pb-36 px-4 sm:px-8 max-w-7xl mx-auto pt-4">
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-black text-noir-900 dark:text-pure-white tracking-tight font-display">
            {getGreeting()}
          </h1>
          <div className="hidden sm:flex items-center gap-2">
            <Waveform className="w-5 h-5 text-crimson-600 dark:text-crimson-400 animate-pulse" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Link
            to="/liked"
            className="group relative flex items-center justify-between p-3 rounded-2xl bg-pure-white dark:bg-noir-800 hover:bg-crimson-50/50 dark:hover:bg-crimson-950/30 border border-pure-border dark:border-noir-700 hover:border-crimson-300 dark:hover:border-crimson-700 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-lg overflow-hidden"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-crimson-600 via-crimson-700 to-crimson-900 flex items-center justify-center shrink-0 shadow-lg">
                <Heart className="w-7 h-7 fill-white text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-mono font-bold text-crimson-600 dark:text-crimson-400 uppercase tracking-wider">FAVORITES</p>
                <h3 className="text-sm font-bold text-noir-900 dark:text-pure-white group-hover:text-crimson-600 dark:group-hover:text-crimson-400 truncate transition-colors">
                  Liked Songs
                </h3>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono">
                  {likedSongs.length} track{likedSongs.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {likedSongs.length > 0 && (
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); playSong(likedSongs[0], likedSongs); }}
                className="w-10 h-10 rounded-full bg-gradient-to-tr from-crimson-900 via-crimson-800 to-crimson-700 text-white flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 transition-all mr-2"
                title="Play Liked Songs"
              >
                <Play className="w-4 h-4 ml-0.5" />
              </button>
            )}
          </Link>

          {topHits.slice(0, 4).map((track) => {
            const isThisPlaying = currentSong && currentSong.videoId === track.videoId && isPlaying
            return (
              <Link
                key={track.videoId}
                to="#"
                onClick={(e) => { e.preventDefault(); isThisPlaying ? pauseSong() : playSong(track, topHits); }}
                className="group relative flex items-center justify-between p-3 rounded-2xl bg-pure-white dark:bg-noir-800 hover:bg-neutral-50 dark:hover:bg-noir-700 border border-pure-border dark:border-noir-700 hover:border-crimson-300 dark:hover:border-crimson-700 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-lg overflow-hidden"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img src={track.thumbnailUrl} alt={track.title} className="w-14 h-14 rounded-xl object-cover shrink-0 shadow-sm" />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-noir-900 dark:text-pure-white group-hover:text-crimson-600 dark:group-hover:text-crimson-400 truncate transition-colors">
                      {track.title}
                    </h4>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">{track.artist}</p>
                  </div>
                </div>

                <button
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); isThisPlaying ? pauseSong() : playSong(track, topHits); }}
                  className={clsx(
                    'w-10 h-10 rounded-full flex items-center justify-center transition-all mr-2 shadow-lg',
                    isThisPlaying
                      ? 'bg-gradient-to-tr from-crimson-900 to-crimson-700 text-white opacity-100'
                      : 'bg-gradient-to-tr from-crimson-900 to-crimson-700 text-white opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95'
                  )}
                  title={isThisPlaying ? 'Pause' : 'Play'}
                >
                  {isThisPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
              </Link>
            )
          })}

          <Link
            to="/search"
            onClick={(e) => { e.preventDefault(); openCreateModal(); }}
            className="group relative flex items-center gap-3.5 p-3 rounded-2xl bg-pure-white dark:bg-noir-800 hover:bg-neutral-50 dark:hover:bg-noir-700 border border-dashed border-neutral-300 dark:border-noir-700 hover:border-crimson-400 dark:hover:border-crimson-600 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-lg"
          >
            <div className="w-14 h-14 rounded-xl bg-crimson-50 dark:bg-crimson-950/30 border border-crimson-200 dark:border-crimson-800 flex items-center justify-center text-crimson-600 dark:text-crimson-400 shrink-0 group-hover:scale-105 transition-transform">
              <Plus className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-noir-900 dark:text-pure-white group-hover:text-crimson-600 dark:group-hover:text-crimson-400 truncate transition-colors">
                Create Playlist
              </h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                Curate custom track collections
              </p>
            </div>
          </Link>
        </div>
      </section>

      {spotlightTrack && (
        <section className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-crimson-50/80 via-pure-white to-pure-canvas dark:from-crimson-950/30 dark:via-noir-900 dark:to-noir-900 border border-crimson-200 dark:border-crimson-800 shadow-lg p-6 sm:p-8">
          <div className="absolute top-0 right-0 w-96 h-96 bg-crimson-500/5 dark:bg-crimson-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 text-center sm:text-left">
              <div className="relative w-40 h-40 sm:w-48 sm:h-48 rounded-2xl overflow-hidden shadow-2xl border border-neutral-200 dark:border-noir-700 shrink-0 group">
                <img src={spotlightTrack.thumbnailUrl} alt={spotlightTrack.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-crimson-100/70 dark:bg-crimson-950/30 border border-crimson-300 dark:border-crimson-700 text-crimson-900 dark:text-crimson-100 text-[11px] font-mono font-bold tracking-widest uppercase shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-crimson-600 dark:text-crimson-400" />
                  <span>FEATURED MASTER TRACK</span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-black text-noir-950 dark:text-pure-white font-display tracking-tight leading-tight">
                  {spotlightTrack.title}
                </h2>

                <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 font-sans font-medium">
                  {spotlightTrack.artist}
                </p>

                <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">
                  Lossless Audio ALAC • 24-bit / 48kHz Master Quality
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={handleToggleSpotlight}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-crimson-900 via-crimson-800 to-crimson-700 hover:from-crimson-800 hover:to-crimson-600 text-white font-black text-sm transition-all active:scale-95 shadow-lg flex items-center gap-2"
              >
                {isSpotlightPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>PAUSE</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 ml-0.5" />
                    <span>STREAM NOW</span>
                  </>
                )}
              </button>

              <Link
                to={`/search?${spotlightTrack.artist}`}
                className="px-5 py-3.5 rounded-2xl bg-pure-white dark:bg-noir-800 hover:bg-neutral-100 dark:hover:bg-noir-700 border border-neutral-300 dark:border-noir-700 text-noir-900 dark:text-pure-white text-xs font-bold transition-all active:scale-95 shadow-sm"
              >
                More from Artist
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-pure-border dark:border-noir-700 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-crimson-50 dark:bg-crimson-950/30 text-crimson-600 dark:text-crimson-400 border border-crimson-200 dark:border-crimson-800 shadow-sm">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-noir-900 dark:text-pure-white tracking-tight font-display">
                Today's Top Hits
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 font-sans">
                The most played tracks streaming worldwide right now
              </p>
            </div>
          </div>

          <Link to="/search" className="text-xs font-bold text-crimson-600 dark:text-crimson-400 hover:text-crimson-900 dark:hover:text-crimson-300 flex items-center gap-1 transition-colors">
            <span>See all</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="p-4 rounded-3xl bg-pure-white dark:bg-noir-800 border border-neutral-200 dark:border-noir-700 animate-pulse space-y-3 shadow-sm">
                <div className="aspect-square rounded-2xl bg-neutral-200 dark:bg-noir-700" />
                <div className="h-4 bg-neutral-200 dark:bg-noir-700 rounded w-3/4" />
                <div className="h-3 bg-neutral-100 dark:bg-noir-700 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {topHits.slice(0, 12).map((song) => (
              <SongCard key={song.videoId} song={song} playlistQueue={topHits} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-pure-border dark:border-noir-700 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-crimson-50 dark:bg-crimson-950/30 text-crimson-600 dark:text-crimson-400 border border-crimson-200 dark:border-crimson-800 shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-noir-900 dark:text-pure-white tracking-tight font-display">
                Browse Moods & Genres
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 font-sans">
                Explore curated sonic landscapes crafted for every mood
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {GENRE_CATEGORIES.map((genre) => (
            <Link
              key={genre.id}
              to={`/search?${genre.query}`}
              className={`group relative h-32 rounded-3xl bg-gradient-to-br ${genre.gradient} p-4 flex flex-col justify-between overflow-hidden cursor-pointer shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-white/10`}
            >
              <div className="flex items-center justify-between relative z-10">
                <h3 className="text-base sm:text-lg font-black text-white font-display tracking-tight leading-tight">
                  {genre.name}
                </h3>
              </div>

              <div className="absolute -right-2 -bottom-2 w-20 h-20 opacity-25 group-hover:opacity-45 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 text-white">
                <Sparkles className="w-full h-full" />
              </div>

              <div className="relative z-10 flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-white/80 uppercase tracking-wider">
                  EXPLORE
                </span>
                <div className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <Play className="w-3.5 h-3.5 ml-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {topHits.length > 5 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-pure-border dark:border-noir-700 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-crimson-50 dark:bg-crimson-950/30 text-crimson-600 dark:text-crimson-400 border border-crimson-200 dark:border-crimson-800 shadow-sm">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-noir-900 dark:text-pure-white tracking-tight font-display">
                  Global Top 5 Countdown
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 font-sans">
                  The hottest tracks climbing the global streaming charts
                </p>
              </div>
            </div>
          </div>

          <div className="bg-pure-white dark:bg-noir-800 rounded-3xl border border-neutral-200 dark:border-noir-700 p-2 divide-y divide-neutral-200 dark:divide-noir-700 shadow-sm">
            {topHits.slice(0, 5).map((song, idx) => (
              <SongRow key={song.videoId} song={song} index={idx} playlistQueue={topHits} showIndex={true} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}