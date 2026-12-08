import React, { useState } from 'react';
import SearchBar from '../search/SearchBar';
import SongCard from '../search/SongCard';
import SongRow from '../search/SongRow';
import { usePlayer } from '../../context/PlayerContext';
import { useLikes } from '../../context/LikesContext';
import {
  WaveformIcon,
  PopGenreIcon,
  ElectronicGenreIcon,
  HipHopGenreIcon,
  RockGenreIcon,
  LofiGenreIcon,
  ChillGenreIcon,
  ClassicalGenreIcon,
  AmbientGenreIcon
} from '../common/CustomIcons';
import {
  Search,
  Grid,
  List,
  Play,
  Pause,
  Sparkles,
  Compass,
  Heart,
  Music,
  Flame
} from 'lucide-react';

const BROWSE_ALL_GENRES = [
  { id: 'pop', name: 'Pop Hits', query: 'Top Pop Hits 2026', gradient: 'from-pink-600 to-rose-900', icon: PopGenreIcon },
  { id: 'hiphop', name: 'Hip-Hop & Rap', query: 'Hip Hop Rap Hits', gradient: 'from-amber-600 to-yellow-900', icon: HipHopGenreIcon },
  { id: 'electronic', name: 'Dance & EDM', query: 'Electronic Dance Music EDM', gradient: 'from-indigo-600 to-blue-900', icon: ElectronicGenreIcon },
  { id: 'rock', name: 'Rock Classics', query: 'Rock Classics Rock Anthems', gradient: 'from-red-600 to-amber-950', icon: RockGenreIcon },
  { id: 'lofi', name: 'Lo-Fi Chill Beats', query: 'Lofi Chill Beats Study', gradient: 'from-emerald-600 to-teal-950', icon: LofiGenreIcon },
  { id: 'chill', name: 'Acoustic & Chill', query: 'Acoustic Chill Coffeehouse', gradient: 'from-sky-600 to-slate-900', icon: ChillGenreIcon },
  { id: 'classical', name: 'Neo-Classical', query: 'Classical Piano Orchestral', gradient: 'from-purple-600 to-indigo-950', icon: ClassicalGenreIcon },
  { id: 'ambient', name: 'Deep Ambient', query: 'Deep Ambient Synthwave', gradient: 'from-cyan-600 to-blue-950', icon: AmbientGenreIcon },
  { id: 'rnb', name: 'R&B & Soul', query: 'Modern R&B Soul Hits', gradient: 'from-fuchsia-600 to-pink-950', icon: PopGenreIcon },
  { id: 'indie', name: 'Indie & Alt', query: 'Indie Alternative Rock', gradient: 'from-teal-600 to-emerald-950', icon: RockGenreIcon },
  { id: 'jazz', name: 'Smooth Jazz', query: 'Smooth Jazz Instrumental', gradient: 'from-orange-600 to-amber-950', icon: ClassicalGenreIcon },
  { id: 'workout', name: 'Workout Energy', query: 'Workout Motivation High Energy EDM', gradient: 'from-rose-600 to-red-950', icon: ElectronicGenreIcon }
];

