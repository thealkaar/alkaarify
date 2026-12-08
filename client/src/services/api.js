import axios from 'axios';

// Create API client configured with credentials for sessions
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Search API
export const searchSongs = async (query, limit = 20) => {
  const res = await api.get('/search', { params: { q: query, limit } });
  return res.data;
};

// Playlists API
export const getPlaylists = async () => {
  const res = await api.get('/playlists');
  return res.data.playlists;
};

export const createPlaylist = async (name, description = '') => {
  const res = await api.post('/playlists', { name, description });
  return res.data.playlist;
};

export const getPlaylist = async (id) => {
  const res = await api.get(`/playlists/${id}`);
  return res.data;
};

export const updatePlaylist = async (id, name, description = '') => {
  const res = await api.put(`/playlists/${id}`, { name, description });
  return res.data;
};

export const deletePlaylist = async (id) => {
  const res = await api.delete(`/playlists/${id}`);
  return res.data;
};

export const addSongToPlaylist = async (playlistId, song) => {
  const res = await api.post(`/playlists/${playlistId}/songs`, {
    video_id: song.videoId || song.video_id,
    title: song.title,
    artist: song.artist,
    thumbnail_url: song.thumbnailUrl || song.thumbnail_url,
    duration: song.duration,
    duration_sec: song.durationSec || song.duration_sec
  });
  return res.data.song;
};

export const removeSongFromPlaylist = async (playlistId, songId) => {
  const res = await api.delete(`/playlists/${playlistId}/songs/${songId}`);
  return res.data;
};

export const reorderPlaylist = async (playlistId, songIds) => {
  const res = await api.put(`/playlists/${playlistId}/reorder`, { song_ids: songIds });
  return res.data;
};

// Likes API
export const getLikes = async () => {
  const res = await api.get('/likes');
  return res.data.likes;
};

export const getLikedIds = async () => {
  const res = await api.get('/likes/ids');
  return res.data.likedVideoIds;
};

export const likeSong = async (song) => {
  const res = await api.post('/likes', {
    video_id: song.videoId || song.video_id,
    title: song.title,
    artist: song.artist,
    thumbnail_url: song.thumbnailUrl || song.thumbnail_url,
    duration: song.duration,
    duration_sec: song.durationSec || song.duration_sec
  });
  return res.data;
};

export const unlikeSong = async (videoId) => {
  const res = await api.delete(`/likes/${videoId}`);
  return res.data;
};

// History API
export const getHistory = async (limit = 30) => {
  const res = await api.get('/history', { params: { limit } });
  return res.data.history;
};

export const logHistory = async (song) => {
  try {
    await api.post('/history', {
      video_id: song.videoId || song.video_id,
      title: song.title,
      artist: song.artist,
      thumbnail_url: song.thumbnailUrl || song.thumbnail_url,
      duration: song.duration,
      duration_sec: song.durationSec || song.duration_sec
    });
  } catch {
    // Non-critical logging
  }
};

export const clearHistory = async () => {
  const res = await api.delete('/history');
  return res.data;
};

// Auth API
export const getMe = async () => {
  const res = await api.get('/auth/me');
  return res.data.user;
};

export const registerUser = async (username, password, security_question, security_answer) => {
  const res = await api.post('/auth/register', {
    username,
    password,
    security_question,
    security_answer
  });
  return res.data;
};

export const loginUser = async (username, password) => {
  const res = await api.post('/auth/login', { username, password });
  return res.data;
};

export const logoutUser = async () => {
  const res = await api.post('/auth/logout');
  return res.data;
};

export const getSecurityQuestion = async (username) => {
  const res = await api.get('/auth/forgot-password/question', { params: { username } });
  return res.data;
};

export const resetPassword = async (username, security_answer, new_password) => {
  const res = await api.post('/auth/forgot-password/reset', {
    username,
    security_answer,
    new_password
  });
  return res.data;
};

export default api;
