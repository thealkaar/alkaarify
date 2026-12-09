import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react'
import { AudioEngine, YouTubeIframeBackend } from '@alkaarify/audio-engine'
import { useIndexedDB } from '@/shared/hooks/useIndexedDB'
import { type Track } from '@alkaarify/core'
import { api } from '@/shared/utils/api'

interface PlayerContextType {
  queue: Track[]
  currentIndex: number
  currentSong: Track | null
  history: Track[]
  isPlaying: boolean
  isBuffering: boolean
  currentTime: number
  duration: number
  volume: number
  isMuted: boolean
  repeatMode: 'off' | 'all' | 'one'
  isShuffle: boolean
  isQueueDrawerOpen: boolean
  setIsQueueDrawerOpen: (open: boolean) => void
  playSong: (song: Track, queue?: Track[]) => Promise<void>
  addToQueue: (song: Track, playNow?: boolean) => void
  playNext: () => void
  playPrevious: () => void
  playAt: (index: number) => void
  togglePlay: () => void
  seekTo: (seconds: number) => void
  setVolume: (volume: number) => void
  toggleMute: () => void
  toggleShuffle: () => void
  toggleRepeat: () => void
  removeFromQueue: (index: number) => void
  reorderQueue: (newQueue: Track[]) => void
  clearQueue: () => void
}

const PlayerContext = createContext<PlayerContextType | null>(null)

const QUEUE_STORAGE_KEY = 'ak_queue'
const PLAYER_STATE_KEY = 'ak_player_state'