export default function SearchView({
  searchQuery,
  searchResults,
  isSearching,
  onSearchChange,
  onPerformSearch
}) {
  const [viewMode, setViewMode] = useState('grid');
  const { currentSong, isPlaying, playSong, pauseSong } = usePlayer();
  const { isLiked, toggleLike } = useLikes();

  const topResult = searchResults.length > 0 ? searchResults[0] : null;
  const otherResults = searchResults.length > 0 ? searchResults.slice(1) : [];
  const top4Songs = searchResults.slice(0, 4);

  const isTopResultPlaying = topResult && currentSong && (currentSong.videoId === topResult.videoId || currentSong.video_id === topResult.videoId) && isPlaying;

  const handleToggleTopResult = () => {
    if (!topResult) return;
    if (isTopResultPlaying) {
      pauseSong();
    } else {
      playSong(topResult, searchResults);
    }
  };

  const handlePlayAll = () => {
    if (searchResults.length > 0) {
      playSong(searchResults[0], searchResults);
    }
  };

  return (
    <div className="space-y-8 pb-36 px-4 sm:px-8 max-w-7xl mx-auto pt-4 select-none">
      {/* 1. TOP PROMINENT SEARCH CONSOLE */}
      <div className="max-w-2xl">
        <SearchBar
          initialQuery={searchQuery}
          placeholder="Search songs, artists, albums, or paste YouTube link..."
          size="lg"
          onCommitSearch={onPerformSearch}
        />
      </div>

      {/* 2. IF EMPTY SEARCH: SHOW BROWSE ALL GENRES */}
      {!searchQuery && searchResults.length === 0 && !isSearching && (
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 border-b border-neutral-200 pb-3">
            <div className="p-2 rounded-xl bg-crimson-50 text-crimson-800 border border-crimson-200 shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-noir-900 tracking-tight font-display">
                Browse All
              </h2>
              <p className="text-xs text-neutral-500 font-sans">
                Explore popular categories and curated collections
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {BROWSE_ALL_GENRES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.id}
                  onClick={() => onPerformSearch(cat.query)}
                  className={`group relative h-36 rounded-3xl bg-gradient-to-br ${cat.gradient} p-4 flex flex-col justify-between overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 border border-white/10`}
                >
                  <h3 className="text-base sm:text-lg font-black text-white font-display tracking-tight leading-snug">
                    {cat.name}
                  </h3>

                  {/* Bespoke SVG Emblem */}
                  <div className="absolute -right-2 -bottom-2 w-20 h-20 opacity-25 group-hover:opacity-45 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 text-white">
                    <Icon className="w-full h-full" color="#ffffff" />
                  </div>

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-white/80 uppercase tracking-wider">
                      DISCOVER
                    </span>
                    <div className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. SEARCH LOADING STATE */}
      {isSearching && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="p-4 rounded-3xl bg-pure-white border border-neutral-200 animate-pulse space-y-3 shadow-premium-card">
              <div className="aspect-square rounded-2xl bg-neutral-100" />
              <div className="h-4 bg-neutral-200 rounded w-3/4" />
              <div className="h-3 bg-neutral-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      )}

      {/* 4. ACTIVE SEARCH RESULTS (SPOTIFY-STYLE TOP RESULT + TOP SONGS) */}
      {!isSearching && searchResults.length > 0 && (
        <div className="space-y-8">
          {/* Top Result + Top 4 Songs Split Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Top Result Prominent Card (Spotify style) */}
            {topResult && (
              <div className="lg:col-span-5 space-y-3">
                <h3 className="text-lg font-black text-noir-900 font-display tracking-tight">
                  Top Result
                </h3>

                <div
                  onClick={handleToggleTopResult}
                  className="group relative p-6 rounded-3xl bg-pure-white hover:bg-neutral-50/70 border border-neutral-200 hover:border-crimson-300 transition-all duration-300 cursor-pointer shadow-premium-card hover:shadow-premium-hover flex flex-col justify-between h-[230px]"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={topResult.thumbnailUrl || topResult.thumbnail_url}
                      alt={topResult.title}
                      className="w-24 h-24 rounded-2xl object-cover shadow-md border border-neutral-200 shrink-0 group-hover:scale-105 transition-transform"
                    />

                    <div className="min-w-0 flex-1">
                      <h4 className="text-xl font-black text-noir-900 group-hover:text-crimson-800 truncate font-display tracking-tight transition-colors">
                        {topResult.title}
                      </h4>
                      <p className="text-sm text-neutral-600 font-sans mt-1 truncate">
                        {topResult.artist}
                      </p>
                      <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-crimson-50 border border-crimson-200 text-crimson-800 text-[10px] font-mono font-bold uppercase tracking-widest">
                        SONG • {topResult.duration || '3:30'}
                      </div>
                    </div>
                  </div>

                  {/* Floating Action Button */}
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xs text-neutral-500 font-mono">
                      Master Lossless Audio
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleTopResult();
                      }}
                      className="w-12 h-12 rounded-full bg-gradient-to-tr from-crimson-950 via-crimson-900 to-crimson-700 text-white flex items-center justify-center shadow-crimson-button hover:scale-110 active:scale-95 transition-all"
                      title={isTopResultPlaying ? 'Pause' : 'Play'}
                    >
                      {isTopResultPlaying ? (
                        <Pause className="w-5 h-5 fill-current" />
                      ) : (
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Right: Top 4 Songs Rows */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-noir-900 font-display tracking-tight">
                  Songs
                </h3>
                <button
                  onClick={handlePlayAll}
                  className="px-4 py-1.5 rounded-xl bg-gradient-to-tr from-crimson-950 via-crimson-900 to-crimson-700 text-white text-xs font-black hover:opacity-95 transition-all flex items-center gap-1.5 shadow-crimson-button"
                >
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  <span>PLAY ALL</span>
                </button>
              </div>

              <div className="bg-pure-white rounded-3xl border border-neutral-200 p-2 divide-y divide-neutral-100 shadow-premium-card">
                {top4Songs.map((song, idx) => (
                  <SongRow
                    key={song.videoId || song.video_id}
                    song={song}
                    index={idx}
                    playlistQueue={searchResults}
                    showIndex={false}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Bottom: All Matching Songs Grid / List */}
          <div className="space-y-4 pt-4 border-t border-neutral-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-noir-900 font-display tracking-tight">
                  All Results ({searchResults.length})
                </h3>
                <p className="text-xs text-neutral-500 font-sans">
                  Query results for "{searchQuery}"
                </p>
              </div>

              {/* Grid / List Switcher */}
              <div className="flex items-center gap-1 bg-pure-white p-1 rounded-xl border border-neutral-200 shadow-sm">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'grid'
                      ? 'bg-crimson-800 text-white shadow-sm'
                      : 'text-neutral-500 hover:text-noir-900'
                  }`}
                  title="Grid View"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'list'
                      ? 'bg-crimson-800 text-white shadow-sm'
                      : 'text-neutral-500 hover:text-noir-900'
                  }`}
                  title="List View"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {searchResults.map((song) => (
                  <SongCard
                    key={song.videoId || song.video_id}
                    song={song}
                    playlistQueue={searchResults}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-pure-white rounded-3xl border border-neutral-200 p-2 divide-y divide-neutral-100 shadow-premium-card">
                {searchResults.map((song, idx) => (
                  <SongRow
                    key={song.videoId || song.video_id}
                    song={song}
                    index={idx}
                    playlistQueue={searchResults}
                    showIndex={true}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. NO RESULTS STATE */}
      {!isSearching && searchQuery && searchResults.length === 0 && (
        <div className="text-center py-20 bg-pure-white rounded-3xl border border-neutral-200 shadow-premium-card max-w-lg mx-auto p-8 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-crimson-50 border border-crimson-200 flex items-center justify-center text-crimson-800 mx-auto shadow-sm">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-noir-900 font-display">No Tracks Found</h3>
          <p className="text-xs text-neutral-500 font-sans leading-relaxed">
            We couldn't find any results for "{searchQuery}". Check your spelling or try searching for another artist or track name.
          </p>
        </div>
      )}
    </div>
  );
}
