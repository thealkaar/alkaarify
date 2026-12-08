import React from 'react';
import { useAuth } from '../../context/AuthContext';
import AlkaarifyLogo from './AlkaarifyLogo';
import SearchBar from '../search/SearchBar';
import { LosslessBadgeIcon } from '../common/CustomIcons';
import {
  LogOut,
  User,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  PanelLeft,
  PanelLeftClose
} from 'lucide-react';

export default function TopNav({
  activeView,
  searchQuery,
  onSearchChange,
  onPerformSearch,
  isSearching,
  isSidebarOpen,
  setIsSidebarOpen
}) {
  const { user, openAuth, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 h-16 sm:h-18 bg-pure-white/90 backdrop-blur-2xl border-b border-pure-border px-4 sm:px-8 flex items-center justify-between gap-4 select-none">
      {/* Left: Sidebar Toggle Button + Navigation History + Mobile Brand Logo */}
      <div className="flex items-center gap-3">
        {/* Toggle Sidebar Button */}
        {setIsSidebarOpen && (
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className={`hidden md:flex items-center justify-center w-9 h-9 rounded-xl border transition-all ${
              isSidebarOpen
                ? 'bg-pure-white border-neutral-200 text-neutral-500 hover:text-noir-900 hover:bg-neutral-100 shadow-sm'
                : 'bg-crimson-800 text-white border-crimson-800 shadow-[0_0_12px_rgba(153,0,17,0.35)]'
            }`}
            title={isSidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeft className="w-4 h-4" />
            )}
          </button>
        )}

        {/* Mobile Brand Logo */}
        <div className="flex items-center md:hidden">
          <AlkaarifyLogo size="sm" />
        </div>

        {/* Desktop History Navigation */}
        <div className="hidden md:flex items-center gap-1.5">
          <button
            onClick={() => window.history.back()}
            className="w-8 h-8 rounded-full bg-pure-white border border-neutral-200 flex items-center justify-center text-neutral-500 hover:text-noir-900 hover:bg-neutral-100 transition-all shadow-sm"
            title="Go Back"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => window.history.forward()}
            className="w-8 h-8 rounded-full bg-pure-white border border-neutral-200 flex items-center justify-center text-neutral-500 hover:text-noir-900 hover:bg-neutral-100 transition-all shadow-sm"
            title="Go Forward"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center: Search Bar in TopNav (visible on medium+ screens) */}
      <div className="flex-1 max-w-md hidden sm:block">
        <SearchBar
          initialQuery={searchQuery}
          placeholder="Search songs, artists, albums..."
          size="md"
          onCommitSearch={onPerformSearch}
        />
      </div>

      {/* Right: Studio Status, Lossless Audio Badge & Auth Actions */}
      <div className="flex items-center gap-3 ml-auto">
        {/* Studio Lossless Audio Indicator Badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-crimson-50 border border-crimson-200 text-crimson-800 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-crimson-600 shadow-[0_0_8px_#990011] animate-pulse" />
          <LosslessBadgeIcon className="w-3.5 h-3.5 text-crimson-800" />
          <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-crimson-900">
            LOSSLESS ALAC
          </span>
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            {/* User Profile Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-pure-white border border-neutral-200 shadow-sm">
              <div className="w-6 h-6 rounded-lg bg-noir-900 text-white flex items-center justify-center text-xs font-black shadow-sm">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs font-bold text-noir-900 tracking-tight">
                {user.username}
              </span>
            </div>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="p-2 text-neutral-400 hover:text-crimson-800 hover:bg-crimson-50 rounded-xl transition-all"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => openAuth('login')}
              className="px-3.5 py-1.5 text-xs font-bold text-noir-800 hover:text-crimson-800 rounded-xl hover:bg-neutral-100 transition-all"
            >
              Sign In
            </button>
            <button
              onClick={() => openAuth('register')}
              className="px-4 py-2 btn-crimson rounded-xl text-xs font-black tracking-wide active:scale-95 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 fill-white" />
              <span>Join Studio</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

