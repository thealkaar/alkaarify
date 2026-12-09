import { usePlayer } from '@/features/player/PlayerProvider'
import { useLikes } from '@/features/library/LikesProvider'
import { usePlaylists } from '@/features/library/PlaylistsProvider'
import { Play, Pause, Heart, Plus } from 'lucide-react'
import { clsx } from 'clsx'
import { EqualizerAnimation } from '@/features/player/EqualizerAnimation'
import { SimpleDropdown } from '@/shared/components/DropdownMenu'

interface SongCardProps {
  song: {
    videoId: string
    title: string
    artist: string
    thumbnailUrl: string
    duration: string
    durationSec: number
  }
  playlistQueue?: {
    videoId: string
    title: string
    artist: string
    thumbnailUrl: string
    duration: string
    durationSec: number
  }[]
}

export function SongCard({ song, playlistQueue = [] }: SongCardProps) {
  const { currentSong, isPlaying, playSong, pauseSong } = usePlayer()
  const { isLiked, toggleLike } = useLikes()
  const { handleAddSong } = usePlaylists()

  const isCurrentSong = currentSong && currentSong.videoId === song.videoId
  const currentlyPlaying = isCurrentSong && isPlaying
  const liked = isLiked(song.videoId)

  const handleCardClick = () => {
    if (currentlyPlaying) {
      pauseSong()
    } else {
      playSong(song, playlistQueue.length > 0 ? playlistQueue : [song])
    }
  }

  return (
    <div
      onClick={handleCardClick}
      className={clsx(
        'group relative p-3.5 rounded-3xl transition-all duration-300 cursor-pointer select-none flex flex-col justify-between',
        isCurrentSong
          ? 'bg-pure-white dark:bg-noir-800 border-2 border-crimson-600 dark:border-crimson-400 shadow-lg ring-2 ring-crimson-600/20 dark:ring-crimson-400/20'
          : 'bg-pure-white dark:bg-noir-800 hover:bg-neutral-50 dark:hover:bg-noir-700 border border-pure-border dark:border-noir-700 hover:border-crimson-300 dark:hover:border-crimson-700 shadow-sm hover:shadow-lg hover:-translate-y-1.5'
      )}
    >
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-noir-900 shadow-md mb-3 shine-overlay">
        <img
          src={song.thumbnailUrl}
          alt={song.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-noir-900/80 backdrop-blur-md border border-white/20 text-[9px] font-mono font-bold text-white tracking-widest uppercase shadow-sm">
          MASTER
        </div>

        {currentlyPlaying && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
            <div className="p-3 rounded-full bg-white/95 dark:bg-noir-900/95 border border-crimson-200 dark:border-crimson-800 shadow-xl">
              <EqualizerAnimation isPlaying={true} size="md" />
            </div>
          </div>
        )}

        <button
          onClick={(e) => { e.stopPropagation(); handleCardClick(); }}
          className={clsx(
            'absolute right-2.5 bottom-2.5 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg z-10',
            currentlyPlaying
              ? 'bg-gradient-to-tr from-crimson-900 to-crimson-700 text-white scale-100 opacity-100'
              : 'bg-gradient-to-tr from-crimson-900 to-crimson-700 hover:from-crimson-800 hover:to-crimson-600 text-white opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 hover:scale-110 active:scale-95'
          )}
          title={currentlyPlaying ? 'Pause' : 'Play'}
        >
          {currentlyPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>

        <button
          onClick={(e) => { e.stopPropagation(); toggleLike(song); }}
          className={clsx(
            'absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-all z-10 shadow-sm',
            liked
              ? 'bg-white dark:bg-noir-900 text-crimson-600 dark:text-crimson-400 opacity-100 border border-crimson-200 dark:border-crimson-800'
              : 'bg-black/50 text-white/80 opacity-0 group-hover:opacity-100 hover:text-white hover:bg-black/70'
          )}
          title={liked ? 'Remove from Liked' : 'Save to Liked'}
        >
          <Heart className={clsx('w-3.5 h-3.5', liked ? 'fill-crimson-600 dark:fill-crimson-400 text-crimson-600 dark:text-crimson-400' : '')} />
        </button>
      </div>

      <div className="flex items-start justify-between gap-1.5 min-w-0 px-0.5">
        <div className="min-w-0 flex-1">
          <h4 className={clsx('text-sm font-bold truncate leading-snug tracking-tight', isCurrentSong ? 'text-crimson-600 dark:text-crimson-400' : 'text-noir-900 dark:text-pure-white group-hover:text-crimson-600 dark:group-hover:text-crimson-400 transition-colors')}>
            {song.title}
          </h4>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">{song.artist}</p>
        </div>

        <div onClick={(e) => e.stopPropagation()} className="opacity-0 group-hover:opacity-100 transition-opacity">
          <SimpleDropdown
            trigger={<button className="p-1.5 rounded-xl text-neutral-400 hover:text-noir-900 dark:hover:text-pure-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"><Plus className="w-4 h-4" /></button>}
            items={[
              { label: 'Add to playlist', onClick: () => {}, icon: <Plus className="w-4 h-4" /> },
            ]}
          />
        </div>
      </div>
    </div>
  )
}