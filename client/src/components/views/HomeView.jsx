import React, { useState, useEffect } from 'react';
import SongCard from '../search/SongCard';
import SongRow from '../search/SongRow';
import { usePlaylists } from '../../context/PlaylistContext';
import { useLikes } from '../../context/LikesContext';
import { usePlayer } from '../../context/PlayerContext';
import { searchSongs } from '../../services/api';
import {
  WaveformIcon,
  PopGenreIcon,
  ElectronicGenreIcon,
  HipHopGenreIcon,
  RockGenreIcon,
  LofiGenreIcon,
  ChillGenreIcon,
  ClassicalGenreIcon,
  AmbientGenreIcon,
  AnimatedWaveformArt
} from '../common/CustomIcons';
import {
  Heart,
  Library,
  Play,
  Pause,
  Plus,
  Compass,
  Sparkles,
  TrendingUp,
  Disc3,
  Flame,
  Radio,
  ChevronRight
} from 'lucide-react';

const GENRE_CATEGORIES = [
  { id: 'pop', name: 'Pop Hits', query: 'Top Pop Hits 2026', gradient: 'from-pink-600 to-rose-900', icon: PopGenreIcon, accent: '#f43f5e' },
  { id: 'hiphop', name: 'Hip-Hop & Rap', query: 'Hip Hop Rap Hits', gradient: 'from-amber-600 to-yellow-900', icon: HipHopGenreIcon, accent: '#f59e0b' },
  { id: 'electronic', name: 'Dance & EDM', query: 'Electronic Dance Music EDM', gradient: 'from-indigo-600 to-blue-900', icon: ElectronicGenreIcon, accent: '#6366f1' },
  { id: 'rock', name: 'Rock Classics', query: 'Rock Classics Rock Anthems', gradient: 'from-red-600 to-amber-950', icon: RockGenreIcon, accent: '#ef4444' },
  { id: 'lofi', name: 'Lo-Fi Chill Beats', query: 'Lofi Chill Beats Study', gradient: 'from-emerald-600 to-teal-950', icon: LofiGenreIcon, accent: '#10b981' },
  { id: 'chill', name: 'Acoustic & Chill', query: 'Acoustic Chill Coffeehouse', gradient: 'from-sky-600 to-slate-900', icon: ChillGenreIcon, accent: '#0ea5e9' },
  { id: 'classical', name: 'Neo-Classical', query: 'Classical Piano Orchestral', gradient: 'from-purple-600 to-indigo-950', icon: ClassicalGenreIcon, accent: '#a855f7' },
  { id: 'ambient', name: 'Ambient & Space', query: 'Deep Ambient Synthwave', gradient: 'from-cyan-600 to-blue-950', icon: AmbientGenreIcon, accent: '#06b6d4' }
];

