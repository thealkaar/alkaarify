import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getLikedIds, getLikes, likeSong as apiLikeSong, unlikeSong as apiUnlikeSong } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const LikesContext = createContext(null);

export const LikesProvider = ({ children }) => {
  const { user, openAuth } = useAuth();
  const toast = useToast();

  const [likedVideoIds, setLikedVideoIds] = useState(new Set());
  const [likedSongs, setLikedSongs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchLikes = useCallback(async () => {
    if (!user) {
      setLikedVideoIds(new Set());
      setLikedSongs([]);
      return;
    }

    try {
      setLoading(true);
      const [ids, songs] = await Promise.all([getLikedIds(), getLikes()]);
      setLikedVideoIds(new Set(ids || []));
      setLikedSongs(songs || []);
    } catch (err) {
      console.error('Error fetching likes:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchLikes();
  }, [fetchLikes]);

  const isLiked = useCallback((videoId) => {
    return likedVideoIds.has(videoId);
  }, [likedVideoIds]);

  const toggleLike = useCallback(async (song) => {
    if (!user) {
      openAuth('login');
      toast.info('Please log in to like songs.');
      return;
    }

    const vid = song.videoId || song.video_id;
    if (!vid) return;

    const currentlyLiked = likedVideoIds.has(vid);

    // Optimistic UI update
    setLikedVideoIds((prev) => {
      const next = new Set(prev);
      if (currentlyLiked) next.delete(vid);
      else next.add(vid);
      return next;
    });

    if (currentlyLiked) {
      setLikedSongs((prev) => prev.filter((s) => (s.video_id || s.videoId) !== vid));
    } else {
      setLikedSongs((prev) => [
        {
          video_id: vid,
          title: song.title,
          artist: song.artist,
          thumbnail_url: song.thumbnailUrl || song.thumbnail_url,
          duration: song.duration,
          duration_sec: song.durationSec || song.duration_sec,
          liked_at: new Date().toISOString()
        },
        ...prev
      ]);
    }

    try {
      if (currentlyLiked) {
        await apiUnlikeSong(vid);
        toast.info(`Removed "${song.title}" from Liked Songs`);
      } else {
        await apiLikeSong(song);
        toast.success(`Added "${song.title}" to Liked Songs`);
      }
    } catch (err) {
      console.error('Like toggle failed:', err);
      // Revert on error
      fetchLikes();
      toast.error('Failed to update favorite status');
    }
  }, [user, likedVideoIds, openAuth, toast, fetchLikes]);

  return (
    <LikesContext.Provider
      value={{
        likedVideoIds,
        likedSongs,
        loading,
        isLiked,
        toggleLike,
        refreshLikes: fetchLikes
      }}
    >
      {children}
    </LikesContext.Provider>
  );
};

export const useLikes = () => {
  const context = useContext(LikesContext);
  if (!context) {
    throw new Error('useLikes must be used within a LikesProvider');
  }
  return context;
};