interface PersistedState {
  queue: Track[]
  currentIndex: number
  volume: number
  isMuted: boolean
  repeatMode: 'off' | 'all' | 'one'
  isShuffle: boolean
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [engine] = useState(() => new AudioEngine({ preferredBackend: 'youtube-iframe' }))
  const [initialized, setInitialized] = useState(false)
  const [queue, setQueue] = useState<Track[]>([])
  const [currentIndex, setCurrentIndex] = useState(-1)
  const [currentSong, setCurrentSong] = useState<Track | null>(null)
  const [history, setHistory] = useState<Track[]>([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [isBuffering, setIsBuffering] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(80)
  const [isMuted, setIsMutedState] = useState(false)
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off')
  const [isShuffle, setIsShuffle] = useState(false)
  const [isQueueDrawerOpen, setIsQueueDrawerOpen] = useState(false)

  const [persistedState, setPersistedState] = useIndexedDB<PersistedState>(PLAYER_STATE_KEY, {
    queue: [],
    currentIndex: -1,
    volume: 80,
    isMuted: false,
    repeatMode: 'off',
    isShuffle: false,
  })

  useEffect(() => {
    let mounted = true

    const initEngine = async () => {
      try {
        console.log('[PlayerProvider] Initializing audio engine...')
        await engine.initialize()
        console.log('[PlayerProvider] Audio engine initialized')

        engine.on('play', () => { if (mounted) setIsPlaying(true) })
        engine.on('pause', () => { if (mounted) setIsPlaying(false) })
        engine.on('ended', () => { if (mounted) handleTrackEnded() })
        engine.on('timeupdate', (time) => { if (mounted) setCurrentTime(time) })
        engine.on('durationchange', (dur) => { if (mounted) setDuration(dur) })
        engine.on('volumechange', (vol, muted) => {
          if (mounted) {
            setVolumeState(vol)
            setIsMutedState(muted)
            updatePersistedState({ volume: vol, isMuted: muted })
          }
        })
        engine.on('error', (err) => {
          console.error('[PlayerProvider] Playback error:', err)
          if (mounted) playNext()
        })

        engine.setVolume(persistedState.volume)
        engine.setMuted(persistedState.isMuted)

        if (persistedState.queue.length > 0 && persistedState.currentIndex >= 0) {
          setQueue(persistedState.queue)
          setCurrentIndex(persistedState.currentIndex)
          setCurrentSong(persistedState.queue[persistedState.currentIndex])
        }

        setRepeatMode(persistedState.repeatMode)
        setIsShuffle(persistedState.isShuffle)
        setInitialized(true)
        console.log('[PlayerProvider] Audio engine fully initialized')
      } catch (err) {
        console.error('[PlayerProvider] Failed to initialize audio engine:', err)
      }
    }

    initEngine()

    return () => {
      mounted = false
      engine.destroy()
    }
  }, [])

  const updatePersistedState = useCallback((partial: Partial<PersistedState>) => {
    setPersistedState(prev => ({ ...prev, ...partial }))
  }, [setPersistedState])

  const persistQueue = useCallback(() => {
    updatePersistedState({ queue, currentIndex })
  }, [queue, currentIndex, updatePersistedState])

  const handleTrackEnded = useCallback(() => {
    if (repeatMode === 'one') {
      engine.seek(0)
      engine.play()
    } else {
      playNext()
    }
  }, [repeatMode, engine])

  const playSong = useCallback(async (song: Track, newQueue?: Track[]) => {
    console.log('[PlayerProvider] playSong called for:', song.videoId, song.title, 'initialized:', initialized)
    if (!initialized) {
      console.warn('[PlayerProvider] Engine not initialized yet')
      return
    }

    let updatedQueue = newQueue ? [...newQueue] : [...queue]
    let songIndex = -1

    if (newQueue) {
      songIndex = updatedQueue.findIndex(s => s.videoId === song.videoId)
      if (songIndex === -1) {
        updatedQueue.unshift(song)
        songIndex = 0
      }
    } else {
      songIndex = updatedQueue.findIndex(s => s.videoId === song.videoId)
      if (songIndex === -1) {
        const insertAt = currentIndex >= 0 ? currentIndex + 1 : 0
        updatedQueue.splice(insertAt, 0, song)
        songIndex = insertAt
      }
    }

    setQueue(updatedQueue)
    setCurrentIndex(songIndex)
    setCurrentSong(song)
    setCurrentTime(0)
    setIsPlaying(true)

    try {
      console.log('[PlayerProvider] Calling engine.load...')
      await engine.load(song)
      console.log('[PlayerProvider] engine.load done, calling engine.play...')
      await engine.play()
      console.log('[PlayerProvider] engine.play done')
    } catch (error) {
      console.error('[PlayerProvider] Error playing song:', error)
      setIsPlaying(false)
    }

    setHistory(prev => {
      const filtered = prev.filter(s => s.videoId !== song.videoId)
      return [song, ...filtered].slice(0, 50)
    })

    persistQueue()
    logHistory(song)
  }, [initialized, queue, currentIndex, engine, persistQueue])

  const addToQueue = useCallback((song: Track, playNow = false) => {
    const exists = queue.some(s => s.videoId === song.videoId)
    if (exists) return

    if (queue.length === 0) {
      playSong(song, [song])
    } else if (playNow) {
      const updated = [...queue]
      updated.splice(currentIndex + 1, 0, song)
      setQueue(updated)
      setCurrentIndex(currentIndex + 1)
      playSong(song, updated)
    } else {
      const updated = [...queue, song]
      setQueue(updated)
    }
    persistQueue()
  }, [queue, currentIndex, playSong, persistQueue])

  const playNext = useCallback(() => {
    if (queue.length === 0) return

    let nextIndex = currentIndex + 1
    if (nextIndex >= queue.length) nextIndex = 0

    if (nextIndex !== currentIndex) {
      setCurrentIndex(nextIndex)
      const song = queue[nextIndex]
      setCurrentSong(song)
      engine.load(song).then(() => engine.play())
      logHistory(song)
      persistQueue()
    }
  }, [queue, currentIndex, engine, persistQueue])

  const playPrevious = useCallback(() => {
    if (queue.length === 0) return

    if (currentTime > 3) {
      engine.seek(0)
      return
    }

    let prevIndex = currentIndex - 1
    if (prevIndex < 0) prevIndex = queue.length - 1

    if (prevIndex !== currentIndex) {
      setCurrentIndex(prevIndex)
      const song = queue[prevIndex]
      setCurrentSong(song)
      engine.load(song).then(() => engine.play())
      logHistory(song)
      persistQueue()
    }
  }, [queue, currentIndex, currentTime, engine, persistQueue])

  const playAt = useCallback((index: number) => {
    if (index < 0 || index >= queue.length) return
    setCurrentIndex(index)
    const song = queue[index]
    setCurrentSong(song)
    engine.load(song).then(() => engine.play())
    logHistory(song)
    persistQueue()
  }, [queue, engine, persistQueue])

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      engine.pause()
    } else if (currentSong) {
      engine.play()
    }
  }, [isPlaying, currentSong, engine])

  const seekTo = useCallback((seconds: number) => {
    setCurrentTime(seconds)
    engine.seek(seconds)
  }, [engine])

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(100, vol))
    setVolumeState(clamped)
    engine.setVolume(clamped)
  }, [engine])

  const toggleMute = useCallback(() => {
    const newMuted = !isMuted
    setIsMutedState(newMuted)
    engine.setMuted(newMuted)
  }, [isMuted, engine])

  const toggleShuffle = useCallback(() => {
    const newShuffle = !isShuffle
    setIsShuffle(newShuffle)
    updatePersistedState({ isShuffle: newShuffle })
  }, [isShuffle, updatePersistedState])

  const toggleRepeat = useCallback(() => {
    const modes: Array<'off' | 'all' | 'one'> = ['off', 'all', 'one']
    const currentIdx = modes.indexOf(repeatMode)
    const nextMode = modes[(currentIdx + 1) % modes.length]
    setRepeatMode(nextMode)
    updatePersistedState({ repeatMode: nextMode })
  }, [repeatMode, updatePersistedState])

  const removeFromQueue = useCallback((indexToRemove: number) => {
    setQueue(prev => {
      const next = prev.filter((_, idx) => idx !== indexToRemove)
      if (indexToRemove === currentIndex) {
        if (next.length === 0) {
          setCurrentIndex(-1)
          setCurrentSong(null)
          setIsPlaying(false)
          engine.stop()
        } else {
          const nextIdx = indexToRemove >= next.length ? 0 : indexToRemove
          setCurrentIndex(nextIdx)
          const song = next[nextIdx]
          setCurrentSong(song)
          engine.load(song).then(() => engine.play())
        }
      } else if (indexToRemove < currentIndex) {
        setCurrentIndex(prev => prev - 1)
      }
      return next
    })
    persistQueue()
  }, [currentIndex, engine, persistQueue])

  const reorderQueue = useCallback((newQueue: Track[]) => {
    setQueue(newQueue)
    if (currentSong) {
      const newIdx = newQueue.findIndex(s => s.videoId === currentSong.videoId)
      if (newIdx !== -1) setCurrentIndex(newIdx)
    }
    persistQueue()
  }, [currentSong, persistQueue])

  const clearQueue = useCallback(() => {
    setQueue([])
    setCurrentIndex(-1)
    setCurrentSong(null)
    setIsPlaying(false)
    engine.stop()
    persistQueue()
  }, [engine, persistQueue])

  const logHistory = async (song: Track) => {
    try {
      await api.post('/history', {
        video_id: song.videoId,
        title: song.title,
        artist: song.artist,
        thumbnail_url: song.thumbnailUrl,
        duration: song.duration,
        duration_sec: song.durationSec,
      })
    } catch {
      // Non-critical
    }
  }

  return (
    <PlayerContext.Provider
      value={{
        queue,
        currentIndex,
        currentSong,
        history,
        isPlaying,
        isBuffering,
        currentTime,
        duration,
        volume,
        isMuted,
        repeatMode,
        isShuffle,
        isQueueDrawerOpen,
        setIsQueueDrawerOpen,
        playSong,
        addToQueue,
        playNext,
        playPrevious,
        playAt,
        togglePlay,
        seekTo,
        setVolume,
        toggleMute,
        toggleShuffle,
        toggleRepeat,
        removeFromQueue,
        reorderQueue,
        clearQueue,
      }}
    >
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer() {
  const context = useContext(PlayerContext)
  if (!context) throw new Error('usePlayer must be used within a PlayerProvider')
  return context
}