export default function HomeView({
  searchQuery,
  onSearchChange,
  onPerformSearch,
  onSelectPlaylist,
  onNavigateToView
}) {
  const { playlists, openCreateModal } = usePlaylists();
  const { likedSongs } = useLikes();
  const { currentSong, isPlaying, playSong, pauseSong } = usePlayer();

  const [topHits, setTopHits] = useState([]);
  const [spotlightTrack, setSpotlightTrack] = useState(null);
  const [loading, setLoading] = useState(true);

  // Determine dynamic greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    async function loadCatalog() {
      try {
        setLoading(true);
        const data = await searchSongs('', 16);
        const songs = data.results || [];
        setTopHits(songs);
        if (songs.length > 0) {
          setSpotlightTrack(songs[0]);
        }
      } catch (err) {
        console.error('Failed to load initial music:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCatalog();
  }, []);

  const isSpotlightPlaying = spotlightTrack && currentSong && (currentSong.videoId === spotlightTrack.videoId || currentSong.video_id === spotlightTrack.videoId) && isPlaying;

  const handleToggleSpotlight = () => {
    if (!spotlightTrack) return;
    if (isSpotlightPlaying) {
      pauseSong();
    } else {
      playSong(spotlightTrack, topHits);
    }
  };

  return (
    <div className="space-y-10 pb-36 px-4 sm:px-8 max-w-7xl mx-auto pt-4 select-none">
      {/* 1. TOP GREETING & SPOTIFY-STYLE 6-TILE QUICK ACCESS GRID */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-black text-noir-900 tracking-tight font-display">
            {getGreeting()}
          </h1>
          <div className="hidden sm:flex items-center gap-2">
            <AnimatedWaveformArt className="opacity-70" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Tile 1: Liked Songs Card */}
          <div
            onClick={() => onNavigateToView('liked')}
            className="group relative flex items-center justify-between p-3 rounded-2xl bg-pure-white hover:bg-crimson-50/50 border border-pure-border hover:border-crimson-300 transition-all duration-200 cursor-pointer shadow-premium-card hover:shadow-premium-hover overflow-hidden"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-crimson-800 via-crimson-700 to-crimson-900 flex items-center justify-center shrink-0 shadow-crimson-button">
                <Heart className="w-7 h-7 fill-white text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-mono font-bold text-crimson-800 uppercase tracking-wider">
                  FAVORITES
                </p>
                <h3 className="text-sm font-bold text-noir-900 group-hover:text-crimson-800 truncate font-sans transition-colors">
                  Liked Songs
                </h3>
                <span className="text-[11px] text-neutral-500 font-mono">
                  {likedSongs.length} track{likedSongs.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {likedSongs.length > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  playSong(likedSongs[0], likedSongs);
                }}
                className="w-10 h-10 rounded-full bg-gradient-to-tr from-crimson-950 via-crimson-900 to-crimson-700 text-white flex items-center justify-center shadow-crimson-button opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 transition-all mr-2"
                title="Play Liked Songs"
              >
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </button>
            )}
          </div>

          {/* Quick Tiles from Loaded Catalog */}
          {topHits.slice(0, 4).map((track) => {
            const isThisPlaying = currentSong && (currentSong.videoId === track.videoId || currentSong.video_id === track.videoId) && isPlaying;
            return (
              <div
                key={track.videoId || track.video_id}
                onClick={() => isThisPlaying ? pauseSong() : playSong(track, topHits)}
                className="group relative flex items-center justify-between p-3 rounded-2xl bg-pure-white hover:bg-neutral-50 border border-pure-border hover:border-crimson-200 transition-all duration-200 cursor-pointer shadow-premium-card hover:shadow-premium-hover overflow-hidden"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={track.thumbnailUrl || track.thumbnail_url}
                    alt={track.title}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 shadow-sm"
                  />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-noir-900 group-hover:text-crimson-800 truncate font-sans transition-colors">
                      {track.title}
                    </h4>
                    <p className="text-xs text-neutral-500 truncate mt-0.5 font-sans">
                      {track.artist}
                    </p>
                  </div>
                </div>

                <button
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all mr-2 shadow-crimson-button ${
                    isThisPlaying
                      ? 'bg-gradient-to-tr from-crimson-950 to-crimson-700 text-white opacity-100'
                      : 'bg-gradient-to-tr from-crimson-950 to-crimson-700 text-white opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95'
                  }`}
                  title={isThisPlaying ? 'Pause' : 'Play'}
                >
                  {isThisPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>
              </div>
            );
          })}

          {/* Create New Playlist Promo Tile */}
          <div
            onClick={openCreateModal}
            className="group relative flex items-center gap-3.5 p-3 rounded-2xl bg-pure-canvas hover:bg-pure-white border border-dashed border-neutral-300 hover:border-crimson-400 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-premium-card"
          >
            <div className="w-14 h-14 rounded-xl bg-crimson-50 border border-crimson-200 flex items-center justify-center text-crimson-800 shrink-0 group-hover:scale-105 transition-transform">
              <Plus className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-noir-900 group-hover:text-crimson-800 truncate font-sans transition-colors">
                Create Playlist
              </h4>
              <p className="text-xs text-neutral-500 truncate mt-0.5 font-sans">
                Curate custom track collections
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. APPLE MUSIC-STYLE EDITORIAL SPOTLIGHT BANNER */}
      {spotlightTrack && (
        <section className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-crimson-50/80 via-pure-white to-pure-canvas border border-crimson-200 shadow-premium-hover p-6 sm:p-8">
          {/* Subtle Ambient Crimson Mesh Flare */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-crimson-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 text-center sm:text-left">
              {/* Large Cover Art with Drop Shadow */}
              <div className="relative w-40 h-40 sm:w-48 sm:h-48 rounded-2xl overflow-hidden shadow-2xl border border-neutral-200 shrink-0 group">
                <img
                  src={spotlightTrack.thumbnailUrl || spotlightTrack.thumbnail_url}
                  alt={spotlightTrack.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>

              {/* Editorial Metadata */}
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-crimson-100/70 border border-crimson-300 text-crimson-900 text-[11px] font-mono font-bold tracking-widest uppercase shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-crimson-800" />
                  <span>FEATURED MASTER TRACK</span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-black text-noir-950 font-display tracking-tight leading-tight">
                  {spotlightTrack.title}
                </h2>

                <p className="text-sm sm:text-base text-neutral-600 font-sans font-medium">
                  {spotlightTrack.artist}
                </p>

                <p className="text-xs text-neutral-500 font-mono">
                  Lossless Audio ALAC • 24-bit / 48kHz Master Quality
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={handleToggleSpotlight}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-crimson-950 via-crimson-900 to-crimson-800 hover:from-crimson-900 hover:to-crimson-700 text-white font-black text-sm transition-all transform active:scale-95 shadow-crimson-button flex items-center gap-2"
              >
                {isSpotlightPlaying ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    <span>PAUSE</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                    <span>STREAM NOW</span>
                  </>
                )}
              </button>

              <button
                onClick={() => onPerformSearch(spotlightTrack.artist)}
                className="px-5 py-3.5 rounded-2xl bg-pure-white hover:bg-neutral-100 border border-neutral-300 text-noir-900 text-xs font-bold transition-all active:scale-95 shadow-sm"
              >
                More from Artist
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 3. "TODAY'S TOP HITS" HORIZONTAL SHELF */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-crimson-50 text-crimson-800 border border-crimson-200 shadow-sm">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-noir-900 tracking-tight font-display">
                Today's Top Hits
              </h2>
              <p className="text-xs text-neutral-500 font-sans">
                The most played tracks streaming worldwide right now
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigateToView('search')}
            className="text-xs font-bold text-crimson-800 hover:text-crimson-900 flex items-center gap-1 transition-colors"
          >
            <span>See all</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="p-4 rounded-3xl bg-pure-white border border-neutral-200 animate-pulse space-y-3 shadow-premium-card">
                <div className="aspect-square rounded-2xl bg-neutral-100" />
                <div className="h-4 bg-neutral-200 rounded w-3/4" />
                <div className="h-3 bg-neutral-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {topHits.slice(0, 12).map((song) => (
              <SongCard
                key={song.videoId || song.video_id}
                song={song}
                playlistQueue={topHits}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. "BROWSE GENRES & MOODS" (SPOTIFY-STYLE VIBRANT TILES) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-crimson-50 text-crimson-800 border border-crimson-200 shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-noir-900 tracking-tight font-display">
                Browse Moods & Genres
              </h2>
              <p className="text-xs text-neutral-500 font-sans">
                Explore curated sonic landscapes crafted for every mood
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {GENRE_CATEGORIES.map((genre) => {
            const Icon = genre.icon;
            return (
              <div
                key={genre.id}
                onClick={() => onPerformSearch(genre.query)}
                className={`group relative h-32 rounded-3xl bg-gradient-to-br ${genre.gradient} p-4 flex flex-col justify-between overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 border border-white/10`}
              >
                <div className="flex items-center justify-between relative z-10">
                  <h3 className="text-base sm:text-lg font-black text-white font-display tracking-tight leading-tight">
                    {genre.name}
                  </h3>
                </div>

                {/* Angled Custom SVG Vector Art Emblem */}
                <div className="absolute -right-2 -bottom-2 w-20 h-20 opacity-25 group-hover:opacity-45 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 text-white">
                  <Icon className="w-full h-full" color="#ffffff" />
                </div>

                <div className="relative z-10 flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold text-white/80 uppercase tracking-wider">
                    EXPLORE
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

      {/* 5. TOP CHARTING TRACKS (APPLE MUSIC TOP 5 LIST ROWS) */}
      {topHits.length > 5 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-crimson-50 text-crimson-800 border border-crimson-200 shadow-sm">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-noir-900 tracking-tight font-display">
                  Global Top 5 Countdown
                </h2>
                <p className="text-xs text-neutral-500 font-sans">
                  The hottest tracks climbing the global streaming charts
                </p>
              </div>
            </div>
          </div>

          <div className="bg-pure-white rounded-3xl border border-neutral-200 p-2 divide-y divide-neutral-100 shadow-premium-card">
            {topHits.slice(0, 5).map((song, idx) => (
              <SongRow
                key={song.videoId || song.video_id}
                song={song}
                index={idx}
                playlistQueue={topHits}
                showIndex={true}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
