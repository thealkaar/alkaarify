import { clsx } from 'clsx'

interface EqualizerAnimationProps {
  isPlaying: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg'
  barCount?: number
}

const sizeConfig = {
  xs: { width: '2px', gap: '1px', height: '16px', barCount: 4 },
  sm: { width: '3px', gap: '2px', height: '20px', barCount: 5 },
  md: { width: '4px', gap: '2px', height: '28px', barCount: 5 },
  lg: { width: '5px', gap: '3px', height: '36px', barCount: 5 },
}

export function EqualizerAnimation({ isPlaying, size = 'md', barCount }: EqualizerAnimationProps) {
  const config = sizeConfig[size]
  const count = barCount || config.barCount

  return (
    <div
      className={clsx('flex items-end gap-1', isPlaying ? '' : 'opacity-50')}
      style={{ height: config.height }}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="rounded bg-crimson-600 dark:bg-crimson-400"
          style={{
            width: config.width,
            height: '18%',
            animation: isPlaying
              ? `equalize ${1 + i * 0.15}s ease-in-out infinite ${i * 0.1}s`
              : 'none',
          }}
        />
      ))}
    </div>
  )
}