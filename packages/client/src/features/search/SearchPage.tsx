import { useState, useEffect } from 'react'
import { useSearch, useNavigate, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Grid, List, Play, Pause, Sparkles, Compass, Heart, Flame, Loader2 } from 'lucide-react'
import { clsx } from 'clsx'
import { api } from '@/shared/utils/api'
import { type Track } from '@alkaarify/core'
import { SearchBar } from './SearchBar'
import { SongCard } from './SongCard'
import { SongRow } from './SongRow'
import { usePlayer } from '@/features/player/PlayerProvider'
import { useLikes } from '@/features/library/LikesProvider'
import { formatTime } from '@/shared/utils'

const BROWSE_CATEGORIES = [
  { id: 'pop', name: 'Pop Hits', query: 'Top Pop Hits 2026', gradient: 'from-pink-600 to-rose-900' },
  { id: 'hiphop', name: 'Hip-Hop & Rap', query: 'Hip Hop Rap Hits', gradient: 'from-amber-600 to-yellow-900' },
  { id: 'electronic', name: 'Dance & EDM', query: 'Electronic Dance Music EDM', gradient: 'from-indigo-600 to-blue-900' },
  { id: 'rock', name: 'Rock Classics', query: 'Rock Classics Rock Anthems', gradient: 'from-red-600 to-amber-950' },
  { id: 'lofi', name: 'Lo-Fi Chill Beats', query: 'Lofi Chill Beats Study', gradient: 'from-emerald-600 to-teal-950' },
  { id: 'chill', name: 'Acoustic & Chill', query: 'Acoustic Chill Coffeehouse', gradient: 'from-sky-600 to-slate-900' },
  { id: 'classical', name: 'Neo-Classical', query: 'Classical Piano Orchestral', gradient: 'from-purple-600 to-indigo-950' },
  { id: 'ambient', name: 'Ambient & Space', query: 'Deep Ambient Synthwave', gradient: 'from-cyan-600 to-blue-950' },
  { id: 'rnb', name: 'R&B & Soul', query: 'Modern R&B Soul Hits', gradient: 'from-fuchsia-600 to-pink-950' },
  { id: 'indie', name: 'Indie & Alt', query: 'Indie Alternative Rock', gradient: 'from-teal-600 to-emerald-950' },
  { id: 'jazz', name: 'Smooth Jazz', query: 'Smooth Jazz Instrumental', gradient: 'from-orange-600 to-amber-950' },
  { id: 'workout', name: 'Workout Energy', query: 'Workout Motivation High Energy EDM', gradient: 'from-rose-600 to-red-950' },
]

