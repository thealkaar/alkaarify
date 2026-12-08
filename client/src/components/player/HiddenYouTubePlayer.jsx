import React from 'react';

export default function HiddenYouTubePlayer() {
  return (
    <div
      aria-hidden="true"
      className="fixed -top-[9999px] -left-[9999px] w-1 h-1 opacity-0 pointer-events-none overflow-hidden z-[-999]"
    >
      <div id="hidden-youtube-iframe" />
    </div>
  );
}
