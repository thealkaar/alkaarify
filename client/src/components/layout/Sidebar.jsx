import React from 'react';
import { usePlaylists } from '../../context/PlaylistContext';
import { useLikes } from '../../context/LikesContext';
import AlkaarifyLogo from './AlkaarifyLogo';
import {
  Home,
  Search,
  Heart,
  History,
  Plus,
  ListMusic,
  Disc3,
  PanelLeftClose
} from 'lucide-react';

export default function Sidebar({
  activeView,
  setActiveView,
  selectedPlaylistId,
  setSelectedPlaylistId,
  isSidebarOpen = true,
  setIsSidebarOpen
}) {
  const { playlists, openCreateModal } = usePlaylists();
  const { likedSongs } = useLikes();

  const handleNavClick = (view) => {
    setActiveView(view);
    setSelectedPlaylistId(null);
  };

  const handlePlaylistClick = (plId) => {
    setSelectedPlaylistId(plId);
    setActiveView('playlist');
  };

  const mainNav = [
    { id: 'home', label: 'Listen Now', icon: Home },
    { id: 'search', label: 'Search & Browse', icon: Search }
  ];

  if (!isSidebarOpen) {
    return null;
  }

  return (
    <aside className="w-64 bg-pure-white border-r border-pure-border flex flex-col h-full shrink-0 select-none hidden md:flex z-20 transition-all duration-300 animate-fade-in shadow-sm">
      {/* Brand Header with Close / Collapse Button */}
      <div className="p-5 pb-5 border-b border-pure-border flex items-center justify-between">
        <div onClick={() => handleNavClick('home')} className="cursor-pointer">
          <AlkaarifyLogo size="md" />
        </div>

        {/* Sidebar Hide / Collapse Button */}
        {setIsSidebarOpen && (
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 text-neutral-400 hover:text-noir-900 rounded-lg hover:bg-neutral-100 transition-colors"
            title="Collapse Sidebar"
          >
            <PanelLeftClose className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Section 1: Main Discover */}
        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[10px] font-mono font-bold tracking-widest text-neutral-400 uppercase">
            Menu
          </div>
          {mainNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 group ${
                  isActive
                    ? 'bg-crimson-800 text-white shadow-crimson-button'
                    : 'text-neutral-600 hover:text-noir-900 hover:bg-neutral-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'text-white' : 'text-neutral-400 group-hover:text-noir-900'}`} />
                  <span className="tracking-tight">{item.label}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Section 2: Library */}
        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[10px] font-mono font-bold tracking-widest text-neutral-400 uppercase">
            Library
          </div>

          {/* Liked Songs Tile */}
          <button
            onClick={() => handleNavClick('liked')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 group ${
              activeView === 'liked'
                ? 'bg-crimson-800 text-white shadow-crimson-button'
                : 'text-neutral-600 hover:text-noir-900 hover:bg-neutral-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${activeView === 'liked' ? 'bg-white text-crimson-800' : 'bg-crimson-50 text-crimson-800'}`}>
                <Heart className="w-3 h-3 fill-current" />
              </div>
              <span className="tracking-tight">Liked Songs</span>
            </div>

            {likedSongs.length > 0 && (
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold border ${activeView === 'liked' ? 'bg-white/20 text-white border-white/30' : 'bg-neutral-100 text-neutral-600 border-neutral-200'}`}>
                {likedSongs.length}
              </span>
            )}
          </button>

          {/* Stream Log / History */}
          <button
            onClick={() => handleNavClick('history')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 group ${
              activeView === 'history'
                ? 'bg-crimson-800 text-white shadow-crimson-button'
                : 'text-neutral-600 hover:text-noir-900 hover:bg-neutral-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <History className={`w-4 h-4 shrink-0 ${activeView === 'history' ? 'text-white' : 'text-neutral-400 group-hover:text-noir-900'}`} />
              <span className="tracking-tight">Stream Log</span>
            </div>
          </button>
        </div>

        {/* Section 3: Playlists */}
        <div className="space-y-1">
          <div className="px-3 pb-1.5 flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-400">
              Playlists
            </span>
            <button
              onClick={openCreateModal}
              className="p-1 text-crimson-800 hover:bg-crimson-50 rounded-lg transition-all border border-crimson-200"
              title="Create New Playlist"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-0.5">
            {playlists.length === 0 ? (
              <div className="p-3 text-center text-xs text-neutral-400 border border-dashed border-neutral-200 rounded-2xl bg-pure-canvas">
                <Disc3 className="w-5 h-5 text-neutral-400 mx-auto mb-1.5 animate-spin-slow" />
                <p className="font-semibold text-neutral-600">No playlists yet</p>
                <button
                  onClick={openCreateModal}
                  className="mt-1.5 px-2.5 py-1 rounded-xl bg-crimson-50 border border-crimson-200 text-crimson-800 font-bold hover:bg-crimson-100 transition-all text-[10px]"
                >
                  + New Playlist
                </button>
              </div>
            ) : (
              playlists.map((pl) => {
                const isSelected = activeView === 'playlist' && selectedPlaylistId === pl.id;
                return (
                  <button
                    key={pl.id}
                    onClick={() => handlePlaylistClick(pl.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all truncate flex items-center gap-2.5 ${
                      isSelected
                        ? 'bg-crimson-50 text-crimson-800 font-bold border border-crimson-200 shadow-sm'
                        : 'text-neutral-600 hover:text-noir-900 hover:bg-neutral-100'
                    }`}
                  >
                    <div className="w-5 h-5 rounded-md bg-neutral-100 border border-neutral-200 flex items-center justify-center shrink-0">
                      <ListMusic className={`w-3 h-3 ${isSelected ? 'text-crimson-800' : 'text-neutral-400'}`} />
                    </div>
                    <span className="truncate flex-1 font-sans">{pl.name}</span>
                    {pl.song_count > 0 && (
                      <span className="text-[10px] text-neutral-400 font-mono shrink-0">
                        {pl.song_count}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Studio Audio Quality Footer */}
      <div className="p-3.5 border-t border-pure-border text-center bg-pure-canvas">
        <div className="flex items-center justify-center gap-2 text-[10px] font-mono text-neutral-500">
          <span className="w-1.5 h-1.5 rounded-full bg-crimson-600 shadow-[0_0_6px_#990011]" />
          <span>LOSSLESS ENGINE v2.6</span>
        </div>
      </div>
    </aside>
  );
}