export function SearchPage() {
  const { playSong, pauseSong, currentSong, isPlaying } = usePlayer()
  const { isLiked, toggleLike } = useLikes()
  const search = useSearch({ from: '/search', select: s => ({ q: s.q, page: s.page }) })
  const navigate = useNavigate()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchResults, setSearchResults] = useState<Track[]>([])
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    if (search.q) {
      performSearch(search.q, search.page)
    } else {
      setSearchResults([])
    }
  }, [search.q, search.page])

  const performSearch = async (query: string, page = 1) => {
    if (!query.trim()) return
    setIsSearching(true)
    try {
      const res = await api.get('/search', { params: { q: query.trim(), limit: 24, page } })
      setSearchResults(res.data.results || [])
    } catch (err) {
      console.error('Search failed:', err)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const topResult = searchResults[0]
  const otherResults = searchResults.slice(1)
  const top4Songs = searchResults.slice(0, 4)

  const isTopResultPlaying = topResult && currentSong && currentSong.videoId === topResult.videoId && isPlaying

  const handleToggleTopResult = () => {
    if (!topResult) return
    if (isTopResultPlaying) pauseSong()
    else playSong(topResult, searchResults)
  }

  const handlePlayAll = () => {
    if (searchResults.length > 0) playSong(searchResults[0], searchResults)
  }

  return (
    <div className="space-y-8 pb-36 px-4 sm:px-8 max-w-7xl mx-auto pt-4">
      <div className="max-w-2xl">
        <SearchBar
          initialQuery={search.q}
          placeholder="Search songs, artists, albums, or paste YouTube link..."
          onSearch={(q) => navigate({ to: '/search', search: { q, page: 1 } })}
        />
      </div>

      {!search.q && searchResults.length === 0 && !isSearching && (
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 border-b border-pure-border dark:border-noir-700 pb-3">
            <div className="p-2 rounded-xl bg-crimson-50 dark:bg-crimson-950/30 text-crimson-600 dark:text-crimson-400 border border-crimson-200 dark:border-crimson-800">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-noir-900 dark:text-pure-white">Browse All</h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Explore popular categories and curated collections</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {BROWSE_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/search?${cat.query}`}
                className={`group relative h-36 rounded-3xl bg-gradient-to-br ${cat.gradient} p-4 flex flex-col justify-between overflow-hidden shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300`}
              >
                <h3 className="text-base sm:text-lg font-black text-white">{cat.name}</h3>
                <div className="absolute -right-2 -bottom-2 w-20 h-20 opacity-25 group-hover:opacity-45 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                  <Sparkles className="w-full h-full text-white" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold text-white/80 uppercase tracking-wider">DISCOVER</span>
                  <div className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play className="w-3.5 h-3.5 ml-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {isSearching && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="p-4 rounded-3xl bg-pure-white dark:bg-noir-800 border border-pure-border dark:border-noir-700 animate-pulse space-y-3">
              <div className="aspect-square rounded-2xl bg-neutral-200 dark:bg-noir-700" />
              <div className="h-4 bg-neutral-200 dark:bg-noir-700 rounded w-3/4" />
              <div className="h-3 bg-neutral-100 dark:bg-noir-700 rounded w-1/2" />
            </div>
          ))}
        </div>
      )}

      {!isSearching && searchResults.length > 0 && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {topResult && (
              <div className="lg:col-span-5 space-y-3">
                <h3 className="text-lg font-black text-noir-900 dark:text-pure-white">Top Result</h3>
                <button
                  onClick={handleToggleTopResult}
                  className="group relative p-6 rounded-3xl bg-pure-white dark:bg-noir-800 hover:bg-neutral-50 dark:hover:bg-noir-700 border border-pure-border dark:border-noir-700 hover:border-crimson-300 dark:hover:border-crimson-700 transition-all cursor-pointer flex flex-col justify-between h-[230px]"
                >
                  <div className="flex items-start gap-4">
                    <img src={topResult.thumbnailUrl} alt={topResult.title} className="w-24 h-24 rounded-2xl object-cover shadow-md border border-pure-border dark:border-noir-700 shrink-0 group-hover:scale-105 transition-transform" />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xl font-black text-noir-900 dark:text-pure-white group-hover:text-crimson-600 truncate transition-colors">{topResult.title}</h4>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 truncate">{topResult.artist}</p>
                      <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-crimson-50 dark:bg-crimson-950/30 border border-crimson-200 dark:border-crimson-800 text-crimson-800 dark:text-crimson-300 text-[10px] font-mono font-bold uppercase tracking-widest">
                        SONG • {topResult.duration}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">Master Lossless Audio</span>
                    <button onClick={(e) => { e.stopPropagation(); handleToggleTopResult(); }} className="w-12 h-12 rounded-full bg-gradient-to-tr from-crimson-900 via-crimson-800 to-crimson-700 text-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all">
                      {isTopResultPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                    </button>
                  </div>
                </button>
              </div>
            )}

            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-noir-900 dark:text-pure-white">Songs</h3>
                <button onClick={handlePlayAll} className="px-4 py-1.5 rounded-xl bg-gradient-to-tr from-crimson-900 via-crimson-800 to-crimson-700 text-white text-xs font-black hover:opacity-95 transition-all flex items-center gap-1.5 shadow-lg">
                  <Play className="w-3.5 h-3.5 ml-0.5" />
                  <span>PLAY ALL</span>
                </button>
              </div>
              <div className="bg-pure-white dark:bg-noir-800 rounded-3xl border border-pure-border dark:border-noir-700 p-2 divide-y divide-neutral-200 dark:divide-noir-700 shadow-sm">
                {top4Songs.map((song, idx) => (
                  <SongRow key={song.videoId} song={song} index={idx} playlistQueue={searchResults} showIndex={false} />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-pure-border dark:border-noir-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-noir-900 dark:text-pure-white">All Results ({searchResults.length})</h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Query results for &quot;{search.q}&quot;</p>
              </div>
              <div className="flex items-center gap-1 bg-pure-white dark:bg-noir-800 p-1 rounded-xl border border-pure-border dark:border-noir-700 shadow-sm">
                <button onClick={() => setViewMode('grid')} className={clsx('p-1.5 rounded-lg transition-all', viewMode === 'grid' ? 'bg-crimson-600 text-white shadow-sm' : 'text-neutral-500 hover:text-noir-900 dark:hover:text-pure-white')}>
                  <Grid className="w-4 h-4" />
                </button>
                <button onClick={() => setViewMode('list')} className={clsx('p-1.5 rounded-lg transition-all', viewMode === 'list' ? 'bg-crimson-600 text-white shadow-sm' : 'text-neutral-500 hover:text-noir-900 dark:hover:text-pure-white')}>
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {searchResults.map((song) => (
                  <SongCard key={song.videoId} song={song} playlistQueue={searchResults} />
                ))}
              </div>
            ) : (
              <div className="bg-pure-white dark:bg-noir-800 rounded-3xl border border-pure-border dark:border-noir-700 p-2 divide-y divide-neutral-200 dark:divide-noir-700 shadow-sm">
                {searchResults.map((song, idx) => (
                  <SongRow key={song.videoId} song={song} index={idx} playlistQueue={searchResults} showIndex={true} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {!isSearching && search.q && searchResults.length === 0 && (
        <div className="text-center py-20 bg-pure-white dark:bg-noir-800 rounded-3xl border border-pure-border dark:border-noir-700 shadow-sm max-w-lg mx-auto p-8 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-crimson-50 dark:bg-crimson-950/30 border border-crimson-200 dark:border-crimson-800 flex items-center justify-center text-crimson-600 dark:text-crimson-400 mx-auto">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-noir-900 dark:text-pure-white">No Tracks Found</h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">We couldn&apos;t find any results for &quot;{search.q}&quot;. Check your spelling or try searching for another artist or track name.</p>
        </div>
      )}
    </div>
  )
}