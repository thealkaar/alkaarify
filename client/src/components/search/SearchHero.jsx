import React from 'react';
import SearchBar from './SearchBar';
import { Sparkles, Flame, Radio, Disc3, Zap } from 'lucide-react';

const CURATED_GENRES = [
  'Midnight Synthwave',
  'Dark Techno',
  'Liquid Drum & Bass',
  'Neo-Classical',
  'Lo-Fi Beats',
  'Acoustic Velvet',
  'Golden Era Hip Hop',
  'Deep House'
];

export default function SearchHero({ onPerformSearch }) {
  return (
    <div className="relative w-full max-w-4xl mx-auto text-center py-12 sm:py-20 px-4 select-none">
      {/* Dynamic Ambient Spotlight */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-b from-champagne-500/15 via-amber-600/5 to-transparent rounded-full blur-[110px] pointer-events-none" />

      {/* Top Studio Label */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#101422] border border-champagne-400/25 shadow-sm text-champagne-300 text-[10px] font-mono font-bold tracking-widest uppercase mb-4 animate-fade-in">
        <span className="w-1.5 h-1.5 rounded-full bg-champagne-400 animate-ping" />
        <Sparkles className="w-3.5 h-3.5 text-champagne-400" />
        <span>UNLIMITED HIGH-FIDELITY STREAMING</span>
      </div>

      {/* Syne Display Luxury Headline */}
      <h1 className="text-3xl sm:text-5xl md:text-6xl font-black font-display text-white tracking-tight leading-[1.08]">
        Any Song. Any Artist. <br />
        <span className="gold-gradient-text">
          Pristine Studio Sound.
        </span>
      </h1>

      <p className="text-xs sm:text-sm md:text-base text-neutral-400 max-w-lg mx-auto mt-4 font-sans font-normal leading-relaxed">
        Stream millions of master tracks in lossless clarity with zero interruptions. Curate and own your sonic realm.
      </p>

      {/* Inset Milled Search Console */}
      <div className="mt-8 max-w-2xl mx-auto">
        <SearchBar
          size="lg"
          placeholder="Search any track, album, artist, or YouTube URL..."
          onCommitSearch={onPerformSearch}
        />
      </div>

      {/* Curated Genre Discovery Pills with Tactile Physics */}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs text-neutral-500 font-mono font-semibold mr-1 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-champagne-400" /> CURATIONS:
        </span>
        {CURATED_GENRES.map((genre) => (
          <button
            key={genre}
            onClick={() => onPerformSearch(genre)}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#0e111a]/90 border border-white/[0.08] text-neutral-300 hover:text-champagne-200 hover:border-champagne-400/40 hover:bg-[#161a29] transition-all duration-200 active:scale-95 shadow-sm"
          >
            {genre}
          </button>
        ))}
      </div>
    </div>
  );
}

