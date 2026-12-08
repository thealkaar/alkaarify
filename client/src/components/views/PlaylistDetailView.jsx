import React, { useState, useEffect, useCallback } from 'react';
import { getPlaylist } from '../../services/api';
import { usePlaylists } from '../../context/PlaylistContext';
import { usePlayer } from '../../context/PlayerContext';
import { useToast } from '../../context/ToastContext';
import SongRow from '../search/SongRow';
import {
  Play,
  Edit2,
  Trash2,
  Library,
  Loader2,
  Plus,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Disc3
} from 'lucide-react';
import { formatTime } from '../../utils/formatters';

export default function PlaylistDetailView({
  playlistId,
  onNavigateToSearch,
  onDeleted
}) {
  const { openEditModal, handleDeletePlaylist, handleRemoveSong, handleReorderSongs } = usePlaylists();
  const { playSong } = usePlayer();
  const toast = useToast();

  const [playlist, setPlaylist] = useState(null);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPlaylistData = useCallback(async () => {
    if (!playlistId) return;
    try {
      setLoading(true);
      const data = await getPlaylist(playlistId);
      setPlaylist(data.playlist);
      setSongs(data.songs || []);
    } catch (err) {
      console.error('Failed to load playlist:', err);
      toast.error('Failed to load playlist');
    } finally {
      setLoading(false);
    }
  }, [playlistId, toast]);

  useEffect(() => {
    fetchPlaylistData();
  }, [fetchPlaylistData]);

  const handlePlayAll = () => {
    if (songs.length > 0) {
      playSong(songs[0], songs);
    }
  };

  const handleRemove = async (song) => {
    const success = await handleRemoveSong(playlistId, song.id);
    if (success) {
      setSongs((prev) => prev.filter((s) => s.id !== song.id));
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${playlist?.name}"?`)) return;
    const success = await handleDeletePlaylist(playlistId);
    if (success && onDeleted) {
      onDeleted();
    }
  };

  const handleMove = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= songs.length) return;

    const newSongs = [...songs];
    const [moved] = newSongs.splice(index, 1);
    newSongs.splice(targetIndex, 0, moved);

    setSongs(newSongs);

    const songIds = newSongs.map((s) => s.id);
    await handleReorderSongs(playlistId, songIds);
  };

  if (loading) {
    return (
      <div className="py-28 text-center">
        <Loader2 className="w-12 h-12 text-crimson-800 animate-spin mx-auto" />
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="py-24 text-center max-w-md mx-auto space-y-4">
        <h3 className="text-xl font-black text-noir-900 font-display">Playlist not found</h3>
        <button
          onClick={onNavigateToSearch}
          className="text-sm text-crimson-800 hover:underline font-bold"
        >
          Return to Browse
        </button>
      </div>
    );
  }

  const coverImage = songs[0]?.thumbnail_url || null;
  const totalDurationSec = songs.reduce((acc, s) => acc + (s.duration_sec || 210), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8 pb-32 select-none">
      {/* Playlist Hero Header */}
      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 sm:gap-8 p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-crimson-50/80 via-pure-white to-pure-canvas border border-crimson-200 shadow-premium-hover relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-crimson-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-36 h-36 sm:w-48 sm:h-48 rounded-3xl bg-pure-white overflow-hidden shadow-2xl shrink-0 flex items-center justify-center border border-neutral-200 ring-1 ring-crimson-300 relative z-10">
          {coverImage ? (
            <img
              src={coverImage}
              alt={playlist.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <Library className="w-20 h-20 text-crimson-800/40" />
          )}
        </div>

        <div className="flex-1 text-center sm:text-left space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-crimson-100/70 border border-crimson-300 text-crimson-900 text-[10px] font-mono font-bold tracking-widest uppercase shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-crimson-800" />
            <span>MASTER PLAYLIST SUITE</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-black font-display text-noir-950 tracking-tight leading-none">
            {playlist.name}
          </h1>
          {playlist.description && (
            <p className="text-xs sm:text-sm text-neutral-600 max-w-xl font-sans">
              {playlist.description}
            </p>
          )}

          <div className="flex items-center justify-center sm:justify-start gap-4 pt-3 text-xs text-neutral-500 font-mono">
            <span className="text-noir-900 font-bold">{songs.length} Master Track{songs.length !== 1 ? 's' : ''}</span>
            <span>•</span>
            <span>Runtime: {formatTime(totalDurationSec)}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {songs.length > 0 && (
            <button
              onClick={handlePlayAll}
              className="px-8 py-3.5 bg-gradient-to-r from-crimson-950 via-crimson-900 to-crimson-800 text-white font-black rounded-2xl shadow-crimson-button hover:from-crimson-900 hover:to-crimson-700 active:scale-95 transition-all flex items-center gap-2 text-xs font-sans tracking-wide"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
              <span>PLAY ALL ({songs.length})</span>
            </button>
          )}

          <button
            onClick={() => openEditModal(playlist)}
            className="p-3.5 bg-pure-white hover:bg-neutral-100 text-neutral-600 hover:text-noir-900 border border-neutral-300 rounded-2xl transition-all active:scale-95 shadow-sm"
            title="Edit playlist metadata"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            onClick={handleDelete}
            className="p-3.5 bg-pure-white hover:bg-crimson-50 text-neutral-500 hover:text-crimson-800 border border-neutral-300 hover:border-crimson-300 rounded-2xl transition-all active:scale-95 shadow-sm"
            title="Delete playlist"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={onNavigateToSearch}
          className="px-5 py-2.5 rounded-2xl bg-pure-white border border-crimson-300 text-xs font-bold text-crimson-800 hover:bg-crimson-50 transition-all flex items-center gap-2 shadow-sm active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Tracks</span>
        </button>
      </div>

      {/* Track List */}
      {songs.length === 0 ? (
        <div className="py-24 text-center max-w-md mx-auto space-y-4 bg-pure-white rounded-3xl border border-dashed border-neutral-300 p-10 shadow-premium-card">
          <Disc3 className="w-14 h-14 text-neutral-400 mx-auto animate-spin-slow" />
          <h3 className="text-xl font-black text-noir-900 font-display">This playlist is empty</h3>
          <p className="text-xs text-neutral-500 font-sans leading-relaxed">
            Search tracks and add them to curate this session.
          </p>
          <button
            onClick={onNavigateToSearch}
            className="mt-3 px-6 py-2.5 bg-pure-white hover:bg-neutral-100 text-crimson-800 border border-crimson-300 rounded-2xl text-xs font-bold transition-all shadow-sm active:scale-95"
          >
            Search Tracks
          </button>
        </div>
      ) : (
        <div className="bg-pure-white rounded-3xl border border-neutral-200 p-2 divide-y divide-neutral-100 shadow-premium-card">
          {songs.map((song, index) => (
            <div key={`${song.id}-${song.video_id}`} className="group relative flex items-center">
              <div className="flex-1 min-w-0">
                <SongRow
                  song={song}
                  index={index}
                  playlistQueue={songs}
                  onRemove={handleRemove}
                />
              </div>

              {/* Position reorder buttons */}
              <div className="hidden group-hover:flex items-center gap-1 pr-3">
                <button
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                  className="p-1.5 text-neutral-400 hover:text-crimson-800 disabled:opacity-20 hover:bg-neutral-100 rounded-xl transition-colors"
                  title="Move track up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  disabled={index === songs.length - 1}
                  onClick={() => handleMove(index, 1)}
                  className="p-1.5 text-neutral-400 hover:text-crimson-800 disabled:opacity-20 hover:bg-neutral-100 rounded-xl transition-colors"
                  title="Move track down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

