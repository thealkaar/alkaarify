import React from 'react';
import { usePlayer } from '../../context/PlayerContext';
import { useLikes } from '../../context/LikesContext';
import EqualizerAnimation from '../player/EqualizerAnimation';
import AddToPlaylistDropdown from '../playlist/AddToPlaylistDropdown';
import { Play, Pause, Heart, Sparkles } from 'lucide-react';

export default function SongCard({ song, playlistQueue = [] }) {
  const { currentSong, isPlaying, playSong, pauseSong } = usePlayer();
  const { isLiked, toggleLike } = useLikes();

  const vidId = song.videoId || song.video_id;
  const isCurrentSong = currentSong && (currentSong.videoId === vidId || currentSong.video_id === vidId);
  const currentlyPlaying = isCurrentSong && isPlaying;
  const liked = vidId ? isLiked(vidId) : false;

  const handleCardClick = () => {
    if (currentlyPlaying) {
      pauseSong();
    } else {
      playSong(song, playlistQueue.length > 0 ? playlistQueue : [song]);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={`group relative p-3.5 rounded-3xl transition-all duration-300 cursor-pointer select-none flex flex-col justify-between ${
        isCurrentSong
          ? 'bg-pure-white border-2 border-crimson-800 shadow-[0_12px_32px_rgba(153,0,17,0.15)] ring-2 ring-crimson-800/10'
          : 'bg-pure-white hover:bg-white border border-neutral-200/80 hover:border-crimson-800/40 shadow-premium-card hover:shadow-premium-hover hover:-translate-y-1.5'
      }`}
    >
      {/* Album Artwork Container with Gloss Shine Overlay */}
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-noir-950 shadow-md mb-3 shine-overlay">
        <img
          src={song.thumbnailUrl || song.thumbnail_url}
          alt={song.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Top Quality Badge Pill */}
        <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-noir-900/80 backdrop-blur-md border border-white/20 text-[9px] font-mono font-bold text-white tracking-widest uppercase shadow-sm">
          MASTER
        </div>

        {/* Live Audio Equalizer Overlay when Playing */}
        {currentlyPlaying && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
            <div className="p-3 rounded-full bg-white/95 border border-crimson-200 shadow-xl">
              <EqualizerAnimation isPlaying={true} size="md" />
            </div>
          </div>
        )}

        {/* Floating Play/Pause Action Button with Spring Bounce */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleCardClick();
          }}
          className={`absolute right-2.5 bottom-2.5 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-crimson-button z-10 ${
            currentlyPlaying
              ? 'bg-gradient-to-tr from-crimson-950 to-crimson-700 text-white scale-100 opacity-100'
              : 'bg-gradient-to-tr from-crimson-950 to-crimson-700 hover:from-crimson-900 hover:to-crimson-600 text-white opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 hover:scale-110 active:scale-95'
          }`}
          title={currentlyPlaying ? 'Pause' : 'Play'}
        >
          {currentlyPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current ml-0.5" />
          )}
        </button>

        {/* Quick Favorite Heart Button on Top Right */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleLike(song);
          }}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-all z-10 shadow-sm ${
            liked
              ? 'bg-pure-white text-crimson-700 opacity-100 border border-crimson-200'
              : 'bg-black/50 text-white/80 opacity-0 group-hover:opacity-100 hover:text-white hover:bg-black/70'
          }`}
          title={liked ? 'Remove from Liked' : 'Save to Liked'}
        >
          <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-crimson-700 text-crimson-700' : ''}`} />
        </button>
      </div>

      {/* Song Metadata */}
      <div className="flex items-start justify-between gap-1.5 min-w-0 px-0.5">
        <div className="min-w-0 flex-1">
          <h4
            className={`text-sm font-bold truncate leading-snug tracking-tight font-sans transition-colors ${
              isCurrentSong ? 'text-crimson-800' : 'text-noir-900 group-hover:text-crimson-800'
            }`}
            title={song.title}
          >
            {song.title}
          </h4>
          <p
            className="text-xs text-neutral-500 truncate mt-0.5 font-sans font-medium"
            title={song.artist}
          >
            {song.artist}
          </p>
        </div>

        {/* Add to Playlist Dropdown Trigger */}
        <div onClick={(e) => e.stopPropagation()} className="opacity-0 group-hover:opacity-100 transition-opacity">
          <AddToPlaylistDropdown song={song} />
        </div>
      </div>
    </div>
  );
}

