import type { Track } from '@alkaarify/core'
import type {
  AudioBackend,
  PlayerEventType,
  PlayerEvents,
  PlayerState,
} from '../types'

declare global {
  interface Window {
    YT: {
      Player: new (element: string | HTMLElement, options: YouTubePlayerOptions) => YTPlayer
      PlayerState: {
        UNSTARTED: -1
        ENDED: 0
        PLAYING: 1
        PAUSED: 2
        BUFFERING: 3
        CUED: 5
      }
    }
    onYouTubeIframeAPIReady: () => void
  }
}

interface YouTubePlayerOptions {
  height: string
  width: string
  playerVars: YouTubePlayerVars
  events: {
    onReady?: (event: YTEvent) => void
    onStateChange?: (event: YTStateChangeEvent) => void
    onError?: (event: YTErrorEvent) => void
    onPlaybackQualityChange?: (event: YTEvent) => void
    onPlaybackRateChange?: (event: YTEvent) => void
  }
}

interface YouTubePlayerVars {
  autoplay: 0 | 1
  controls: 0 | 1 | 2
  disablekb: 0 | 1
  fs: 0 | 1
  playsinline: 0 | 1
  rel: 0 | 1
  origin: string
  iv_load_policy?: 1 | 3
  modestbranding?: 0 | 1
  showinfo?: 0 | 1
  enablejsapi: 1
}

interface YTPlayer {
  playVideo(): void
  pauseVideo(): void
  stopVideo(): void
  seekTo(seconds: number, allowSeekAhead: boolean): void
  loadVideoById(videoId: string, startSeconds?: number): void
  cueVideoById(videoId: string, startSeconds?: number): void
  getCurrentTime(): number
  getDuration(): number
  getVolume(): number
  setVolume(volume: number): void
  mute(): void
  unMute(): void
  isMuted(): boolean
  getPlayerState(): number
  getVideoLoadedFraction(): number
  getPlaybackQuality(): string
  setPlaybackQuality(quality: string): void
  destroy(): void
  getIframe(): HTMLIFrameElement
}

interface YTEvent {
  target: YTPlayer
  data?: unknown
}

interface YTStateChangeEvent extends YTEvent {
  data: number
}

interface YTErrorEvent extends YTEvent {
  data: number
}

const YOUTUBE_IFRAME_API_URL = 'https://www.youtube.com/iframe_api'
const PLAYER_ELEMENT_ID = 'alkaarify-youtube-player'

// Module-level singleton state (shared across all instances)
let youtubeApiLoadPromise: Promise<void> | null = null
let sharedPlayer: YTPlayer | null = null
let sharedPlayerReady = false
let sharedApiLoadPromise: Promise<void> | null = null
let sharedPlayerInitPromise: Promise<void> | null = null
let sharedInitializationStarted = false
let sharedCurrentTrack: Track | null = null
let sharedEventListeners: Map<PlayerEventType, Set<Function>> = new Map()
let sharedTimeUpdateInterval: ReturnType<typeof setInterval> | null = null
let sharedLastState: PlayerState = 'idle'

const STATE_MAP: Record<number, PlayerState> = {
  [-1]: 'idle',
  [0]: 'ended',
  [1]: 'playing',
  [2]: 'paused',
  [3]: 'buffering',
  [5]: 'loading',
}

function loadYouTubeIframeApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve()
  if (youtubeApiLoadPromise) return youtubeApiLoadPromise

  youtubeApiLoadPromise = new Promise<void>((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady
    const script = Array.from(document.scripts).find(item => item.src === YOUTUBE_IFRAME_API_URL)
    const timeout = setTimeout(() => reject(new Error('YouTube IFrame API load timeout')), 15000)

    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.()
      clearTimeout(timeout)
      if (window.YT?.Player) resolve()
      else reject(new Error('YouTube IFrame API loaded without Player'))
    }

    if (!script) {
      const apiScript = document.createElement('script')
      apiScript.src = YOUTUBE_IFRAME_API_URL
      apiScript.async = true
      apiScript.onerror = () => {
        clearTimeout(timeout)
        reject(new Error('Failed to load YouTube IFrame API'))
      }
      document.head.appendChild(apiScript)
    } else {
      script.addEventListener('error', () => {
        clearTimeout(timeout)
        reject(new Error('Failed to load YouTube IFrame API'))
      }, { once: true })
    }
  }).catch(error => {
    youtubeApiLoadPromise = null
    throw error
  })

  return youtubeApiLoadPromise
}

export class YouTubeIframeBackend implements AudioBackend {
  readonly name = 'youtube-iframe'

  get isReady(): boolean {
    return sharedPlayerReady && sharedPlayer !== null
  }

  get state(): PlayerState {
    if (!sharedPlayer) return 'idle'
    const ytState = sharedPlayer.getPlayerState()
    return STATE_MAP[ytState] || 'idle'
  }

