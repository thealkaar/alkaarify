import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getPlaylists,
  createPlaylist as apiCreatePlaylist,
  updatePlaylist as apiUpdatePlaylist,
  deletePlaylist as apiDeletePlaylist,
  addSongToPlaylist as apiAddSong,
  removeSongFromPlaylist as apiRemoveSong,
  reorderPlaylist as apiReorder
} from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const PlaylistContext = createContext(null);

export const PlaylistProvider = ({ children }) => {
  const { user, openAuth } = useAuth();
  const toast = useToast();

  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState(null); // null for create, object for edit

  const fetchUserPlaylists = useCallback(async () => {
    if (!user) {
      setPlaylists([]);
      return;
    }
    try {
      setLoading(true);
      const data = await getPlaylists();
      setPlaylists(data || []);
    } catch (err) {
      console.error('Error fetching playlists:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchUserPlaylists();
  }, [fetchUserPlaylists]);

  const openCreateModal = () => {
    if (!user) {
      openAuth('login');
      toast.info('Please log in to create playlists.');
      return;
    }
    setEditingPlaylist(null);
    setModalOpen(true);
  };

  const openEditModal = (playlist) => {
    setEditingPlaylist(playlist);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingPlaylist(null);
  };

  const handleSavePlaylist = async (name, description) => {
    try {
      if (editingPlaylist) {
        await apiUpdatePlaylist(editingPlaylist.id, name, description);
        toast.success(`Updated playlist "${name}"`);
      } else {
        const newPl = await apiCreatePlaylist(name, description);
        toast.success(`Created playlist "${name}"`);
      }
      closeModal();
      fetchUserPlaylists();
      return true;
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save playlist');
      return false;
    }
  };

  const handleDeletePlaylist = async (playlistId) => {
    try {
      await apiDeletePlaylist(playlistId);
      toast.info('Playlist deleted');
      fetchUserPlaylists();
      return true;
    } catch (err) {
      toast.error('Failed to delete playlist');
      return false;
    }
  };

  const handleAddSong = async (playlistId, song) => {
    if (!user) {
      openAuth('login');
      toast.info('Please log in to add songs to playlists.');
      return;
    }

    try {
      await apiAddSong(playlistId, song);
      const pl = playlists.find((p) => p.id === playlistId);
      toast.success(`Added "${song.title}" to ${pl ? pl.name : 'playlist'}`);
      fetchUserPlaylists();
      return true;
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add song to playlist');
      return false;
    }
  };

  const handleRemoveSong = async (playlistId, songId) => {
    try {
      await apiRemoveSong(playlistId, songId);
      toast.info('Song removed from playlist');
      fetchUserPlaylists();
      return true;
    } catch (err) {
      toast.error('Failed to remove song');
      return false;
    }
  };

  const handleReorderSongs = async (playlistId, songIds) => {
    try {
      await apiReorder(playlistId, songIds);
      return true;
    } catch (err) {
      console.error('Reorder error:', err);
      toast.error('Failed to update playlist order');
      return false;
    }
  };

  return (
    <PlaylistContext.Provider
      value={{
        playlists,
        loading,
        modalOpen,
        editingPlaylist,
        openCreateModal,
        openEditModal,
        closeModal,
        handleSavePlaylist,
        handleDeletePlaylist,
        handleAddSong,
        handleRemoveSong,
        handleReorderSongs,
        refreshPlaylists: fetchUserPlaylists
      }}
    >
      {children}
    </PlaylistContext.Provider>
  );
};

export const usePlaylists = () => {
  const context = useContext(PlaylistContext);
  if (!context) {
    throw new Error('usePlaylists must be used within a PlaylistProvider');
  }
  return context;
};
