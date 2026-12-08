import React from 'react';

export default function EqualizerAnimation({ isPlaying, size = 'md' }) {
  const isMini = size === 'xs' || size === 'sm';
  const barClass = isMini ? 'w-[2.5px] rounded-full' : 'w-[3.5px] rounded-full';
  const gapClass = isMini ? 'gap-[2px]' : 'gap-[3px]';
  const heightClass = isMini ? 'h-3.5' : 'h-5';

  if (!isPlaying) {
    return (
      <div className={`flex items-end ${gapClass} ${heightClass} shrink-0`}>
        <div className={`${barClass} h-[30%] bg-crimson-800/30`} />
        <div className={`${barClass} h-[60%] bg-crimson-800/30`} />
        <div className={`${barClass} h-[40%] bg-crimson-800/30`} />
        <div className={`${barClass} h-[75%] bg-crimson-800/30`} />
        <div className={`${barClass} h-[45%] bg-crimson-800/30`} />
      </div>
    );
  }

  return (
    <div className={`flex items-end ${gapClass} ${heightClass} shrink-0`}>
      <div className={`${barClass} bg-gradient-to-t from-crimson-900 via-crimson-800 to-crimson-500 shadow-[0_0_6px_#990011] animate-equalizer-1`} />
      <div className={`${barClass} bg-gradient-to-t from-crimson-900 via-crimson-800 to-crimson-500 shadow-[0_0_6px_#990011] animate-equalizer-2`} />
      <div className={`${barClass} bg-gradient-to-t from-crimson-900 via-crimson-800 to-crimson-500 shadow-[0_0_6px_#990011] animate-equalizer-3`} />
      <div className={`${barClass} bg-gradient-to-t from-crimson-900 via-crimson-800 to-crimson-500 shadow-[0_0_6px_#990011] animate-equalizer-4`} />
      <div className={`${barClass} bg-gradient-to-t from-crimson-900 via-crimson-800 to-crimson-500 shadow-[0_0_6px_#990011] animate-equalizer-5`} />
    </div>
  );
}


