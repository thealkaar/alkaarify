import type { Track } from '@alkaarify/core'

export type PlayerEventType =
  | 'ready'
  | 'play'
  | 'pause'
  | 'ended'
  | 'timeupdate'
  | 'durationchange'
  | 'volumechange'
  | 'error'
  | 'buffering'
  | 'stalled'
  | 'trackchange'
  | 'queuechange'

export type PlayerState = 'idle' | 'loading' | 'playing' | 'paused' | 'buffering' | 'ended' | 'error'

export interface PlayerEvents {
  ready: () => void
  play: () => void
  pause: () => void
  ended: () => void
  timeupdate: (currentTime: number) => void
  durationchange: (duration: number) => void
  volumechange: (volume: number, muted: boolean) => void
  error: (error: Error) => void
  buffering: (isBuffering: boolean) => void
  stalled: () => void
  trackchange: (track: Track) => void
  queuechange: (queue: Track[]) => void
}

export type EventCallback<T extends PlayerEventType> = PlayerEvents[T]

export interface AudioBackend {
  readonly name: string
  readonly isReady: boolean
  readonly state: PlayerState

  initialize(): Promise<void>
  load(track: Track): Promise<void>
  play(): Promise<void>
  pause(): void
  stop(): void
  seek(seconds: number): Promise<void>
  setVolume(volume: number): void
  setMuted(muted: boolean): void
  getCurrentTime(): number
  getDuration(): number
  getVolume(): number
  isMuted(): boolean

  on<T extends PlayerEventType>(event: T, callback: EventCallback<T>): () => void
  off<T extends PlayerEventType>(event: T, callback: EventCallback<T>): void
  once<T extends PlayerEventType>(event: T, callback: EventCallback<T>): void

  destroy(): void
}

export interface AudioEngineConfig {
  preferredBackend?: string
  volume?: number
  autoPlay?: boolean
  preloadNext?: boolean
  crossfadeDuration?: number
}

export interface PlaybackOptions {
  track: Track
  queue?: Track[]
  startTime?: number
}

export interface EngineStats {
  backend: string
  state: PlayerState
  currentTime: number
  duration: number
  buffered: number
  volume: number
  muted: boolean
  latency?: number
}