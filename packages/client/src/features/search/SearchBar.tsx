import { useState, useEffect, useRef, useCallback } from 'react'
import { Search, X, Loader2 } from 'lucide-react'
import { clsx } from 'clsx'
import { usePlayer } from '@/features/player/PlayerProvider'
import { api } from '@/shared/utils/api'
import { type Track } from '@alkaarify/core'
import { debounce } from '@/shared/utils'
import { AnimatePresence, motion } from 'framer-motion'

interface SearchBarProps {
  initialQuery?: string
  placeholder?: string
  onSearch?: (query: string) => void
  autoFocus?: boolean
}

export function SearchBar({ initialQuery = '', placeholder = 'Search songs, artists, albums...', onSearch, autoFocus = false }: SearchBarProps) {
  const { playSong } = usePlayer()
  const [query, setQuery] = useState(initialQuery)
  const [suggestions, setSuggestions] = useState<Track[]>([])
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const debouncedSearch = useCallback(
    debounce(async (q: string) => {
      if (!q.trim()) {
        setSuggestions([])
        setIsOpen(false)
        return
      }
      setLoading(true)
      setIsOpen(true)
      try {
        const res = await api.get('/search', { params: { q: q.trim(), limit: 5 } })
        setSuggestions(res.data.results || [])
      } catch (err) {
        console.error('Search suggestions failed:', err)
      } finally {
        setLoading(false)
      }
    }, 300),
    []
  )

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    setQuery(initialQuery)
  }, [initialQuery])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setQuery(val)
    debouncedSearch(val)
  }

  const handleFocus = () => {
    if (query.trim() && suggestions.length > 0) {
      setIsOpen(true)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    setIsOpen(false)
    onSearch?.(query.trim())
  }

  const handleClear = () => {
    setQuery('')
    setSuggestions([])
    setIsOpen(false)
  }

  const handleSelectSuggestion = (song: Track) => {
    setIsOpen(false)
    playSong(song)
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
            {loading ? <Loader2 className="w-5 h-5 animate-spin text-crimson-600" /> : <Search className="w-5 h-5 text-crimson-600" />}
          </div>
          <input
            type="text"
            value={query}
            onChange={handleChange}
            onFocus={handleFocus}
            placeholder={placeholder}
            autoFocus={autoFocus}
            className={clsx(
              'w-full bg-pure-white dark:bg-noir-800 border border-pure-border dark:border-noir-700 rounded-2xl',
              'px-12 py-3 text-noir-900 dark:text-pure-white placeholder-neutral-400',
              'focus:outline-none focus:border-crimson-500 focus:ring-2 focus:ring-crimson-500/20',
              'transition-all duration-200'
            )}
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-neutral-400 hover:text-noir-900 dark:hover:text-pure-white rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </form>

      <AnimatePresence>
        {isOpen && query.trim() && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute left-0 right-0 top-full mt-2 glass-dropdown rounded-2xl shadow-xl border border-pure-border dark:border-noir-700 overflow-hidden z-50"
          >
            <div className="p-2 space-y-1">
              <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-widest text-crimson-600 dark:text-crimson-400 font-bold">
                Instant Results
              </div>

              {suggestions.length === 0 && !loading ? (
                <div className="px-4 py-4 text-xs text-neutral-500 dark:text-neutral-400 text-center">
                  No matches found. Press Enter to search.
                </div>
              ) : (
                suggestions.map((song) => (
                  <button
                    key={song.videoId}
                    onClick={() => handleSelectSuggestion(song)}
                    className="w-full text-left p-2.5 rounded-xl flex items-center gap-3 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-noir-900 shrink-0">
                      <img src={song.thumbnailUrl} alt={song.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-noir-900 dark:text-pure-white truncate">{song.title}</p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{song.artist}</p>
                    </div>
                    <span className="text-xs font-mono text-neutral-400 dark:text-neutral-500 shrink-0">{song.duration}</span>
                  </button>
                ))
              )}
            </div>

            <div className="p-2 border-t border-pure-border dark:border-noir-700">
              <button
                type="button"
                onClick={() => onSearch?.(query.trim())}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-crimson-600 dark:text-crimson-400 hover:bg-crimson-50 dark:hover:bg-crimson-950/30 transition-colors flex items-center justify-center gap-2"
              >
                Search for &quot;{query}&quot;
                <Search className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}