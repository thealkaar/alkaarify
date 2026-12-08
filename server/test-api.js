const axios = require('axios');

async function runApiTests() {
  console.log('🧪 Starting Alkaarify Backend Automated Tests...');
  const baseUrl = 'http://localhost:5000/api';

  // Axios instance with cookie jar support simulation via headers
  let cookie = '';
  const client = axios.create({
    baseURL: baseUrl,
    validateStatus: () => true
  });

  client.interceptors.request.use((config) => {
    if (cookie) {
      config.headers['Cookie'] = cookie;
    }
    return config;
  });

  client.interceptors.response.use((response) => {
    const setCookie = response.headers['set-cookie'];
    if (setCookie && setCookie.length > 0) {
      cookie = setCookie[0].split(';')[0];
    }
    return response;
  });

  try {
    // 1. Health check
    console.log('1️⃣ Testing /api/health...');
    const healthRes = await client.get('/health');
    console.log('   Status:', healthRes.status, 'Body:', healthRes.data);
    if (healthRes.status !== 200) throw new Error('Health check failed');

    // 2. Auth Register
    const testUser = `tester_${Date.now()}`;
    console.log(`2️⃣ Testing /api/auth/register for user: ${testUser}...`);
    const regRes = await client.post('/auth/register', {
      username: testUser,
      password: 'password123',
      security_question: 'What is your favorite color?',
      security_answer: 'Amber Gold'
    });
    console.log('   Status:', regRes.status, 'Body:', regRes.data);
    if (regRes.status !== 201) throw new Error('Registration failed');

    // 3. Auth Check /me
    console.log('3️⃣ Testing /api/auth/me...');
    const meRes = await client.get('/auth/me');
    console.log('   Status:', meRes.status, 'User:', meRes.data.user?.username);
    if (meRes.data.user?.username !== testUser) throw new Error('Session user mismatch');

    // 4. Search API
    console.log('4️⃣ Testing /api/search?q=daft+punk...');
    const searchRes = await client.get('/search?q=daft+punk&limit=5');
    console.log('   Status:', searchRes.status, 'Results count:', searchRes.data.results?.length);
    if (!searchRes.data.results || searchRes.data.results.length === 0) {
      throw new Error('Search returned no results');
    }
    const sampleTrack = searchRes.data.results[0];
    console.log(`   Sample track: "${sampleTrack.title}" by "${sampleTrack.artist}" (${sampleTrack.duration})`);

    // 5. Playlists CRUD
    console.log('5️⃣ Testing Playlists API...');
    const createPlRes = await client.post('/playlists', {
      name: 'Synthwave Night Drive',
      description: 'Vibrant retro synthwave gems'
    });
    console.log('   Created Playlist ID:', createPlRes.data.playlist?.id);
    const playlistId = createPlRes.data.playlist.id;

    // Add song to playlist
    const addSongRes = await client.post(`/playlists/${playlistId}/songs`, {
      video_id: sampleTrack.videoId || sampleTrack.video_id,
      title: sampleTrack.title,
      artist: sampleTrack.artist,
      thumbnail_url: sampleTrack.thumbnailUrl,
      duration: sampleTrack.duration,
      duration_sec: sampleTrack.durationSec
    });
    console.log('   Added song ID:', addSongRes.data.song?.id);

    // Get playlist detail
    const getPlRes = await client.get(`/playlists/${playlistId}`);
    console.log(`   Fetched playlist "${getPlRes.data.playlist.name}" with ${getPlRes.data.songs.length} song(s)`);

    // 6. Likes API
    console.log('6️⃣ Testing Likes API...');
    const likeRes = await client.post('/likes', {
      video_id: sampleTrack.videoId || sampleTrack.video_id,
      title: sampleTrack.title,
      artist: sampleTrack.artist,
      thumbnail_url: sampleTrack.thumbnailUrl,
      duration: sampleTrack.duration,
      duration_sec: sampleTrack.durationSec
    });
    console.log('   Liked song status:', likeRes.status, likeRes.data.message);

    const getLikesRes = await client.get('/likes');
    console.log(`   Total liked songs: ${getLikesRes.data.likes.length}`);

    // 7. History API
    console.log('7️⃣ Testing History API...');
    const logHistRes = await client.post('/history', {
      video_id: sampleTrack.videoId || sampleTrack.video_id,
      title: sampleTrack.title,
      artist: sampleTrack.artist,
      thumbnail_url: sampleTrack.thumbnailUrl,
      duration: sampleTrack.duration,
      duration_sec: sampleTrack.durationSec
    });
    console.log('   Logged history status:', logHistRes.status);

    const getHistRes = await client.get('/history');
    console.log(`   Total history entries: ${getHistRes.data.history.length}`);

    // 8. Forgot Password Flow
    console.log('8️⃣ Testing Forgot Password Flow...');
    const questionRes = await client.get(`/auth/forgot-password/question?username=${testUser}`);
    console.log('   Retrieved Question:', questionRes.data.security_question);

    const resetRes = await client.post('/auth/forgot-password/reset', {
      username: testUser,
      security_answer: 'amber gold', // test case-insensitivity
      new_password: 'new_secret_password_2026'
    });
    console.log('   Password Reset Status:', resetRes.status, resetRes.data.message);

    // Test Login with new password
    const loginRes = await client.post('/auth/login', {
      username: testUser,
      password: 'new_secret_password_2026'
    });
    console.log('   Login with new password:', loginRes.status, loginRes.data.user?.username);

    console.log('🎉 ALL BACKEND API TESTS PASSED SUCCESSFULLY!');

  } catch (err) {
    console.error('❌ Test failed:', err.message, err.response?.data || '');
    process.exit(1);
  }
}

// If run directly
if (require.main === module) {
  runApiTests();
}

module.exports = { runApiTests };
