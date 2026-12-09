import { useState, useEffect, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { History, Play, Trash2, Loader2, Sparkles, Disc3 } from 'lucide-react'
import { clsx } from 'clsx'
import { api } from '@/shared/utils/api'
import { type Track } from '@alkaarify/core'
import { usePlayer } from '@/features/player/PlayerProvider'
import { SongRow } from '../search/SongRow'
import { formatTime } from '@/shared/utils'
import { useToast } from '@/shared/context/ToastContext'

export function HistoryPage() {
  const { playSong } = usePlayer()
  const queryClient = useQueryClient()
  const { info: toastInfo, error: toastError } = useToast()
  const [historyItems, setHistoryItems] = useState<Track[]>([])

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['history'],
    queryFn: async () => {
      const res = await api.get('/history', { params: { limit: 50 } })
      return res.data.history as Track[]
    },
    staleTime: 1000 * 60 * 2,
  })

  useEffect(() => {
    if (data) setHistoryItems(data)
  }, [data])

  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      await api.delete('/history')
    },
    onSuccess: () => {
      setHistoryItems([])
      queryClient.invalidateQueries({ queryKey: ['history'] })
      toastInfo('Listening history cleared.')
    },
    onError: () => {
      toastError('Failed to clear history.')
    },
  })

  const handleClearHistory = () => {
    if (confirm('Are you sure you want to clear your listening history?')) {
      clearHistoryMutation.mutate()
    }
  }

  const handlePlayAll = () => {
    if (historyItems.length > 0) {
      playSong(historyItems[0], historyItems)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8 pb-32">
      <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6 p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-crimson-50/80 via-pure-white to-pure-canvas dark:from-crimson-950/30 dark:via-noir-900 dark:to-noir-900 border border-crimson-200 dark:border-crimson-800 shadow-lg relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8 relative z-10">
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-gradient-to-tr from-crimson-600 via-crimson-700 to-crimson-900 flex items-center justify-center text-white shadow-lg shrink-0 border border-crimson-300 dark:border-crimson-700">
            <History className="w-14 h-14 sm:w-18 sm:h-18" />
          </div>

          <div className="text-center sm:text-left space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-crimson-100/70 dark:bg-crimson-950/30 border border-crimson-300 dark:border-crimson-700 text-crimson-900 dark:text-crimson-100 text-[10px] font-mono font-bold tracking-widest uppercase shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-crimson-600 dark:text-crimson-400" />
              <span>SESSION STREAM LOG</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-black font-display text-noir-950 dark:text-pure-white tracking-tight leading-none">
              Playback History
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
              Complete chronological audit of your high-fidelity audio sessions
            </p>
          </div>
        </div>

        {historyItems.length > 0 && (
          <div className="flex items-center gap-3 relative z-10 w-full sm:w-auto">
            <button
              onClick={handlePlayAll}
              className="px-7 py-3.5 bg-gradient-to-r from-crimson-600 via-crimson-700 to-crimson-900 text-white font-black rounded-2xl shadow-lg hover:from-crimson-700 hover:to-crimson-800 active:scale-95 transition-all flex items-center gap-2 text-xs font-sans tracking-wide"
            >
              <Play className="w-4 h-4 ml-0.5" />
              <span>REPLAY ALL</span>
            </button>
            <button
              onClick={handleClearHistory}
              disabled={clearHistoryMutation.isPending}
              className="px-5 py-3.5 bg-pure-white dark:bg-noir-800 hover:bg-crimson-50 dark:hover:bg-crimson-950/30 text-neutral-500 dark:text-neutral-400 hover:text-crimson-600 dark:hover:text-crimson-400 border border-neutral-300 dark:border-noir-700 hover:border-crimson-300 dark:hover:border-crimson-700 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 active:scale-95 shadow-sm"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Log</span>
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="py-28 text-center">
          <Loader2 className="w-12 h-12 text-crimson-600 dark:text-crimson-400 animate-spin mx-auto" />
        </div>
      ) : historyItems.length === 0 ? (
        <div className="py-24 text-center max-w-md mx-auto space-y-4 bg-pure-white dark:bg-noir-800 rounded-3xl border border-dashed border-neutral-300 dark:border-noir-700 p-10 shadow-sm">
          <Disc3 className="w-14 h-14 text-neutral-400 dark:text-neutral-500 mx-auto animate-spin-slow" />
          <h3 className="text-xl font-black text-noir-900 dark:text-pure-white">No streams recorded yet</h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
            Start playing tracks on Alkaarify and they will automatically populate here.
          </p>
          <Link to="/search" className="mt-3 px-6 py-2.5 bg-pure-white dark:bg-noir-800 hover:bg-neutral-100 dark:hover:bg-noir-700 text-crimson-600 dark:text-crimson-400 border border-crimson-300 dark:border-crimson-700 rounded-2xl text-xs font-bold transition-all shadow-sm active:scale-95 inline-block">
            Start Streaming
          </Link>
        </div>
      ) : (
        <div className="bg-pure-white dark:bg-noir-800 rounded-3xl border border-neutral-200 dark:border-noir-700 p-2 divide-y divide-neutral-200 dark:divide-noir-700 shadow-sm">
          {historyItems.map((song, index) => (
            <div key={`${song.videoId}-${song.id || index}`}>
              <SongRow song={song} index={index} playlistQueue={historyItems} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}