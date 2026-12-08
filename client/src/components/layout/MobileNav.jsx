import React from 'react';
import { Home, Search, Heart, History, Plus } from 'lucide-react';
import { usePlaylists } from '../../context/PlaylistContext';
import { useLikes } from '../../context/LikesContext';

export default function MobileNav({ activeView, setActiveView, setSelectedPlaylistId }) {
  const { openCreateModal } = usePlaylists();
  const { likedSongs } = useLikes();

  const handleNav = (view) => {
    setActiveView(view);
    setSelectedPlaylistId(null);
  };

  const navItems = [
    { id: 'home', label: 'Listen Now', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'create', label: 'New Set', icon: Plus, isAction: true },
    { id: 'liked', label: 'Liked', icon: Heart, count: likedSongs.length, isHeart: true },
    { id: 'history', label: 'Log', icon: History }
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-pure-white/95 border-t border-pure-border px-3 py-2 flex items-center justify-around backdrop-blur-2xl select-none shadow-lg">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;

        if (item.isAction) {
          return (
            <button
              key={item.id}
              onClick={openCreateModal}
              className="flex flex-col items-center gap-0.5 p-1 rounded-xl text-crimson-800 active:scale-90 transition-transform"
            >
              <div className="w-8 h-8 rounded-xl btn-crimson flex items-center justify-center shadow-md">
                <Plus className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="text-[10px] font-bold tracking-tight text-crimson-800">Set</span>
            </button>
          );
        }

        return (
          <button
            key={item.id}
            onClick={() => handleNav(item.id)}
            className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl text-[10px] font-bold transition-all relative ${
              isActive
                ? 'text-crimson-800 bg-crimson-50 border border-crimson-200'
                : 'text-neutral-500 hover:text-noir-900'
            }`}
          >
            <Icon
              className={`w-4 h-4 transition-transform ${
                isActive
                  ? item.isHeart ? 'text-crimson-700 fill-crimson-700' : 'text-crimson-800 scale-110'
                  : item.isHeart ? 'text-crimson-600/70' : 'text-neutral-400'
              }`}
            />
            <span className="font-sans">{item.label}</span>
            {isActive && (
              <span className="absolute -top-1 w-3 h-0.5 rounded-full bg-crimson-800 shadow-[0_0_6px_#990011]" />
            )}
          </button>
        );
      })}
    </nav>
  );
}