  async initialize(): Promise<void> {
    console.log('[YouTubeIframeBackend] initialize() called')

    // If already initialized and player is ready, return immediately
    if (sharedPlayerReady && sharedPlayer) {
      console.log('[YouTubeIframeBackend] Already initialized and ready')
      return Promise.resolve()
    }

    // If there's already a resolving promise, return it
    if (sharedApiLoadPromise) {
      console.log('[YouTubeIframeBackend] Returning existing sharedApiLoadPromise')
      return sharedApiLoadPromise
    }

    // Mark initialization as started SYNCHRONOUSLY before any async work
    sharedInitializationStarted = true

    sharedApiLoadPromise = loadYouTubeIframeApi()
      .then(() => {
        console.log('[YouTubeIframeBackend] YouTube API loaded, initializing player...')
        return this.initPlayer()
      })
      .catch(error => {
        console.error('[YouTubeIframeBackend] Failed to initialize:', error)
        sharedInitializationStarted = false
        sharedApiLoadPromise = null
        throw error
      })

    return sharedApiLoadPromise
  }

  private async initPlayer(): Promise<void> {
    console.log('[YouTubeIframeBackend] initPlayer() called')

    // If player already exists and is ready, return immediately
    if (sharedPlayerReady && sharedPlayer) {
      console.log('[YouTubeIframeBackend] Player already ready')
      return Promise.resolve()
    }

    // If player initialization already in progress, return existing promise
    if (sharedPlayerInitPromise) {
      console.log('[YouTubeIframeBackend] Player initialization already in progress')
      return sharedPlayerInitPromise
    }

    // Clean up any existing player
    if (sharedPlayer) {
      console.log('[YouTubeIframeBackend] Cleaning up existing player')
      try {
        sharedPlayer.destroy()
      } catch (e) {
        console.warn('[YouTubeIframeBackend] Error destroying old player:', e)
      }
      sharedPlayer = null
      sharedPlayerReady = false
    }

    sharedPlayerInitPromise = new Promise((resolve, reject) => {
      const container = document.getElementById(PLAYER_ELEMENT_ID) || this.createPlayerContainer()
      console.log('[YouTubeIframeBackend] Container found:', !!container, container?.id)

      try {
        console.log('[YouTubeIframeBackend] Creating YT.Player...')
        sharedPlayer = new window.YT.Player(container, {
          height: '200',
          width: '200',
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
            iv_load_policy: 3,
            modestbranding: 1,
            showinfo: 0,
            enablejsapi: 1,
          },
          events: {
            onReady: this.onPlayerReady.bind(this),
            onStateChange: this.onStateChange.bind(this),
            onError: this.onPlayerError.bind(this),
          },
        })
        console.log('[YouTubeIframeBackend] YT.Player created')
      } catch (err) {
        console.error('[YouTubeIframeBackend] Error creating YT.Player:', err)
        sharedPlayerInitPromise = null
        reject(err)
      }

      const checkReady = setInterval(() => {
        if (sharedPlayerReady) {
          clearInterval(checkReady)
          console.log('[YouTubeIframeBackend] Player ready!')
          resolve()
        }
      }, 100)

      setTimeout(() => {
        clearInterval(checkReady)
        if (!sharedPlayerReady) {
          console.error('[YouTubeIframeBackend] Player initialization timeout')
          sharedPlayerInitPromise = null
          reject(new Error('Player initialization timeout'))
        }
      }, 15000)
    })

