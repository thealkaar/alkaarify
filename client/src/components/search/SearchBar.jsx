import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Play, ArrowRight, Loader2, Disc3, Sparkles } from 'lucide-react';
import { searchSongs } from '../../services/api';
import { usePlayer } from '../../context/PlayerContext';

export default function SearchBar({
  initialQuery = '',
  onCommitSearch,
  placeholder = 'Search tracks, artists, albums, or paste YouTube link...',
  size = 'md', // 'md' or 'lg'
  autoFocus = false
}) {
  const { playSong } = usePlayer();

  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const containerRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  // Handle outside clicks to close dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!val.trim()) {
      setSuggestions([]);
      setIsDropdownOpen(false);
      return;
    }

    // Debounce preview suggestions (~350ms)
    debounceRef.current = setTimeout(async () => {
      try {
        setLoadingSuggestions(true);
        setIsDropdownOpen(true);
        const data = await searchSongs(val.trim(), 5);
        setSuggestions(data.results || []);
      } catch (err) {
        console.error('Failed to fetch suggestions:', err);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 350);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'Escape') {
      setIsDropdownOpen(false);
    }
  };

  const handleSubmit = () => {
    if (!query.trim()) return;
    setIsDropdownOpen(false);
    if (onCommitSearch) {
      onCommitSearch(query.trim());
    }
  };

  const handleSelectSuggestion = (song) => {
    setIsDropdownOpen(false);
    playSong(song);
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setIsDropdownOpen(false);
  };

  const isLarge = size === 'lg';

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Precision Inset Search Slot */}
      <div
        className={`flex items-center rounded-2xl sm:rounded-3xl transition-all duration-300 border bg-pure-white shadow-premium-card ${
          isDropdownOpen
            ? 'border-crimson-800 shadow-[0_0_20px_rgba(153,0,17,0.15)] ring-2 ring-crimson-800/20'
            : 'border-pure-border hover:border-neutral-300'
        }`}
      >
        <div className={`text-neutral-400 pl-4 ${isLarge ? 'pl-5' : ''}`}>
          {loadingSuggestions ? (
            <Loader2 className={`${isLarge ? 'w-5 h-5' : 'w-4 h-4'} animate-spin text-crimson-800`} />
          ) : (
            <Search className={`${isLarge ? 'w-5 h-5' : 'w-4 h-4'} text-crimson-800`} />
          )}
        </div>

        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.trim() && suggestions.length > 0) {
              setIsDropdownOpen(true);
            }
          }}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className={`w-full bg-transparent text-noir-900 placeholder-neutral-400 focus:outline-none font-sans font-medium ${
            isLarge ? 'py-4 px-4 text-base' : 'py-2.5 px-3 text-xs sm:text-sm'
          }`}
        />

        {query && (
          <button
            onClick={handleClear}
            className="p-1.5 mr-2 text-neutral-400 hover:text-noir-900 rounded-xl hover:bg-neutral-100 transition-colors"
            title="Clear"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Search Action Pill on large search bars */}
        {isLarge && (
          <button
            onClick={handleSubmit}
            className="mr-2 px-5 py-2.5 btn-crimson rounded-2xl text-xs font-black tracking-wide flex items-center gap-1.5 transition-all active:scale-95 shrink-0"
          >
            <span>SEARCH</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        )}
      </div>

      {/* Floating Light Glass Suggestions Dropdown */}
      <AnimatePresence>
        {isDropdownOpen && query.trim() && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute left-0 right-0 top-full mt-2.5 glass-dropdown rounded-3xl shadow-2xl overflow-hidden z-50 text-left border border-neutral-200"
          >
            {/* Suggestions list */}
            <div className="p-3 space-y-1">
              <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-widest text-crimson-800 font-bold flex items-center justify-between">
                <span>Direct Studio Matches</span>
                <span className="text-neutral-400 font-normal">Instant Preview</span>
              </div>

              {suggestions.length === 0 && !loadingSuggestions ? (
                <div className="px-4 py-4 text-xs text-neutral-500 text-center">
                  No instant match found. Press Enter to search catalog.
                </div>
              ) : (
                suggestions.map((song) => (
                  <button
                    key={song.videoId || song.video_id}
                    onClick={() => handleSelectSuggestion(song)}
                    className="w-full text-left p-2.5 rounded-2xl flex items-center justify-between gap-3 hover:bg-neutral-100/80 group transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-noir-900 shrink-0 border border-black/10 shadow-sm">
                        <img
                          src={song.thumbnailUrl || song.thumbnail_url}
                          alt={song.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </div>
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-bold text-noir-900 group-hover:text-crimson-800 transition-colors truncate font-sans">
                          {song.title}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                          {song.artist}
                        </p>
                      </div>
                    </div>

                    <span className="text-[11px] text-neutral-400 font-mono shrink-0">
                      {song.duration}
                    </span>
                  </button>
                ))
              )}
            </div>

            {/* View Full Results Footer */}
            <div className="p-2.5 bg-pure-canvas border-t border-pure-border">
              <button
                onClick={handleSubmit}
                className="w-full py-2.5 px-4 rounded-2xl text-xs font-bold text-crimson-800 hover:bg-crimson-50 transition-colors flex items-center justify-between group"
              >
                <span>View full catalog results for "<strong className="text-noir-900 font-extrabold">{query}</strong>"</span>
                <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md bg-white border border-neutral-200 text-noir-800 shadow-sm">
                  Enter ↵
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


