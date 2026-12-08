import React, { useState, useRef, useEffect } from 'react';
import { usePlaylists } from '../../context/PlaylistContext';
import { useAuth } from '../../context/AuthContext';
import { FolderPlus, Plus, Check, MoreVertical, ListPlus, Sparkles } from 'lucide-react';

export default function AddToPlaylistDropdown({ song, customTrigger = null }) {
  const { playlists, handleAddSong, openCreateModal } = usePlaylists();
  const { user, openAuth } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelectPlaylist = async (playlistId) => {
    setIsOpen(false);
    await handleAddSong(playlistId, song);
  };

  const handleNewPlaylistClick = () => {
    setIsOpen(false);
    openCreateModal();
  };

  const toggleDropdown = (e) => {
    e.stopPropagation();
    if (!user) {
      openAuth('login');
      return;
    }
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative inline-block select-none" ref={dropdownRef}>
      {customTrigger ? (
        <div onClick={toggleDropdown}>{customTrigger}</div>
      ) : (
        <button
          onClick={toggleDropdown}
          className="p-2 text-neutral-400 hover:text-crimson-800 hover:bg-neutral-100 rounded-xl transition-colors"
          title="Add to Playlist"
        >
          <ListPlus className="w-4 h-4" />
        </button>
      )}

      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 bottom-full mb-2 w-60 bg-pure-white border border-neutral-200 rounded-3xl shadow-2xl p-2.5 z-50 animate-scale-up text-left"
        >
          <div className="px-3.5 py-1.5 border-b border-neutral-100 text-[10px] font-mono font-bold text-crimson-800 uppercase tracking-widest flex items-center justify-between">
            <span>Add to Playlist</span>
            <Sparkles className="w-3 h-3 text-crimson-800" />
          </div>

          <div className="max-h-48 overflow-y-auto py-1.5 space-y-0.5">
            {playlists.length === 0 ? (
              <div className="px-3 py-3 text-center text-xs text-neutral-400">
                No playlists created yet.
              </div>
            ) : (
              playlists.map((pl) => (
                <button
                  key={pl.id}
                  onClick={() => handleSelectPlaylist(pl.id)}
                  className="w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-noir-800 hover:text-crimson-900 hover:bg-crimson-50/60 transition-all flex items-center justify-between group"
                >
                  <span className="truncate font-sans">{pl.name}</span>
                  <Plus className="w-3.5 h-3.5 text-neutral-400 group-hover:text-crimson-800 shrink-0" />
                </button>
              ))
            )}
          </div>

          <div className="pt-2 border-t border-neutral-100">
            <button
              onClick={handleNewPlaylistClick}
              className="w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold text-crimson-800 bg-crimson-50 hover:bg-crimson-100/70 border border-crimson-200 transition-all flex items-center gap-2 shadow-sm"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Create New Set</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

