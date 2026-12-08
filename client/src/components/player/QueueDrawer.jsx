import React from 'react';
import { usePlayer } from '../../context/PlayerContext';
import { X, Play, Trash2, ListMusic, ArrowUp, ArrowDown, Disc3, Sparkles } from 'lucide-react';
import EqualizerAnimation from './EqualizerAnimation';

export default function QueueDrawer() {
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
    clearQueue
  } = usePlayer();

  if (!isQueueDrawerOpen) return null;

  const moveSong = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= queue.length) return;
    const updated = [...queue];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    reorderQueue(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm transition-opacity animate-fade-in select-none">
      {/* Backdrop click to close */}
      <div
        className="flex-1"
        onClick={() => setIsQueueDrawerOpen(false)}
      />

      <div className="w-full max-w-md h-full bg-pure-white border-l border-pure-border shadow-2xl flex flex-col backdrop-blur-3xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-pure-border bg-pure-canvas">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-crimson-50 border border-crimson-200 text-crimson-800 shadow-sm">
              <ListMusic className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-xl text-noir-900 font-display tracking-tight">Play Queue</h2>
              <p className="text-xs text-neutral-500 font-mono">{queue.length} Master Track{queue.length !== 1 ? 's' : ''}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {queue.length > 0 && (
              <button
                onClick={clearQueue}
                className="text-xs text-neutral-500 hover:text-crimson-800 px-3 py-1.5 rounded-xl hover:bg-crimson-50 transition-colors flex items-center gap-1.5 font-bold"
                title="Clear queue"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
            <button
              onClick={() => setIsQueueDrawerOpen(false)}
              className="p-2 text-neutral-400 hover:text-noir-900 rounded-xl hover:bg-neutral-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Queue Content List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Now Playing section */}
          {currentSong && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-crimson-800">
                  CURRENTLY STREAMING
                </span>
                <span className="w-2 h-2 rounded-full bg-crimson-700 animate-pulse shadow-[0_0_6px_#990011]" />
              </div>

              <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-crimson-50 via-pure-white to-pure-canvas border border-crimson-200 shadow-sm">
                <img
                  src={currentSong.thumbnailUrl || currentSong.thumbnail_url}
                  alt={currentSong.title}
                  className="w-12 h-12 rounded-xl object-cover shadow border border-black/10"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-noir-900 truncate font-sans tracking-tight">
                    {currentSong.title}
                  </p>
                  <p className="text-xs text-neutral-500 truncate mt-0.5 font-sans">
                    {currentSong.artist}
                  </p>
                </div>
                <EqualizerAnimation isPlaying={isPlaying} size="sm" />
              </div>
            </div>
          )}

          {/* Up Next section */}
          <div className="space-y-2.5">
            <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-neutral-400 px-1">
              UP NEXT IN QUEUE
            </span>

            {queue.length === 0 ? (
              <div className="text-center py-16 px-4 rounded-3xl border border-dashed border-neutral-200 bg-pure-canvas">
                <Disc3 className="w-12 h-12 text-neutral-400 mx-auto mb-2.5 animate-spin-slow" />
                <p className="text-sm text-noir-800 font-bold font-display">Your queue is quiet</p>
                <p className="text-xs text-neutral-500 mt-1 font-sans">Search for tracks to add them to your stream</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {queue.map((song, index) => {
                  const isCurrent = index === currentIndex;
                  return (
                    <div
                      key={`${song.videoId || song.video_id}-${index}`}
                      className={`group flex items-center gap-3 p-3 rounded-2xl transition-all border ${
                        isCurrent
                          ? 'bg-crimson-50/60 border-crimson-200 shadow-sm'
                          : 'bg-pure-white border-neutral-200/80 hover:bg-neutral-50 hover:border-neutral-300'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <img
                          src={song.thumbnailUrl || song.thumbnail_url}
                          alt={song.title}
                          className="w-10 h-10 rounded-xl object-cover border border-black/10"
                        />
                        {!isCurrent && (
                          <button
                            onClick={() => playSong(song)}
                            className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
                          >
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-bold truncate ${isCurrent ? 'text-crimson-800 font-sans' : 'text-noir-900'}`}>
                          {song.title}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate mt-0.5 font-sans">
                          {song.artist}
                        </p>
                      </div>

                      <span className="text-[11px] text-neutral-400 font-mono">
                        {song.duration}
                      </span>

                      {/* Reorder & Remove Actions */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          disabled={index === 0}
                          onClick={() => moveSong(index, index - 1)}
                          className="p-1 text-neutral-400 hover:text-crimson-800 disabled:opacity-20 hover:bg-neutral-100 rounded-lg"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={index === queue.length - 1}
                          onClick={() => moveSong(index, index + 1)}
                          className="p-1 text-neutral-400 hover:text-crimson-800 disabled:opacity-20 hover:bg-neutral-100 rounded-lg"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => removeFromQueue(index)}
                          className="p-1 text-neutral-400 hover:text-crimson-800 hover:bg-crimson-50 rounded-lg"
                          title="Remove from queue"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


