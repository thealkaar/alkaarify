import type { Track } from '@alkaarify/core'
import type {
  AudioBackend,
  AudioEngineConfig,
  PlayerEventType,
  PlayerEvents,
  PlayerState,
  PlaybackOptions,
  EngineStats,
} from './types'
import { YouTubeIframeBackend } from './backends/youtube-iframe'

export class AudioEngine {
  private backends: Map<string, AudioBackend> = new Map()
  private currentBackend: AudioBackend | null = null
  private config: AudioEngineConfig
  private state: PlayerState = 'idle'
  private currentTrack: Track | null = null
  private queue: Track[] = []
  private currentIndex = -1
  private history: Track[] = []
  private volume = 80
  private muted = false
  private eventListeners: Map<PlayerEventType, Set<Function>> = new Map()
  private initialized = false
  private crossfadeTimeout: ReturnType<typeof setTimeout> | null = null

  constructor(config: AudioEngineConfig = {}) {
    this.config = {
      preferredBackend: 'youtube-iframe',
      volume: 80,
      autoPlay: false,
      preloadNext: true,
      crossfadeDuration: 3,
      ...config,
    }
    this.volume = this.config.volume || 80
  }

  async initialize(): Promise<void> {
    if (this.initialized) return

    this.registerBackend(new YouTubeIframeBackend())

    const backendName = this.config.preferredBackend || 'youtube-iframe'
    const backend = this.backends.get(backendName)

    if (!backend) {
      throw new Error(`Preferred backend "${backendName}" not found`)
    }

    await backend.initialize()
    this.currentBackend = backend
    this.setupBackendListeners(backend)
    this.currentBackend.setVolume(this.volume)
    this.initialized = true
  }

  private registerBackend(backend: AudioBackend): void {
    this.backends.set(backend.name, backend)
  }

  private setupBackendListeners(backend: AudioBackend): void {
    backend.on('ready', () => this.emit('ready'))
    backend.on('play', () => {
      this.state = 'playing'
      this.emit('play')
    })
    backend.on('pause', () => {
      this.state = 'paused'
      this.emit('pause')
    })
    backend.on('ended', () => {
      this.state = 'ended'
      this.emit('ended')
      this.handleTrackEnded()
    })
    backend.on('timeupdate', (time: number) => this.emit('timeupdate', time))
    backend.on('durationchange', (duration: number) => this.emit('durationchange', duration))
    backend.on('volumechange', (vol: number, muted: boolean) => {
      this.volume = vol
      this.muted = muted
      this.emit('volumechange', vol, muted)
    })
    backend.on('error', (error: Error) => {
      this.state = 'error'
      this.emit('error', error)
      this.handleError(error)
    })
    backend.on('buffering', (isBuffering: boolean) => {
      if (isBuffering) this.state = 'buffering'
      this.emit('buffering', isBuffering)
    })
    backend.on('stalled', () => this.emit('stalled'))
  }

  private async handleTrackEnded(): Promise<void> {
    if (this.config.preloadNext && this.currentIndex + 1 < this.queue.length) {
      const nextTrack = this.queue[this.currentIndex + 1]
      this.playNext()
    }
  }

  private handleError(error: Error): void {
    console.error('Playback error:', error)
    if (this.currentIndex + 1 < this.queue.length) {
      this.playNext()
    }
  }

  async load(track: Track, queue?: Track[]): Promise<void> {
    if (!this.currentBackend) throw new Error('Audio engine not initialized')

    if (queue) {
      this.queue = queue
      this.currentIndex = this.queue.findIndex(t => t.videoId === track.videoId)
      if (this.currentIndex === -1) {
        this.currentIndex = 0
        this.queue.unshift(track)
      }
    } else {
      const existingIndex = this.queue.findIndex(t => t.videoId === track.videoId)
      if (existingIndex !== -1) {
        this.currentIndex = existingIndex
      } else {
        this.queue.splice(this.currentIndex + 1, 0, track)
        this.currentIndex++
      }
    }

    this.currentTrack = track
    this.history.push(track)
    if (this.history.length > 50) this.history.shift()

    await this.currentBackend.load(track)

    if (this.config.autoPlay) {
      await this.play()
    }

    this.emit('trackchange', track)
  }

  async play(): Promise<void> {
    if (!this.currentBackend) throw new Error('Audio engine not initialized')
    if (!this.currentTrack) throw new Error('No track loaded')
    await this.currentBackend.play()
  }

  pause(): void {
    if (!this.currentBackend) return
    this.currentBackend.pause()
  }

  stop(): void {
    if (!this.currentBackend) return
    this.currentBackend.stop()
    this.currentTrack = null
    this.queue = []
    this.currentIndex = -1
  }

  async seek(seconds: number): Promise<void> {
    if (!this.currentBackend) throw new Error('Audio engine not initialized')
    await this.currentBackend.seek(seconds)
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(100, volume))
    if (this.currentBackend) {
      this.currentBackend.setVolume(this.volume)
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted
    if (this.currentBackend) {
      this.currentBackend.setMuted(muted)
    }
  }

