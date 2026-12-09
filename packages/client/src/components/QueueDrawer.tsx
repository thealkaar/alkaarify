import { usePlayer } from '@/features/player/PlayerProvider'
import { X, Play, Trash2, ArrowUp, ArrowDown, Disc3, ListMusic, Sparkles } from 'lucide-react'
import { clsx } from 'clsx'
import { formatTime } from '@/shared/utils'
import { EqualizerAnimation } from '@/features/player/EqualizerAnimation'

export function QueueDrawer() {
  const {
    queue,
    currentIndex,
    currentSong,
    isPlaying,
    isQueueDrawerOpen,
    setIsQueueDrawerOpen,
    playSong,
    removeFromQueue,
    reorderQueue,
    clearQueue,
  } = usePlayer()

  if (!isQueueDrawerOpen) return null

  const moveSong = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= queue.length) return
    const updated = [...queue]
    const [moved] = updated.splice(fromIndex, 1)
    updated.splice(toIndex, 0, moved)
    reorderQueue(updated)
  }

  return (
    <div className="fixed inset-0 z-50 flex lg:justify-end bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="flex-1 lg:hidden" onClick={() => setIsQueueDrawerOpen(false)} />
      <div className="w-full lg:w-96 h-full bg-pure-white dark:bg-noir-900 border-l border-pure-border dark:border-noir-700 shadow-2xl flex flex-col animate-slide-in-right">
        <div className="flex items-center justify-between p-4 border-b border-pure-border dark:border-noir-700">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-crimson-50 dark:bg-crimson-950/30 text-crimson-600 dark:text-crimson-400">
              <ListMusic className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-noir-900 dark:text-pure-white">Play Queue</h2>
              <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400">{queue.length} track{queue.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {queue.length > 0 && (
              <button
                onClick={clearQueue}
                className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-crimson-600 dark:hover:text-crimson-400 px-3 py-1.5 rounded-xl hover:bg-crimson-50 dark:hover:bg-crimson-950/30 transition-colors flex items-center gap-1.5 font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
            <button
              onClick={() => setIsQueueDrawerOpen(false)}
              className="p-2 text-neutral-500 dark:text-neutral-400 hover:text-noir-900 dark:hover:text-pure-white rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {currentSong && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-crimson-600 dark:text-crimson-400">NOW PLAYING</span>
                <span className="w-2 h-2 rounded-full bg-crimson-600 animate-pulse" />
              </div>
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-crimson-50 dark:bg-crimson-950/30 border border-crimson-200 dark:border-crimson-800">
                <img
                  src={currentSong.thumbnailUrl}
                  alt={currentSong.title}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-noir-900 dark:text-pure-white truncate">{currentSong.title}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{currentSong.artist}</p>
                </div>
                <EqualizerAnimation isPlaying={isPlaying} size="sm" />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-neutral-500 dark:text-neutral-400 block px-1">
              UP NEXT
            </span>

            {queue.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-neutral-200 dark:border-noir-700 bg-pure-canvas dark:bg-noir-800">
                <Disc3 className="w-12 h-12 text-neutral-400 dark:text-neutral-500 mx-auto mb-3 animate-spin-slow" />
                <p className="text-sm font-bold text-noir-900 dark:text-pure-white">Queue is empty</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Search for tracks to add them</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {queue.map((song, index) => {
                  const isCurrent = index === currentIndex
                  return (
                    <div
                      key={`${song.videoId}-${index}`}
                      className={clsx(
                        'group flex items-center gap-3 p-3 rounded-2xl transition-colors border',
                        isCurrent
                          ? 'bg-crimson-50 dark:bg-crimson-950/30 border-crimson-200 dark:border-crimson-800'
                          : 'bg-pure-white dark:bg-noir-800 border-neutral-200 dark:border-noir-700 hover:bg-neutral-50 dark:hover:bg-noir-700'
                      )}
                    >
                      <div className="relative shrink-0">
                        <img
                          src={song.thumbnailUrl}
                          alt={song.title}
                          className="w-10 h-10 rounded-xl object-cover"
                        />
                        {!isCurrent && (
                          <button
                            onClick={() => playSong(song)}
                            className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
                          >
                            <Play className="w-4 h-4 ml-0.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className={clsx('text-xs font-bold truncate', isCurrent ? 'text-crimson-600 dark:text-crimson-400' : 'text-noir-900 dark:text-pure-white')}>
                          {song.title}
                        </p>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">{song.artist}</p>
                      </div>

                      <span className="text-[11px] text-neutral-400 dark:text-neutral-500 font-mono">{formatTime(song.durationSec)}</span>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          disabled={index === 0}
                          onClick={() => moveSong(index, index - 1)}
                          className="p-1.5 text-neutral-400 hover:text-crimson-600 disabled:opacity-20 hover:bg-neutral-100 dark:hover:bg-noir-700 rounded-lg"
                          title="Move up"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          disabled={index === queue.length - 1}
                          onClick={() => moveSong(index, index + 1)}
                          className="p-1.5 text-neutral-400 hover:text-crimson-600 disabled:opacity-20 hover:bg-neutral-100 dark:hover:bg-noir-700 rounded-lg"
                          title="Move down"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => removeFromQueue(index)}
                          className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg"
                          title="Remove from queue"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}