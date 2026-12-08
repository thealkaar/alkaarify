import React, { useState } from 'react';
import { useLikes } from '../../context/LikesContext';
import { usePlayer } from '../../context/PlayerContext';
import SongRow from '../search/SongRow';
import { Heart, Play, Search, Sparkles, Disc3, ShieldCheck } from 'lucide-react';
import { formatTime } from '../../utils/formatters';

export default function LikedSongsView({ onNavigateToSearch }) {
  const { likedSongs, loading } = useLikes();
  const { playSong } = usePlayer();
  const [filterText, setFilterText] = useState('');

  const filteredSongs = likedSongs.filter((song) => {
    if (!filterText.trim()) return true;
    const q = filterText.toLowerCase();
    return (
      (song.title || '').toLowerCase().includes(q) ||
      (song.artist || '').toLowerCase().includes(q)
    );
  });

  const totalDurationSec = likedSongs.reduce((acc, s) => acc + (s.duration_sec || 210), 0);

  const handlePlayAll = () => {
    if (filteredSongs.length > 0) {
      playSong(filteredSongs[0], filteredSongs);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8 pb-32 select-none">
      {/* Luxury Vault Hero Banner */}
      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 sm:gap-8 p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-crimson-50/80 via-pure-white to-pure-canvas border border-crimson-200 shadow-premium-hover relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-72 h-72 bg-crimson-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Velvet Crimson Monogram Art */}
        <div className="w-36 h-36 sm:w-48 sm:h-48 rounded-3xl bg-gradient-to-tr from-crimson-950 via-crimson-800 to-crimson-700 flex items-center justify-center text-white shadow-crimson-button shrink-0 border border-crimson-200/40 relative z-10">
          <Heart className="w-20 h-20 fill-white drop-shadow-xl" />
        </div>

        <div className="flex-1 text-center sm:text-left space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-crimson-100/70 border border-crimson-300 text-crimson-900 text-[10px] font-mono font-bold tracking-widest uppercase shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-crimson-800" />
            <span>PERSONAL MASTER VAULT</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-black font-display text-noir-950 tracking-tight leading-none">
            Liked Songs
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 font-sans">
            Your private treasury of favorited high-fidelity tracks
          </p>

          <div className="flex items-center justify-center sm:justify-start gap-4 pt-3 text-xs text-neutral-500 font-mono">
            <span className="text-noir-900 font-bold">{likedSongs.length} Master Track{likedSongs.length !== 1 ? 's' : ''}</span>
            <span>•</span>
            <span>Estimated Runtime: {formatTime(totalDurationSec)}</span>
          </div>
        </div>
      </div>

      {/* Controls & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {likedSongs.length > 0 && (
            <button
              onClick={handlePlayAll}
              className="px-8 py-3.5 bg-gradient-to-r from-crimson-950 via-crimson-900 to-crimson-800 text-white font-black rounded-2xl shadow-crimson-button hover:from-crimson-900 hover:to-crimson-700 active:scale-95 transition-all flex items-center gap-2 text-xs font-sans tracking-wide"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
              <span>PLAY ALL ({filteredSongs.length})</span>
            </button>
          )}
        </div>

        {/* Filter within liked tracks */}
        {likedSongs.length > 0 && (
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter within liked tracks..."
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-pure-white border border-neutral-300 text-xs text-noir-900 placeholder-neutral-400 focus:outline-none focus:border-crimson-500 shadow-sm transition-colors"
            />
          </div>
        )}
      </div>

      {/* Songs List */}
      {likedSongs.length === 0 ? (
        <div className="py-24 text-center max-w-md mx-auto space-y-4 bg-pure-white rounded-3xl border border-dashed border-neutral-300 p-10 shadow-premium-card">
          <div className="w-16 h-16 rounded-full bg-crimson-50 text-crimson-800 flex items-center justify-center mx-auto border border-crimson-200 shadow-sm">
            <Heart className="w-8 h-8 fill-crimson-100 text-crimson-800" />
          </div>
          <h3 className="text-xl font-black text-noir-900 font-display">No liked tracks yet</h3>
          <p className="text-xs text-neutral-500 font-sans leading-relaxed">
            Tap the heart icon on any track to add it to your personal high-fidelity vault.
          </p>
          <button
            onClick={onNavigateToSearch}
            className="mt-3 px-6 py-2.5 bg-pure-white hover:bg-neutral-100 text-crimson-800 border border-crimson-300 rounded-2xl text-xs font-bold transition-all shadow-sm active:scale-95"
          >
            Discover Music
          </button>
        </div>
      ) : (
        <div className="bg-pure-white rounded-3xl border border-neutral-200 p-2 divide-y divide-neutral-100 shadow-premium-card">
          {filteredSongs.map((song, index) => (
            <SongRow
              key={`${song.video_id || song.videoId}-${index}`}
              song={song}
              index={index}
              playlistQueue={filteredSongs}
            />
          ))}
        </div>
      )}
    </div>
  );
}

