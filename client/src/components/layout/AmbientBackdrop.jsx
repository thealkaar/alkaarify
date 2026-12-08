import React from 'react';
import { usePlayer } from '../../context/PlayerContext';

export default function AmbientBackdrop() {
  const { isPlaying } = usePlayer();

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none bg-pure-white">
      {/* 1. Subtle Precision Geometric Grid Mesh */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.025)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,#000_70%,transparent_100%)] opacity-80" />

      {/* 2. Top-Center Soft Crimson Ambient Flare */}
      <div
        className={`absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[450px] bg-gradient-to-b from-crimson-800/[0.07] via-crimson-600/[0.03] to-transparent rounded-full blur-[120px] transition-all duration-1000 ${
          isPlaying ? 'opacity-100 scale-110' : 'opacity-40 scale-100'
        }`}
      />

      {/* 3. Left Ambient Subtle Flare */}
      <div
        className={`absolute top-1/4 -left-36 w-[400px] h-[400px] bg-crimson-900/[0.04] rounded-full blur-[130px] animate-wave-float transition-opacity duration-1000 ${
          isPlaying ? 'opacity-100' : 'opacity-30'
        }`}
      />

      {/* 4. Right Subtle Noir Flare */}
      <div
        className={`absolute top-1/3 -right-36 w-[400px] h-[400px] bg-noir-900/[0.03] rounded-full blur-[130px] animate-wave-float [animation-delay:4s] transition-opacity duration-1000 ${
          isPlaying ? 'opacity-90' : 'opacity-30'
        }`}
      />

      {/* 5. Animated Floating Geometric Vector SVG Particle Constellation */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          {/* Subtle harmonic sine paths */}
          <path
            d="M-100 200 C 300 120, 600 280, 1200 180 S 1800 240, 2200 160"
            fill="none"
            stroke="rgba(153, 0, 17, 0.05)"
            strokeWidth="2"
            strokeDasharray="6 8"
            className={isPlaying ? "animate-pulse" : ""}
          />
          <path
            d="M-50 450 C 400 520, 800 380, 1300 480 S 1700 420, 2100 500"
            fill="none"
            stroke="rgba(0, 0, 0, 0.03)"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
        </svg>
      </div>
    </div>
  );
}


