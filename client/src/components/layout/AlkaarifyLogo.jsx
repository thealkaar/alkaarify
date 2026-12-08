import React from 'react';

export default function AlkaarifyLogo({ size = 'md', showWordmark = true }) {
  const isLarge = size === 'lg';
  const isSmall = size === 'sm';

  const iconSize = isLarge ? 'w-11 h-11' : isSmall ? 'w-7 h-7' : 'w-9 h-9';
  const textClass = isLarge ? 'text-2xl' : isSmall ? 'text-sm' : 'text-lg';

  return (
    <div className="flex items-center gap-2.5 select-none cursor-pointer group">
      {/* Luxury Jet Black & Dark Crimson Monogram Emblem */}
      <div className={`relative ${iconSize} rounded-2xl bg-gradient-to-br from-noir-900 via-noir-950 to-crimson-950 p-[1.5px] shadow-premium-card transition-all duration-300 group-hover:scale-105 group-hover:shadow-crimson-glow shrink-0`}>
        <div className="w-full h-full rounded-2xl bg-noir-900 flex items-center justify-center relative overflow-hidden border border-white/10">
          {/* Crimson ambient glow behind monogram */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-crimson-800/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <svg
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`${isLarge ? 'w-6 h-6' : isSmall ? 'w-4 h-4' : 'w-5 h-5'} relative z-10`}
          >
            {/* Minimalist acoustic A-wave monogram in white & dark red */}
            <path
              d="M12 3.5L20 20.5H16L12 11.5L8 20.5H4L12 3.5Z"
              fill="url(#crimsonMonogram)"
            />
            <circle cx="12" cy="16" r="1.8" fill="#e11d48" className="filter drop-shadow-[0_0_6px_#e11d48]" />
            <defs>
              <linearGradient id="crimsonMonogram" x1="4" y1="3.5" x2="20" y2="20.5" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ffffff" />
                <stop offset="0.6" stopColor="#f43f5e" />
                <stop offset="1" stopColor="#990011" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* Wordmark with Syne Display Typography */}
      {showWordmark && (
        <div className="flex items-center gap-1.5">
          <span className={`${textClass} font-black tracking-tight text-noir-900 font-display transition-all duration-200 group-hover:text-crimson-800`}>
            Alkaarify
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-crimson-800 shadow-[0_0_6px_#990011] mb-2 animate-pulse" />
        </div>
      )}
    </div>
  );
}