    try {
      await sharedPlayerInitPromise
    } catch (error) {
      sharedPlayerInitPromise = null
      throw error
    }
  }

  private createPlayerContainer(): HTMLDivElement {
    const container = document.createElement('div')
    container.id = PLAYER_ELEMENT_ID
    container.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:200px;height:200px;opacity:0;pointer-events:none;z-index:-9999;'
    container.setAttribute('aria-hidden', 'true')
    document.body.appendChild(container)
    return container
  }

  private onPlayerReady(event: YTEvent): void {
    console.log('[YouTubeIframeBackend] onPlayerReady fired')
    sharedPlayer = event.target
    sharedPlayerReady = true
    this.emit('ready')
    this.startTimeUpdates()
  }

  private onStateChange(event: YTStateChangeEvent): void {
    console.log('[YouTubeIframeBackend] onStateChange:', event.data, STATE_MAP[event.data] || 'unknown')
    const newState = STATE_MAP[event.data] || 'idle'
    const prevState = sharedLastState
    sharedLastState = newState

    switch (event.data) {
      case window.YT.PlayerState.PLAYING:
        this.emit('play')
        this.emit('buffering', false)
        break
      case window.YT.PlayerState.PAUSED:
        this.emit('pause')
        this.emit('buffering', false)
        break
      case window.YT.PlayerState.BUFFERING:
        this.emit('buffering', true)
        break
      case window.YT.PlayerState.ENDED:
        this.emit('ended')
        this.emit('buffering', false)
        this.stopTimeUpdates()
        break
      case window.YT.PlayerState.CUED:
        console.log('[YouTubeIframeBackend] Video cued and ready to play')
        break
    }

    if (newState !== prevState && sharedPlayerReady) {
      this.emit('timeupdate', this.getCurrentTime())
    }
  }

  private onPlayerError(event: YTErrorEvent): void {
    console.error('[YouTubeIframeBackend] onPlayerError:', event.data)
    const errorMessages: Record<number, string> = {
      2: 'Invalid parameter',
      5: 'HTML5 player error',
      100: 'Video not found',
      101: 'Video not embeddable',
      150: 'Video not embeddable (same as 101)',
    }
    const message = errorMessages[event.data] || `YouTube player error: ${event.data}`
    this.emit('error', new Error(message))
    this.emit('buffering', false)
    this.stopTimeUpdates()
  }

  private startTimeUpdates(): void {
    this.stopTimeUpdates()
    sharedTimeUpdateInterval = setInterval(() => {
      if (sharedPlayer && sharedPlayerReady) {
        this.emit('timeupdate', this.getCurrentTime())
        this.emit('durationchange', this.getDuration())
      }
    }, 500)
  }

  private stopTimeUpdates(): void {
    if (sharedTimeUpdateInterval) {
      clearInterval(sharedTimeUpdateInterval)
      sharedTimeUpdateInterval = null
    }
  }

  async load(track: Track): Promise<void> {
    console.log('[YouTubeIframeBackend] load() called for:', track.videoId, track.title)
    await this.initialize()

    if (!sharedPlayer) throw new Error('Player not initialized')

    sharedCurrentTrack = track
    console.log('[YouTubeIframeBackend] Calling loadVideoById:', track.videoId)
    sharedPlayer.loadVideoById(track.videoId)
    this.emit('durationchange', track.durationSec)
  }

  async play(): Promise<void> {
    console.log('[YouTubeIframeBackend] play() called')
    if (!sharedPlayer) throw new Error('Player not initialized')
    const state = sharedPlayer.getPlayerState()
    console.log('[YouTubeIframeBackend] Player state before play:', state, STATE_MAP[state] || 'unknown')
    sharedPlayer.playVideo()
  }

  pause(): void {
    if (!sharedPlayer) return
    sharedPlayer.pauseVideo()
  }

  stop(): void {
    if (!sharedPlayer) return
    sharedPlayer.stopVideo()
    this.stopTimeUpdates()
    sharedCurrentTrack = null
  }

  async seek(seconds: number): Promise<void> {
    if (!sharedPlayer) throw new Error('Player not initialized')
    sharedPlayer.seekTo(seconds, true)
    this.emit('timeupdate', seconds)
  }

  setVolume(volume: number): void {
    if (!sharedPlayer) return
    const clamped = Math.max(0, Math.min(100, volume))
    sharedPlayer.setVolume(clamped)
    this.emit('volumechange', clamped, sharedPlayer.isMuted())
  }

  setMuted(muted: boolean): void {
    if (!sharedPlayer) return
    if (muted) sharedPlayer.mute()
    else sharedPlayer.unMute()
    this.emit('volumechange', sharedPlayer.getVolume(), muted)
  }

  getCurrentTime(): number {
    if (!sharedPlayer || typeof sharedPlayer.getCurrentTime !== 'function') return 0
    return sharedPlayer.getCurrentTime()
  }

  getDuration(): number {
    if (!sharedPlayer) return sharedCurrentTrack?.durationSec || 0
    const duration = sharedPlayer.getDuration()
    return duration > 0 ? duration : (sharedCurrentTrack?.durationSec || 0)
  }

  getVolume(): number {
    if (!sharedPlayer) return 80
    return sharedPlayer.getVolume()
  }

  isMuted(): boolean {
    if (!sharedPlayer) return false
    return sharedPlayer.isMuted()
  }

  on<T extends PlayerEventType>(event: T, callback: PlayerEvents[T]): () => void {
    if (!sharedEventListeners.has(event)) {
      sharedEventListeners.set(event, new Set())
    }
    sharedEventListeners.get(event)!.add(callback)
    return () => this.off(event, callback)
  }

  off<T extends PlayerEventType>(event: T, callback: PlayerEvents[T]): void {
    sharedEventListeners.get(event)?.delete(callback)
  }

  once<T extends PlayerEventType>(event: T, callback: PlayerEvents[T]): void {
    const wrapper = function(...args: unknown[]) {
      this.off(event, wrapper)
      callback(...args as Parameters<PlayerEvents[T]>)
    }.bind(this)
    this.on(event, wrapper)
  }

  private emit<T extends PlayerEventType>(event: T, ...args: Parameters<PlayerEvents[T]>): void {
    const callbacks = sharedEventListeners.get(event)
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
    this.stopTimeUpdates()
    if (sharedPlayer) {
      sharedPlayer.destroy()
      sharedPlayer = null
    }
    sharedPlayerReady = false
    sharedCurrentTrack = null
    sharedEventListeners.clear()
    sharedApiLoadPromise = null
    sharedPlayerInitPromise = null
    sharedInitializationStarted = false
    sharedLastState = 'idle'

    const container = document.getElementById(PLAYER_ELEMENT_ID)
    if (container) container.remove()
  }
}