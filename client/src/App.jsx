import React, { useState, useEffect, useCallback } from 'react';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { PlayerProvider } from './context/PlayerContext';
import { LikesProvider } from './context/LikesContext';
import { PlaylistProvider } from './context/PlaylistContext';

import Sidebar from './components/layout/Sidebar';
import TopNav from './components/layout/TopNav';
import MobileNav from './components/layout/MobileNav';
import AmbientBackdrop from './components/layout/AmbientBackdrop';

import PlayerBar from './components/player/PlayerBar';
import QueueDrawer from './components/player/QueueDrawer';
import HiddenYouTubePlayer from './components/player/HiddenYouTubePlayer';

import AuthModal from './components/auth/AuthModal';
import PlaylistModal from './components/playlist/PlaylistModal';

import HomeView from './components/views/HomeView';
import SearchView from './components/views/SearchView';
import LikedSongsView from './components/views/LikedSongsView';
import HistoryView from './components/views/HistoryView';
import PlaylistDetailView from './components/views/PlaylistDetailView';

import { searchSongs } from './services/api';

function MainLayout() {
  const [activeView, setActiveView] = useState('home'); // 'home' | 'search' | 'liked' | 'history' | 'playlist'
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Perform search
  const performSearch = useCallback(async (query) => {
    if (!query || !query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      setIsSearching(true);
      setActiveView('search');
      const data = await searchSongs(query.trim(), 24);
      setSearchResults(data.results || []);
    } catch (err) {
      console.error('Search request failed:', err);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleSearchChange = (query) => {
    setSearchQuery(query);
    if (query && query.trim()) {
      setActiveView('search');
    }
  };

  const handleSelectPlaylist = (id) => {
    setSelectedPlaylistId(id);
    setActiveView('playlist');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#040507] text-[#f4f5f8] relative">
      {/* Dynamic Ambient Background Lighting */}
      <AmbientBackdrop />

      {/* Hidden YouTube Playback Engine */}
      <HiddenYouTubePlayer />

      {/* Left Sidebar */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        selectedPlaylistId={selectedPlaylistId}
        setSelectedPlaylistId={setSelectedPlaylistId}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
        {/* Persistent Top Navigation Bar */}
        <TopNav
          activeView={activeView}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onPerformSearch={performSearch}
          isSearching={isSearching}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
        />

        {/* Scrollable View Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          {activeView === 'home' && (
            <HomeView
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
              onPerformSearch={performSearch}
              onSelectPlaylist={handleSelectPlaylist}
              onNavigateToView={setActiveView}
            />
          )}

          {activeView === 'search' && (
            <SearchView
              searchQuery={searchQuery}
              searchResults={searchResults}
              isSearching={isSearching}
              onSearchChange={handleSearchChange}
              onPerformSearch={performSearch}
            />
          )}

          {activeView === 'liked' && (
            <LikedSongsView
              onNavigateToSearch={() => setActiveView('search')}
            />
          )}

          {activeView === 'history' && (
            <HistoryView
              onNavigateToSearch={() => setActiveView('search')}
            />
          )}

          {activeView === 'playlist' && (
            <PlaylistDetailView
              playlistId={selectedPlaylistId}
              onNavigateToSearch={() => setActiveView('search')}
              onDeleted={() => {
                setSelectedPlaylistId(null);
                setActiveView('home');
              }}
            />
          )}
        </main>

        {/* Mobile Bottom Nav */}
        <MobileNav
          activeView={activeView}
          setActiveView={setActiveView}
          setSelectedPlaylistId={setSelectedPlaylistId}
        />

        {/* Persistent Bottom Player Bar */}
        <PlayerBar />

        {/* Sliding Queue Drawer */}
        <QueueDrawer />

        {/* Modals */}
        <AuthModal />
        <PlaylistModal />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <PlayerProvider>
          <LikesProvider>
            <PlaylistProvider>
              <MainLayout />
            </PlaylistProvider>
          </LikesProvider>
        </PlayerProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
