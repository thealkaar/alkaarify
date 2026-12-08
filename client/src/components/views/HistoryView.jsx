import React, { useState, useEffect, useCallback } from 'react';
import { getHistory, clearHistory } from '../../services/api';
import { usePlayer } from '../../context/PlayerContext';
import { useToast } from '../../context/ToastContext';
import SongRow from '../search/SongRow';
import { History, Play, Trash2, Loader2, Sparkles, Disc3 } from 'lucide-react';

export default function HistoryView({ onNavigateToSearch }) {
  const { playSong } = usePlayer();
  const toast = useToast();

  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getHistory(50);
      setHistoryItems(data || []);
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleClearHistory = async () => {
    if (!confirm('Are you sure you want to clear your listening history?')) return;

    try {
      await clearHistory();
      setHistoryItems([]);
      toast.info('Listening history cleared.');
    } catch {
      toast.error('Failed to clear history.');
    }
  };

  const handlePlayAll = () => {
    if (historyItems.length > 0) {
      playSong(historyItems[0], historyItems);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8 pb-32 select-none">
      {/* Stream Session Hero Banner */}
      <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6 p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-crimson-50/80 via-pure-white to-pure-canvas border border-crimson-200 shadow-premium-hover relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8 relative z-10">
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-gradient-to-tr from-crimson-950 via-crimson-800 to-crimson-700 flex items-center justify-center text-white shadow-crimson-button shrink-0 border border-crimson-200/40">
            <History className="w-14 h-14 sm:w-18 sm:h-18" />
          </div>

          <div className="text-center sm:text-left space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-crimson-100/70 border border-crimson-300 text-crimson-900 text-[10px] font-mono font-bold tracking-widest uppercase shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-crimson-800" />
              <span>SESSION STREAM LOG</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-black font-display text-noir-950 tracking-tight leading-none">
              Playback History
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600 font-sans">
              Complete chronological audit of your high-fidelity audio sessions
            </p>
          </div>
        </div>

        {historyItems.length > 0 && (
          <div className="flex items-center gap-3 relative z-10">
            <button
              onClick={handlePlayAll}
              className="px-7 py-3.5 bg-gradient-to-r from-crimson-950 via-crimson-900 to-crimson-800 text-white font-black rounded-2xl shadow-crimson-button hover:from-crimson-900 hover:to-crimson-700 active:scale-95 transition-all flex items-center gap-2 text-xs font-sans tracking-wide"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
              <span>REPLAY ALL</span>
            </button>
            <button
              onClick={handleClearHistory}
              className="px-5 py-3.5 bg-pure-white hover:bg-crimson-50 text-neutral-500 hover:text-crimson-800 border border-neutral-300 hover:border-crimson-300 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 active:scale-95 shadow-sm"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Log</span>
            </button>
          </div>
        )}
      </div>

      {/* History Items List */}
      {loading ? (
        <div className="py-28 text-center">
          <Loader2 className="w-12 h-12 text-crimson-800 animate-spin mx-auto" />
        </div>
      ) : historyItems.length === 0 ? (
        <div className="py-24 text-center max-w-md mx-auto space-y-4 bg-pure-white rounded-3xl border border-dashed border-neutral-300 p-10 shadow-premium-card">
          <Disc3 className="w-14 h-14 text-neutral-400 mx-auto animate-spin-slow" />
          <h3 className="text-xl font-black text-noir-900 font-display">No streams recorded yet</h3>
          <p className="text-xs text-neutral-500 font-sans leading-relaxed">
            Start playing tracks on Alkaarify and they will automatically populate here.
          </p>
          <button
            onClick={onNavigateToSearch}
            className="mt-3 px-6 py-2.5 bg-pure-white hover:bg-neutral-100 text-crimson-800 border border-crimson-300 rounded-2xl text-xs font-bold transition-all shadow-sm active:scale-95"
          >
            Start Streaming
          </button>
        </div>
      ) : (
        <div className="bg-pure-white rounded-3xl border border-neutral-200 p-2 divide-y divide-neutral-100 shadow-premium-card">
          {historyItems.map((song, index) => (
            <div key={`${song.video_id || song.videoId}-${song.id || index}`}>
              <SongRow
                song={song}
                index={index}
                playlistQueue={historyItems}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

