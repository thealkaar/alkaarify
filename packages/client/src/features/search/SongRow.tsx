import { usePlayer } from '@/features/player/PlayerProvider'
import { useLikes } from '@/features/library/LikesProvider'
import { usePlaylists } from '@/features/library/PlaylistsProvider'
import { Play, Pause, Heart, Clock, Plus } from 'lucide-react'
import { clsx } from 'clsx'
import { EqualizerAnimation } from '@/features/player/EqualizerAnimation'
import { SimpleDropdown } from '@/shared/components/DropdownMenu'

interface SongRowProps {
  song: {
    videoId: string
    title: string
    artist: string
    thumbnailUrl: string
    duration: string
    durationSec: number
  }
  index: number
  playlistQueue?: {
    videoId: string
    title: string
    artist: string
    thumbnailUrl: string
    duration: string
    durationSec: number
  }[]
  showIndex?: boolean
  onRemove?: (song: { videoId: string }) => void
}

export function SongRow({ song, index, playlistQueue = [], showIndex = true, onRemove }: SongRowProps) {
  const { currentSong, isPlaying, playSong, pauseSong } = usePlayer()
  const { isLiked, toggleLike } = useLikes()
  const { handleAddSong } = usePlaylists()

  const isCurrentSong = currentSong && currentSong.videoId === song.videoId
  const currentlyPlaying = isCurrentSong && isPlaying
  const liked = isLiked(song.videoId)

  const handleRowClick = () => {
    if (currentlyPlaying) {
      pauseSong()
    } else {
      playSong(song, playlistQueue.length > 0 ? playlistQueue : [song])
    }
  }

  return (
    <div
      onClick={handleRowClick}
      className={clsx(
        'group relative flex items-center gap-3 sm:gap-4 px-3.5 py-2.5 rounded-2xl transition-all duration-200 cursor-pointer select-none',
        isCurrentSong
          ? 'bg-crimson-50 dark:bg-crimson-950/30 border-l-4 border-l-crimson-600 dark:border-l-crimson-400 text-noir-900 dark:text-pure-white shadow-sm'
          : 'hover:bg-neutral-100 dark:hover:bg-noir-800 text-neutral-600 dark:text-neutral-300 hover:text-noir-900 dark:hover:text-pure-white border-l-4 border-l-transparent'
      )}
    >
      {showIndex && (
        <div className="w-6 flex items-center justify-center text-xs font-mono text-neutral-400 dark:text-neutral-500 group-hover:text-noir-900 dark:group-hover:text-pure-white shrink-0">
          {currentlyPlaying ? (
            <EqualizerAnimation isPlaying={true} size="xs" />
          ) : (
            <>
              <span className="group-hover:hidden font-semibold">{String(index + 1).padStart(2, '0')}</span>
              <Play className="w-3.5 h-3.5 fill-current hidden group-hover:block text-crimson-600 dark:text-crimson-400 ml-0.5" />
            </>
          )}
        </div>
      )}

      <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden bg-noir-900 shrink-0 shadow-sm">
        <img
          src={song.thumbnailUrl}
          alt={song.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {currentlyPlaying && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <Pause className="w-4 h-4 fill-white text-white" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className={clsx('text-sm font-bold truncate leading-tight', isCurrentSong ? 'text-crimson-600 dark:text-crimson-400 font-extrabold' : 'text-noir-900 dark:text-pure-white group-hover:text-crimson-600 dark:group-hover:text-crimson-400 transition-colors')}>
          {song.title}
        </p>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">{song.artist}</p>
      </div>

      <div className="flex items-center gap-3 shrink-0" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => toggleLike(song)}
          className={clsx('p-1.5 rounded-lg transition-all active:scale-90', liked ? 'text-crimson-600 dark:text-crimson-400 opacity-100' : 'text-neutral-400 opacity-0 group-hover:opacity-100 hover:text-crimson-600 dark:hover:text-crimson-400 hover:bg-neutral-100 dark:hover:bg-neutral-800')}
          title={liked ? 'Remove from Liked' : 'Save to Liked'}
        >
          <Heart className={clsx('w-4 h-4', liked ? 'fill-crimson-600 dark:fill-crimson-400 text-crimson-600 dark:text-crimson-400' : '')} />
        </button>

        <span className="text-xs font-mono font-medium text-neutral-400 dark:text-neutral-500 w-12 text-right hidden sm:block">
          {song.duration}
        </span>

        <SimpleDropdown
          trigger={<button className="p-1.5 text-neutral-400 hover:text-noir-900 dark:hover:text-pure-white rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"><Plus className="w-4 h-4" /></button>}
          items={[
            { label: 'Add to playlist', onClick: () => {}, icon: <Plus className="w-4 h-4" /> },
          ]}
        />

        {onRemove && (
          <button
            onClick={() => onRemove(song)}
            className="p-1.5 text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors opacity-0 group-hover:opacity-100 text-lg leading-none"
            title="Remove"
          >
            ×
          </button>
        )}
      </div>
    </div>
  )
}