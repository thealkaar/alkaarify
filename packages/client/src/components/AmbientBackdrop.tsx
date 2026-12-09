import { usePlayer } from '@/features/player/PlayerProvider'
import { clsx } from 'clsx'

export function AmbientBackdrop() {
  const { currentSong, isPlaying } = usePlayer()

  if (!currentSong || !isPlaying) return null

  const colors = [
    'from-crimson-500/20 via-transparent to-transparent',
    'from-crimson-400/15 via-transparent to-transparent',
    'from-rose-500/20 via-transparent to-transparent',
  ]

  return (
    <div
      className={clsx(
        'fixed inset-0 z-0 pointer-events-none transition-all duration-1000',
        'bg-gradient-to-br',
        colors[Math.abs(currentSong.videoId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % colors.length]
      )}
      aria-hidden="true"
    />
  )
}