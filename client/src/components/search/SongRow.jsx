import React from 'react';
import { usePlayer } from '../../context/PlayerContext';
import { useLikes } from '../../context/LikesContext';
import EqualizerAnimation from '../player/EqualizerAnimation';
import AddToPlaylistDropdown from '../playlist/AddToPlaylistDropdown';
import { Play, Pause, Heart, Clock } from 'lucide-react';

export default function SongRow({
  song,
  index,
  playlistQueue = [],
  showIndex = true,
  onRemove = null
}) {
  const { currentSong, isPlaying, playSong, pauseSong } = usePlayer();
  const { isLiked, toggleLike } = useLikes();

  const vidId = song.videoId || song.video_id;
  const isCurrentSong = currentSong && (currentSong.videoId === vidId || currentSong.video_id === vidId);
  const currentlyPlaying = isCurrentSong && isPlaying;
  const liked = vidId ? isLiked(vidId) : false;

  const handleRowClick = () => {
    if (currentlyPlaying) {
      pauseSong();
    } else {
      playSong(song, playlistQueue.length > 0 ? playlistQueue : [song]);
    }
  };

  return (
    <div
      onClick={handleRowClick}
      className={`group relative flex items-center gap-3 sm:gap-4 px-3.5 py-2.5 rounded-2xl transition-all duration-200 cursor-pointer select-none ${
        isCurrentSong
          ? 'bg-crimson-50/70 border-l-4 border-l-crimson-800 text-noir-900 shadow-sm'
          : 'hover:bg-neutral-100/70 text-neutral-600 hover:text-noir-900 border-l-4 border-l-transparent'
      }`}
    >
      {/* Index Number / Play Icon / Equalizer */}
      {showIndex && (
        <div className="w-6 flex items-center justify-center text-xs font-mono text-neutral-400 group-hover:text-noir-900 shrink-0">
          {currentlyPlaying ? (
            <EqualizerAnimation isPlaying={true} size="xs" />
          ) : (
            <>
              <span className="group-hover:hidden font-semibold">
                {String(index + 1).padStart(2, '0')}
              </span>
              <Play className="w-3.5 h-3.5 fill-current hidden group-hover:block text-crimson-800 ml-0.5" />
            </>
          )}
        </div>
      )}

      {/* Album Artwork Thumbnail */}
      <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden bg-noir-900 shrink-0 shadow-sm border border-black/10">
        <img
          src={song.thumbnailUrl || song.thumbnail_url}
          alt={song.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {currentlyPlaying && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <Pause className="w-4 h-4 fill-white text-white" />
          </div>
        )}
      </div>

      {/* Song Title & Artist Info */}
      <div className="min-w-0 flex-1">
        <p
          className={`text-sm font-bold truncate leading-tight font-sans transition-colors ${
            isCurrentSong ? 'text-crimson-800 font-extrabold' : 'text-noir-900 group-hover:text-crimson-800'
          }`}
        >
          {song.title}
        </p>
        <p className="text-xs text-neutral-500 truncate mt-0.5 font-sans font-medium">
          {song.artist}
        </p>
      </div>

      {/* Right Controls: Duration, Like, Playlist */}
      <div className="flex items-center gap-3 shrink-0" onClick={(e) => e.stopPropagation()}>
        {/* Like Button */}
        <button
          onClick={() => toggleLike(song)}
          className={`p-1.5 rounded-lg transition-all active:scale-90 ${
            liked
              ? 'text-crimson-700 opacity-100'
              : 'text-neutral-400 opacity-0 group-hover:opacity-100 hover:text-crimson-800 hover:bg-neutral-100'
          }`}
          title={liked ? 'Remove from Liked' : 'Save to Liked'}
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-crimson-700 text-crimson-700' : ''}`} />
        </button>

        {/* Monospace Duration */}
        <span className="text-xs font-mono font-medium text-neutral-400 w-12 text-right hidden sm:block">
          {song.duration || '3:30'}
        </span>

        {/* Playlist Action Menu */}
        <AddToPlaylistDropdown song={song} />

        {/* Optional Remove Callback (e.g. In Playlist Detail) */}
        {onRemove && (
          <button
            onClick={onRemove}
            className="p-1.5 text-neutral-400 hover:text-crimson-800 rounded-lg hover:bg-crimson-50 transition-all opacity-0 group-hover:opacity-100 text-lg leading-none"
            title="Remove"
          >
            &times;
          </button>
        )}
      </div>
    </div>
  );
}

