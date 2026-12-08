import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { logHistory } from '../services/api';
import { useToast } from './ToastContext';

const PlayerContext = createContext(null);

export const PlayerProvider = ({ children }) => {
  const toast = useToast();

  const [playerReady, setPlayerReady] = useState(false);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off' | 'all' | 'one'
  const [isShuffle, setIsShuffle] = useState(false);
  const [isQueueDrawerOpen, setIsQueueDrawerOpen] = useState(false);

  const playerRef = useRef(null);
  const timePollIntervalRef = useRef(null);
  const repeatModeRef = useRef(repeatMode);
  const queueRef = useRef(queue);
  const currentIndexRef = useRef(currentIndex);
  const isShuffleRef = useRef(isShuffle);

  repeatModeRef.current = repeatMode;
  queueRef.current = queue;
  currentIndexRef.current = currentIndex;
  isShuffleRef.current = isShuffle;

  const currentSong = queue[currentIndex] || null;

  // Initialize YouTube IFrame API
  useEffect(() => {
    // If API is already loaded
    if (window.YT && window.YT.Player) {
      initPlayer();
      return;
    }

    // Load YouTube IFrame API script tag
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

    window.onYouTubeIframeAPIReady = () => {
      initPlayer();
    };

    return () => {
      if (timePollIntervalRef.current) {
        clearInterval(timePollIntervalRef.current);
      }
    };
  }, []);

  const initPlayer = () => {
    if (playerRef.current) return;

    try {
      playerRef.current = new window.YT.Player('hidden-youtube-iframe', {
        height: '1',
        width: '1',
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin
        },
        events: {
          onReady: onPlayerReady,
          onStateChange: onPlayerStateChange,
          onError: onPlayerError
        }
      });
    } catch (err) {
      console.error('Error creating YouTube player instance:', err);
    }
  };

  const onPlayerReady = (event) => {
    setPlayerReady(true);
    event.target.setVolume(volume);
  };

  // Poll current playback time while playing
  const startTimePolling = () => {
    if (timePollIntervalRef.current) clearInterval(timePollIntervalRef.current);
    timePollIntervalRef.current = setInterval(() => {
      if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
        const time = playerRef.current.getCurrentTime() || 0;
        const dur = playerRef.current.getDuration() || 0;
        setCurrentTime(time);
        if (dur > 0) setDuration(dur);
      }
    }, 400);
  };

  const stopTimePolling = () => {
    if (timePollIntervalRef.current) {
      clearInterval(timePollIntervalRef.current);
      timePollIntervalRef.current = null;
    }
  };

  const onPlayerStateChange = (event) => {
    const YT = window.YT;
    if (!YT) return;

    switch (event.data) {
      case YT.PlayerState.PLAYING:
        setIsPlaying(true);
        setIsBuffering(false);
        startTimePolling();
        break;

      case YT.PlayerState.PAUSED:
        setIsPlaying(false);
        setIsBuffering(false);
        stopTimePolling();
        break;

      case YT.PlayerState.BUFFERING:
        setIsBuffering(true);
        break;

      case YT.PlayerState.ENDED:
        setIsPlaying(false);
        setIsBuffering(false);
        stopTimePolling();
        handleTrackEnded();
        break;

      default:
        break;
    }
  };

  const onPlayerError = (event) => {
    toast.error('Track currently unavailable. Skipping...');
    playNext();
  };

  // Handle automatic song advancement when track ends
  const handleTrackEnded = () => {
    const mode = repeatModeRef.current;
    if (mode === 'one') {
      if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
        playerRef.current.seekTo(0);
        playerRef.current.playVideo();
      }
    } else {
      playNext();
    }
  };

  // Play a specific song and optionally replace the queue
  const playSong = useCallback((song, newQueue = null) => {
    if (!song) return;
    const targetVideoId = song.videoId || song.video_id;
    if (!targetVideoId) return;

    let updatedQueue = newQueue ? [...newQueue] : [...queueRef.current];
    let songIndex = -1;

    if (newQueue) {
      songIndex = updatedQueue.findIndex((s) => (s.videoId || s.video_id) === targetVideoId);
      if (songIndex === -1) {
        updatedQueue.unshift(song);
        songIndex = 0;
      }
    } else {
      // If song is already in queue, play from its index
      songIndex = updatedQueue.findIndex((s) => (s.videoId || s.video_id) === targetVideoId);
      if (songIndex === -1) {
        // Insert right after current track or at start
        const insertAt = currentIndexRef.current >= 0 ? currentIndexRef.current + 1 : 0;
        updatedQueue.splice(insertAt, 0, song);
        songIndex = insertAt;
      }
    }

    setQueue(updatedQueue);
    setCurrentIndex(songIndex);
    setCurrentTime(0);
    setIsPlaying(true);

    if (playerRef.current && typeof playerRef.current.loadVideoById === 'function') {
      playerRef.current.loadVideoById(targetVideoId);
    }

    // Log to history asynchronously
    logHistory(song);
  }, []);

  // Add a song to queue without interrupting current song
  const addToQueue = useCallback((song) => {
    if (!song) return;
    const targetVideoId = song.videoId || song.video_id;
    const exists = queueRef.current.some((s) => (s.videoId || s.video_id) === targetVideoId);

    if (exists) {
      toast.info(`"${song.title}" is already in your queue.`);
      return;
    }

    setQueue((prev) => {
      const next = [...prev, song];
      // If nothing was playing, play this song
      if (prev.length === 0) {
        setTimeout(() => playSong(song, [song]), 50);
      }
      return next;
    });

    toast.success(`Added "${song.title}" to queue.`);
  }, [playSong, toast]);

  // Play next track
  const playNext = useCallback(() => {
    const q = queueRef.current;
    const idx = currentIndexRef.current;
    if (q.length === 0) return;

    let nextIdx = -1;
    if (isShuffleRef.current && q.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * q.length);
      } while (nextIdx === idx && q.length > 1);
    } else {
      nextIdx = idx + 1;
      if (nextIdx >= q.length) {
        if (repeatModeRef.current === 'all') {
          nextIdx = 0;
        } else {
          setIsPlaying(false);
          return;
        }
      }
    }

    const nextSong = q[nextIdx];
    if (nextSong) {
      setCurrentIndex(nextIdx);
      setCurrentTime(0);
      setIsPlaying(true);
      const vid = nextSong.videoId || nextSong.video_id;
      if (playerRef.current && typeof playerRef.current.loadVideoById === 'function') {
        playerRef.current.loadVideoById(vid);
      }
      logHistory(nextSong);
    }
  }, []);

  // Play previous track
  const playPrevious = useCallback(() => {
    // If playing for more than 3 seconds, restart the song
    if (currentTime > 3) {
      if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
        playerRef.current.seekTo(0);
        setCurrentTime(0);
      }
      return;
    }

    const q = queueRef.current;
    const idx = currentIndexRef.current;
    if (q.length === 0) return;

    let prevIdx = idx - 1;
    if (prevIdx < 0) {
      prevIdx = repeatModeRef.current === 'all' ? q.length - 1 : 0;
    }

    const prevSong = q[prevIdx];
    if (prevSong) {
      setCurrentIndex(prevIdx);
      setCurrentTime(0);
      setIsPlaying(true);
      const vid = prevSong.videoId || prevSong.video_id;
      if (playerRef.current && typeof playerRef.current.loadVideoById === 'function') {
        playerRef.current.loadVideoById(vid);
      }
      logHistory(prevSong);
    }
  }, [currentTime]);

  // Toggle Play / Pause
  const togglePlay = useCallback(() => {
    if (!playerRef.current) return;

    if (isPlaying) {
      if (typeof playerRef.current.pauseVideo === 'function') {
        playerRef.current.pauseVideo();
      }
      setIsPlaying(false);
    } else {
      if (currentIndex === -1 && queue.length > 0) {
        playSong(queue[0]);
      } else if (typeof playerRef.current.playVideo === 'function') {
        playerRef.current.playVideo();
        setIsPlaying(true);
      }
    }
  }, [isPlaying, currentIndex, queue, playSong]);

  // Seek to seconds
  const seekTo = useCallback((seconds) => {
    setCurrentTime(seconds);
    if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
      playerRef.current.seekTo(seconds, true);
    }
  }, []);

  // Set Volume (0 to 100)
  const setVolume = useCallback((val) => {
    const clamped = Math.max(0, Math.min(100, val));
    setVolumeState(clamped);
    if (clamped > 0) setIsMuted(false);
    if (playerRef.current && typeof playerRef.current.setVolume === 'function') {
      playerRef.current.setVolume(clamped);
    }
  }, []);

  // Toggle Mute
  const toggleMute = useCallback(() => {
    if (isMuted) {
      setIsMuted(false);
      if (playerRef.current && typeof playerRef.current.unMute === 'function') {
        playerRef.current.unMute();
      }
      if (playerRef.current && typeof playerRef.current.setVolume === 'function') {
        playerRef.current.setVolume(volume || 80);
      }
    } else {
      setIsMuted(true);
      if (playerRef.current && typeof playerRef.current.mute === 'function') {
        playerRef.current.mute();
      }
    }
  }, [isMuted, volume]);

  // Toggle Shuffle
  const toggleShuffle = useCallback(() => {
    setIsShuffle((prev) => !prev);
  }, []);

  // Toggle Repeat Mode (off -> all -> one -> off)
  const toggleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

  // Remove song from queue
  const removeFromQueue = useCallback((indexToRemove) => {
    setQueue((prev) => {
      const next = prev.filter((_, idx) => idx !== indexToRemove);
      if (indexToRemove === currentIndexRef.current) {
        if (next.length === 0) {
          setCurrentIndex(-1);
          setIsPlaying(false);
          if (playerRef.current && typeof playerRef.current.stopVideo === 'function') {
            playerRef.current.stopVideo();
          }
        } else {
          const nextIdx = indexToRemove >= next.length ? 0 : indexToRemove;
          setCurrentIndex(nextIdx);
          const nextSong = next[nextIdx];
          if (nextSong && playerRef.current) {
            playerRef.current.loadVideoById(nextSong.videoId || nextSong.video_id);
          }
        }
      } else if (indexToRemove < currentIndexRef.current) {
        setCurrentIndex((prevIdx) => prevIdx - 1);
      }
      return next;
    });
  }, []);

  // Reorder queue
  const reorderQueue = useCallback((newQueue) => {
    setQueue(newQueue);
    // Find where the current playing song moved to
    if (currentSong) {
      const curVid = currentSong.videoId || currentSong.video_id;
      const newIdx = newQueue.findIndex((s) => (s.videoId || s.video_id) === curVid);
      if (newIdx !== -1) setCurrentIndex(newIdx);
    }
  }, [currentSong]);

  const clearQueue = useCallback(() => {
    setQueue([]);
    setCurrentIndex(-1);
    setIsPlaying(false);
    if (playerRef.current && typeof playerRef.current.stopVideo === 'function') {
      playerRef.current.stopVideo();
    }
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        playerReady,
        queue,
        currentIndex,
        currentSong,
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
        togglePlay,
        seekTo,
        setVolume,
        toggleMute,
        toggleShuffle,
        toggleRepeat,
        removeFromQueue,
        reorderQueue,
        clearQueue
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};
