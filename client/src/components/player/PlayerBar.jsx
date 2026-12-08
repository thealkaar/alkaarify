import React, { useState } from 'react';
import { usePlayer } from '../../context/PlayerContext';
import { useLikes } from '../../context/LikesContext';
import { formatTime } from '../../utils/formatters';
import EqualizerAnimation from './EqualizerAnimation';
import { LosslessBadgeIcon, VinylDiscIcon } from '../common/CustomIcons';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  Volume1,
  ListMusic,
  Heart,
  Loader2
} from 'lucide-react';

export default function PlayerBar() {
  const {
    currentSong,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    repeatMode,
    isShuffle,
    queue,
    togglePlay,
    playNext,
    playPrevious,
    seekTo,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    setIsQueueDrawerOpen,
    isQueueDrawerOpen
  } = usePlayer();

  const { isLiked, toggleLike } = useLikes();

  const [isDraggingSeek, setIsDraggingSeek] = useState(false);
  const [dragTime, setDragTime] = useState(0);

  const displayTime = isDraggingSeek ? dragTime : currentTime;
  const progressPercent = duration > 0 ? (displayTime / duration) * 100 : 0;

  const currentVid = currentSong ? (currentSong.videoId || currentSong.video_id) : null;
  const liked = currentVid ? isLiked(currentVid) : false;

  const handleSeekChange = (e) => {
    setDragTime(parseFloat(e.target.value));
  };

  const handleSeekStart = () => {
    setIsDraggingSeek(true);
  };

  const handleSeekEnd = (e) => {
    const val = parseFloat(e.target.value);
    seekTo(val);
    setIsDraggingSeek(false);
  };

  if (!currentSong) return null;

  return (
    <div className="fixed bottom-2 sm:bottom-4 left-2 right-2 sm:left-4 sm:right-4 z-40 max-w-6xl mx-auto select-none pointer-events-auto">
      {/* Floating Curvy Premium Dock Container */}
      <div className="relative rounded-2xl sm:rounded-full bg-pure-white/95 border border-pure-border backdrop-blur-2xl shadow-player-floating px-3 sm:px-6 py-2.5 sm:py-3 transition-all duration-300">
        
        {/* Top Micro-Curved Progress Ribbon */}
        <div className="absolute -top-[1.5px] left-8 right-8 h-[3px] bg-neutral-200/80 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-noir-900 via-crimson-800 to-crimson-500 rounded-full transition-all duration-150 ease-out shadow-[0_0_8px_#990011]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 sm:gap-6">
          {/* Left: Spinning Vinyl Record Sleeve & Song Info */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 w-1/3 sm:w-1/4">
            <div className="relative group shrink-0">
              {/* Mini Vinyl Record Peeking Out Behind Artwork */}
              <div
                className={`absolute -right-2 top-0 bottom-0 w-12 sm:w-13 transition-transform duration-700 ${
                  isPlaying ? 'translate-x-3.5' : 'translate-x-0'
                }`}
              >
                <VinylDiscIcon className="w-12 h-12 sm:w-13 sm:h-13" isSpinning={isPlaying} />
              </div>

              {/* Square Album Cover */}
              <div className="relative w-12 h-12 sm:w-13 sm:h-13 rounded-xl sm:rounded-2xl overflow-hidden bg-noir-900 shadow-md border border-black/10 shrink-0 z-10">
                <img
                  src={currentSong.thumbnailUrl || currentSong.thumbnail_url}
                  alt={currentSong.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="min-w-0 flex-1 pl-1">
              <p className="text-xs sm:text-sm font-bold text-noir-900 truncate hover:text-crimson-800 transition-colors cursor-pointer font-sans tracking-tight">
                {currentSong.title}
              </p>
              <p className="text-[11px] sm:text-xs text-neutral-500 truncate font-sans font-medium">
                {currentSong.artist}
              </p>
            </div>

            {/* Like Favorite Toggle */}
            <button
              onClick={() => toggleLike(currentSong)}
              className={`p-1.5 sm:p-2 rounded-xl transition-all active:scale-75 hover:bg-neutral-100 ${
                liked ? 'text-crimson-700' : 'text-neutral-400 hover:text-noir-900'
              }`}
              title={liked ? 'Remove from Liked' : 'Save to Liked'}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-crimson-700 text-crimson-700' : ''}`} />
            </button>
          </div>

          {/* Center: Curvy Playback Controls & Precision Draggable Seekbar */}
          <div className="flex flex-col items-center gap-1 sm:gap-1.5 flex-1 max-w-xl px-1 sm:px-2">
            {/* Main Control Buttons */}
            <div className="flex items-center gap-2 sm:gap-5">
              {/* Shuffle Button */}
              <button
                onClick={toggleShuffle}
                className={`p-1.5 sm:p-2 rounded-full transition-all relative active:scale-90 ${
                  isShuffle
                    ? 'text-crimson-800 bg-crimson-50 border border-crimson-200 shadow-sm'
                    : 'text-neutral-400 hover:text-noir-900 hover:bg-neutral-100'
                }`}
                title={isShuffle ? 'Shuffle: On' : 'Shuffle: Off'}
              >
                <Shuffle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {isShuffle && (
                  <span className="absolute -top-0.5 right-1 w-1.5 h-1.5 rounded-full bg-crimson-800 shadow-[0_0_4px_#990011]" />
                )}
              </button>

              {/* Skip Previous */}
              <button
                onClick={playPrevious}
                className="p-1.5 sm:p-2 text-noir-800 hover:text-crimson-800 rounded-full transition-transform active:scale-90 hover:bg-neutral-100"
                title="Previous Track"
              >
                <SkipBack className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              </button>

              {/* Master Play/Pause Circular Crimson Dial */}
              <button
                onClick={togglePlay}
                className="relative p-3 sm:p-3.5 rounded-full bg-gradient-to-tr from-crimson-950 via-crimson-800 to-crimson-700 hover:from-crimson-900 hover:to-crimson-600 text-white shadow-crimson-button hover:scale-105 active:scale-95 transition-all duration-200 font-black border border-white/20"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isBuffering ? (
                  <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                ) : (
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
                )}
              </button>

              {/* Skip Next */}
              <button
                onClick={playNext}
                className="p-1.5 sm:p-2 text-noir-800 hover:text-crimson-800 rounded-full transition-transform active:scale-90 hover:bg-neutral-100"
                title="Next Track"
              >
                <SkipForward className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              </button>

              {/* Repeat Button */}
              <button
                onClick={toggleRepeat}
                className={`p-1.5 sm:p-2 rounded-full transition-all relative active:scale-90 ${
                  repeatMode !== 'off'
                    ? 'text-crimson-800 bg-crimson-50 border border-crimson-200 shadow-sm'
                    : 'text-neutral-400 hover:text-noir-900 hover:bg-neutral-100'
                }`}
                title={`Repeat: ${repeatMode}`}
              >
                {repeatMode === 'one' ? (
                  <Repeat1 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-crimson-800" />
                ) : (
                  <Repeat className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                )}
              </button>
            </div>

            {/* Curvy Draggable Seek Bar + Timestamps */}
            <div className="w-full flex items-center gap-2 sm:gap-3 text-[11px] font-mono text-neutral-500">
              <span className="w-8 sm:w-9 text-right font-bold select-none text-noir-800">
                {formatTime(displayTime)}
              </span>

              <div className="relative flex-1 flex items-center group">
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  step="0.5"
                  value={displayTime}
                  onMouseDown={handleSeekStart}
                  onTouchStart={handleSeekStart}
                  onChange={handleSeekChange}
                  onMouseUp={handleSeekEnd}
                  onTouchEnd={handleSeekEnd}
                  className="w-full h-1.5 bg-neutral-200 rounded-full appearance-none group-hover:h-2 transition-all cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #990011 ${progressPercent}%, #e2e8f0 ${progressPercent}%)`
                  }}
                />
              </div>

              <span className="w-8 sm:w-9 text-left select-none text-neutral-400 font-mono">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Right: Live Visualizer, Lossless Pill, Volume & Queue Drawer */}
          <div className="flex items-center justify-end gap-2 sm:gap-3.5 w-1/3 sm:w-1/4">
            {/* Live Studio Equalizer */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-100 border border-neutral-200 shadow-sm">
              <EqualizerAnimation isPlaying={isPlaying} size="sm" />
            </div>

            {/* Volume Deck */}
            <div className="hidden md:flex items-center gap-2 group">
              <button
                onClick={toggleMute}
                className="p-1.5 text-neutral-500 hover:text-noir-900 rounded-lg transition-colors"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-crimson-800" />
                ) : volume < 50 ? (
                  <Volume1 className="w-4 h-4 text-noir-700" />
                ) : (
                  <Volume2 className="w-4 h-4 text-crimson-800" />
                )}
              </button>

              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-16 sm:w-20 h-1.5 bg-neutral-200 rounded-full appearance-none group-hover:h-2 transition-all"
                style={{
                  background: `linear-gradient(to right, #990011 ${isMuted ? 0 : volume}%, #e2e8f0 ${isMuted ? 0 : volume}%)`
                }}
              />
            </div>

            {/* Queue Drawer Toggle Pill */}
            <button
              onClick={() => setIsQueueDrawerOpen(!isQueueDrawerOpen)}
              className={`p-2 sm:p-2.5 rounded-full border transition-all flex items-center gap-1.5 sm:gap-2 active:scale-95 ${
                isQueueDrawerOpen
                  ? 'bg-crimson-50 border-crimson-200 text-crimson-800 shadow-sm'
                  : 'bg-neutral-100 border-neutral-200 text-noir-800 hover:bg-neutral-200'
              }`}
              title="Play Queue"
            >
              <ListMusic className="w-4 h-4" />
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-noir-900 text-white">
                {queue.length}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

