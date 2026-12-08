import React from 'react';

/**
 * Bespoke SVG icons and animated vector artwork for genres, audio badges,
 * vinyl records, and studio light interfaces with pitch black and dark crimson accents.
 */

export function WaveformIcon({ className = "w-5 h-5", color = "currentColor" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 10V14M6 6V18M9 3V21M12 7V17M15 4V20M18 8V16M21 11V13" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LosslessBadgeIcon({ className = "w-4 h-4", color = "currentColor" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8" />
      <path d="M8 12C8 9.79086 9.79086 8 12 8C14.2091 8 16 9.79086 16 12C16 14.2091 14.2091 16 12 16" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="12" r="2.2" fill={color} />
    </svg>
  );
}

export function VinylDiscIcon({ className = "w-6 h-6", isSpinning = false }) {
  return (
    <svg
      className={`${className} ${isSpinning ? 'animate-spin-disc' : ''}`}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="24" cy="24" r="23" fill="#09090b" stroke="#27272a" strokeWidth="2" />
      {/* Vinyl Grooves */}
      <circle cx="24" cy="24" r="18" stroke="#18181b" strokeWidth="1.2" strokeDasharray="3 2" />
      <circle cx="24" cy="24" r="14" stroke="#27272a" strokeWidth="1" strokeDasharray="4 2" />
      <circle cx="24" cy="24" r="10" stroke="#18181b" strokeWidth="1" />
      {/* Crimson Center Label */}
      <circle cx="24" cy="24" r="7.5" fill="#990011" stroke="#ff4d6d" strokeWidth="1" />
      <circle cx="24" cy="24" r="2.5" fill="#ffffff" />
    </svg>
  );
}

export function AnimatedWaveformArt({ className = "w-full h-16" }) {
  return (
    <div className={`relative flex items-center justify-center gap-1.5 overflow-hidden ${className}`}>
      {[35, 60, 25, 90, 45, 80, 55, 100, 70, 40, 85, 50, 95, 30, 75, 65, 90, 40].map((height, i) => (
        <div
          key={i}
          className="w-1 rounded-full bg-gradient-to-t from-noir-900 via-crimson-800 to-crimson-500 animate-equalizer-1"
          style={{
            height: `${height}%`,
            animationDelay: `${(i * 0.12).toFixed(2)}s`,
            animationDuration: `${0.8 + (i % 5) * 0.25}s`
          }}
        />
      ))}
    </div>
  );
}

export function PopGenreIcon({ className = "w-6 h-6", color = "currentColor" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M9 18V5L21 3V16" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="6" cy="18" r="3" stroke={color} strokeWidth="2" />
      <circle cx="18" cy="16" r="3" stroke={color} strokeWidth="2" />
      <path d="M9 9L21 7" stroke={color} strokeWidth="1.75" />
    </svg>
  );
}

export function ElectronicGenreIcon({ className = "w-6 h-6", color = "currentColor" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HipHopGenreIcon({ className = "w-6 h-6", color = "currentColor" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2" />
      <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.75" />
      <path d="M12 3V6M12 18V21M3 12H6M18 12H21" stroke={color} strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function RockGenreIcon({ className = "w-6 h-6", color = "currentColor" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14.5 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V7.5L14.5 2Z" stroke={color} strokeWidth="1.75" />
      <path d="M9 13L11.5 10.5L13.5 12.5L16 10" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 17H16" stroke={color} strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function LofiGenreIcon({ className = "w-6 h-6", color = "currentColor" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="5" width="20" height="14" rx="3" stroke={color} strokeWidth="2" />
      <circle cx="8" cy="12" r="2.5" stroke={color} strokeWidth="1.75" />
      <circle cx="16" cy="12" r="2.5" stroke={color} strokeWidth="1.75" />
      <path d="M10.5 12H13.5" stroke={color} strokeWidth="1.75" />
    </svg>
  );
}

export function ChillGenreIcon({ className = "w-6 h-6", color = "currentColor" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21C16.9706 21 21 16.9706 21 12" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="M12 7V12L15 15" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ClassicalGenreIcon({ className = "w-6 h-6", color = "currentColor" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.5 2H20V22H6.5A2.5 2.5 0 0 1 4 19.5V4.5A2.5 2.5 0 0 1 6.5 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 7H15M9 11H13" stroke={color} strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function AmbientGenreIcon({ className = "w-6 h-6", color = "currentColor" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.75" />
      <path d="M3.6 9H20.4M3.6 15H20.4" stroke={color} strokeWidth="1.75" strokeLinecap="round" />
      <path d="M11.5 3C9.5 6 8 9 8 12C8 15 9.5 18 11.5 21" stroke={color} strokeWidth="1.75" />
      <path d="M12.5 3C14.5 6 16 9 16 12C16 15 14.5 18 12.5 21" stroke={color} strokeWidth="1.75" />
    </svg>
  );
}