  toggleMute(): void {
    this.setMuted(!this.muted)
  }

  getCurrentTime(): number {
    return this.currentBackend?.getCurrentTime() || 0
  }

  getDuration(): number {
    return this.currentBackend?.getDuration() || (this.currentTrack?.durationSec || 0)
  }

  getVolume(): number {
    return this.volume
  }

  isMuted(): boolean {
    return this.muted
  }

  getState(): PlayerState {
    return this.state
  }

  getCurrentTrack(): Track | null {
    return this.currentTrack
  }

  getQueue(): Track[] {
    return [...this.queue]
  }

  getCurrentIndex(): number {
    return this.currentIndex
  }

  getHistory(): Track[] {
    return [...this.history]
  }

  playNext(): boolean {
    if (this.queue.length === 0) return false

    let nextIndex = this.currentIndex + 1
    if (nextIndex >= this.queue.length) {
      nextIndex = 0
    }

    if (nextIndex !== this.currentIndex) {
      this.currentIndex = nextIndex
      this.load(this.queue[nextIndex], this.queue)
      return true
    }
    return false
  }

  playPrevious(): boolean {
    if (this.queue.length === 0) return false

    if (this.getCurrentTime() > 3) {
      this.seek(0)
      return true
    }

    let prevIndex = this.currentIndex - 1
    if (prevIndex < 0) {
      prevIndex = this.queue.length - 1
    }

    if (prevIndex !== this.currentIndex) {
      this.currentIndex = prevIndex
      this.load(this.queue[prevIndex], this.queue)
      return true
    }
    return false
  }

  playAt(index: number): boolean {
    if (index < 0 || index >= this.queue.length) return false
    this.currentIndex = index
    this.load(this.queue[index], this.queue)
    return true
  }

  addToQueue(track: Track, playNow = false): void {
    const exists = this.queue.some(t => t.videoId === track.videoId)
    if (exists) return

    if (this.queue.length === 0) {
      this.queue = [track]
      this.currentIndex = 0
    } else if (playNow) {
      this.queue.splice(this.currentIndex + 1, 0, track)
      this.currentIndex++
    } else {
      this.queue.push(track)
    }

    this.emit('queuechange', [...this.queue])
  }

  removeFromQueue(index: number): void {
    if (index < 0 || index >= this.queue.length) return

    this.queue.splice(index, 1)

    if (index === this.currentIndex) {
      if (this.queue.length === 0) {
        this.stop()
      } else {
        const nextIndex = index >= this.queue.length ? 0 : index
        this.currentIndex = nextIndex
        this.load(this.queue[nextIndex], this.queue)
      }
    } else if (index < this.currentIndex) {
      this.currentIndex--
    }

    this.emit('queuechange', [...this.queue])
  }

  reorderQueue(newQueue: Track[]): void {
    if (newQueue.length !== this.queue.length) return

    this.queue = newQueue
    if (this.currentTrack) {
      const newIndex = this.queue.findIndex(t => t.videoId === this.currentTrack!.videoId)
      if (newIndex !== -1) this.currentIndex = newIndex
    }
    this.emit('queuechange', [...this.queue])
  }

  clearQueue(): void {
    this.queue = []
    this.currentIndex = -1
    this.currentTrack = null
    this.stop()
    this.emit('queuechange', [])
  }

  getStats(): EngineStats {
    return {
      backend: this.currentBackend?.name || 'none',
      state: this.state,
      currentTime: this.getCurrentTime(),
      duration: this.getDuration(),
      buffered: 0,
      volume: this.volume,
      muted: this.muted,
    }
  }

  on<T extends PlayerEventType>(event: T, callback: PlayerEvents[T]): () => void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set())
    }
    this.eventListeners.get(event)!.add(callback)
    return () => this.off(event, callback)
  }

  off<T extends PlayerEventType>(event: T, callback: PlayerEvents[T]): void {
    this.eventListeners.get(event)?.delete(callback)
  }

  once<T extends PlayerEventType>(event: T, callback: PlayerEvents[T]): void {
    const wrapper = function(...args: unknown[]) {
      this.off(event, wrapper)
      callback(...args as Parameters<PlayerEvents[T]>)
    }.bind(this)
    this.on(event, wrapper)
  }

  private emit<T extends PlayerEventType>(event: T, ...args: Parameters<PlayerEvents[T]>): void {
    const callbacks = this.eventListeners.get(event)
    if (callbacks) {
      callbacks.forEach(cb => {
        try {
          cb(...args)
        } catch (err) {
          console.error(`Error in ${event} listener:`, err)
        }
      })
    }
  }

  destroy(): void {
    if (this.crossfadeTimeout) {
      clearTimeout(this.crossfadeTimeout)
    }
    this.currentBackend?.destroy()
    this.backends.clear()
    this.currentBackend = null
    this.eventListeners.clear()
    this.initialized = false
    this.state = 'idle'
    this.currentTrack = null
    this.queue = []
    this.currentIndex = -1
    this.history = []
  }
}