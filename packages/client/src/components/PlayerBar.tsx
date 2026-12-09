import { usePlayer } from '@/features/player/PlayerProvider'
import { useLikes } from '@/features/library/LikesProvider'
import { formatTime } from '@/shared/utils'
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1, Volume2, VolumeX, Volume1, ListMusic, Heart, Loader2 } from 'lucide-react'
import { clsx } from 'clsx'
import { EqualizerAnimation } from '@/features/player/EqualizerAnimation'

export function PlayerBar() {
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
    isQueueDrawerOpen,
  } = usePlayer()

  const { isLiked, toggleLike } = useLikes()

  const currentVid = currentSong?.videoId || null
  const liked = currentVid ? isLiked(currentVid) : false

  if (!currentSong) return null

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-pure-white/95 dark:bg-noir-900/95 backdrop-blur-2xl border-t border-pure-border dark:border-noir-700 pb-safe">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between gap-4 h-20">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-noir-900 shrink-0">
              <img
                src={currentSong.thumbnailUrl}
                alt={currentSong.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-noir-900 dark:text-pure-white truncate">{currentSong.title}</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{currentSong.artist}</p>
            </div>
            <button
              onClick={() => toggleLike(currentSong)}
              className={clsx(
                'p-2 rounded-xl transition-colors',
                liked ? 'text-crimson-600 dark:text-crimson-400' : 'text-neutral-400 hover:text-crimson-600 dark:hover:text-crimson-400'
              )}
              aria-label={liked ? 'Remove from liked' : 'Add to liked'}
            >
              <Heart className={clsx('w-5 h-5', liked && 'fill-current')} />
            </button>
          </div>

          <div className="flex flex-col items-center gap-2 flex-1 max-w-md">
            <div className="flex items-center gap-4">
              <button
                onClick={toggleShuffle}
                className={clsx('p-2 rounded-xl transition-colors', isShuffle ? 'text-crimson-600 dark:text-crimson-400 bg-crimson-50 dark:bg-crimson-950/30' : 'text-neutral-400 hover:text-noir-900 dark:hover:text-pure-white hover:bg-neutral-100 dark:hover:bg-neutral-800')}
                aria-label={isShuffle ? 'Disable shuffle' : 'Enable shuffle'}
              >
                <Shuffle className="w-5 h-5" />
              </button>

              <button
                onClick={playPrevious}
                className="p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:text-crimson-600 dark:hover:text-crimson-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                aria-label="Previous track"
              >
                <SkipBack className="w-5 h-5" />
              </button>

              <button
                onClick={togglePlay}
                className="p-3 rounded-full bg-gradient-to-tr from-crimson-900 via-crimson-800 to-crimson-700 text-white shadow-lg hover:from-crimson-800 hover:to-crimson-600 active:scale-95 transition-all"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isBuffering ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5" />
                )}
              </button>

              <button
                onClick={playNext}
                className="p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:text-crimson-600 dark:hover:text-crimson-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                aria-label="Next track"
              >
                <SkipForward className="w-5 h-5" />
              </button>

              <button
                onClick={toggleRepeat}
                className={clsx('p-2 rounded-xl transition-colors', repeatMode !== 'off' ? 'text-crimson-600 dark:text-crimson-400 bg-crimson-50 dark:bg-crimson-950/30' : 'text-neutral-400 hover:text-noir-900 dark:hover:text-pure-white hover:bg-neutral-100 dark:hover:bg-neutral-800')}
                aria-label={`Repeat: ${repeatMode}`}
              >
                {repeatMode === 'one' ? <Repeat1 className="w-5 h-5" /> : <Repeat className="w-5 h-5" />}
              </button>
            </div>

            <div className="w-full flex items-center gap-2 text-xs font-mono text-neutral-500 dark:text-neutral-400">
              <span className="w-10 text-right">{formatTime(currentTime)}</span>
              <input
                type="range"
                min="0"
                max={duration || 100}
                step="0.1"
                value={currentTime}
                onChange={(e) => seekTo(Number(e.target.value))}
                className="flex-1 h-1.5 bg-neutral-200 dark:bg-noir-700 rounded-full appearance-none cursor-pointer range-slider"
                style={{
                  background: `linear-gradient(to right, var(--color-crimson-800) ${progressPercent}%, var(--color-pure-border) ${progressPercent}%)`,
                }}
              />
              <span className="w-10">{formatTime(duration)}</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 min-w-0 flex-1">
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={toggleMute}
                className="p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:text-noir-900 dark:hover:text-pure-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? <VolumeX className="w-5 h-5 text-crimson-600" /> : volume < 50 ? <Volume1 className="w-5 h-5" /> : <Volume2 className="w-5 h-5 text-crimson-600" />}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-24 h-1.5 bg-neutral-200 dark:bg-noir-700 rounded-full appearance-none cursor-pointer range-slider"
                style={{
                  background: `linear-gradient(to right, var(--color-crimson-800) ${isMuted ? 0 : volume}%, var(--color-pure-border) ${isMuted ? 0 : volume}%)`,
                }}
              />
            </div>

            <button
              onClick={() => setIsQueueDrawerOpen(!isQueueDrawerOpen)}
              className={clsx(
                'p-2 rounded-xl transition-colors flex items-center gap-2',
                isQueueDrawerOpen
                  ? 'bg-crimson-50 dark:bg-crimson-950/30 text-crimson-600 dark:text-crimson-400'
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              )}
              aria-label="Toggle queue"
            >
              <ListMusic className="w-5 h-5" />
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-noir-900 dark:bg-pure-white text-white dark:text-noir-900">
                {queue.length}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}