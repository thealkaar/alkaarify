const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');

const router = express.Router();

// Helper to normalize security answers (lowercase + trimmed)
function normalizeAnswer(ans) {
  return (ans || '').trim().toLowerCase();
}

// 1. Register
router.post('/register', async (req, res) => {
  try {
    const { username, password, security_question, security_answer } = req.body;

    if (!username || !password || !security_question || !security_answer) {
      return res.status(400).json({ error: 'All fields (username, password, security question, answer) are required' });
    }

    const trimmedUsername = username.trim();
    if (trimmedUsername.length < 3 || trimmedUsername.length > 30) {
      return res.status(400).json({ error: 'Username must be between 3 and 30 characters' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if username is already taken
    const existing = await db.query('SELECT id FROM users WHERE LOWER(username) = LOWER($1)', [trimmedUsername]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Username is already taken. Please choose another.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const answerHash = await bcrypt.hash(normalizeAnswer(security_answer), 10);

    const result = await db.query(
      `INSERT INTO users (username, password_hash, security_question, security_answer_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, created_at`,
      [trimmedUsername, passwordHash, security_question.trim(), answerHash]
    );

    let newUser = result.rows[0];
    if (!newUser || !newUser.id) {
      // Fallback if RETURNING didn't populate for older SQLite
      const fetched = await db.query('SELECT id, username, created_at FROM users WHERE username = $1', [trimmedUsername]);
      newUser = fetched.rows[0];
    }

    // Set session
    req.session.userId = newUser.id;
    req.session.username = newUser.username;

    return res.status(201).json({
      message: 'Account created successfully',
      user: {
        id: newUser.id,
        username: newUser.username
      }
    });

  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Failed to create account. Please try again.' });
  }
});

// 2. Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const userResult = await db.query(
      'SELECT id, username, password_hash FROM users WHERE LOWER(username) = LOWER($1)',
      [username.trim()]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const user = userResult.rows[0];
    const passwordValid = await bcrypt.compare(password, user.password_hash);

    if (!passwordValid) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Set session
    req.session.userId = user.id;
    req.session.username = user.username;

    return res.json({
      message: 'Logged in successfully',
      user: {
        id: user.id,
        username: user.username
      }
    });

  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// 3. Current User Check
router.get('/me', async (req, res) => {
  if (!req.session || !req.session.userId) {
    return res.json({ user: null });
  }

  try {
    const userResult = await db.query(
      'SELECT id, username, created_at FROM users WHERE id = $1',
      [req.session.userId]
    );

    if (userResult.rows.length === 0) {
      req.session.destroy();
      return res.json({ user: null });
    }

    return res.json({ user: userResult.rows[0] });
  } catch (err) {
    console.error('Auth me error:', err);
    return res.status(500).json({ error: 'Failed to retrieve session info' });
  }
});

// 4. Logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to log out' });
    }
    res.clearCookie('connect.sid');
    return res.json({ message: 'Logged out successfully' });
  });
});

// 5. Get Security Question for Forgot Password
router.get('/forgot-password/question', async (req, res) => {
  try {
    const { username } = req.query;

    if (!username || !username.trim()) {
      return res.status(400).json({ error: 'Username parameter is required' });
    }

    const userResult = await db.query(
      'SELECT security_question FROM users WHERE LOWER(username) = LOWER($1)',
      [username.trim()]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'No account found with that username' });
    }

    return res.json({
      username: username.trim(),
      security_question: userResult.rows[0].security_question
    });

  } catch (err) {
    console.error('Forgot password lookup error:', err);
    return res.status(500).json({ error: 'Failed to look up security question' });
  }
});

// 6. Reset Password via Security Answer
router.post('/forgot-password/reset', async (req, res) => {
  try {
    const { username, security_answer, new_password } = req.body;

    if (!username || !security_answer || !new_password) {
      return res.status(400).json({ error: 'Username, security answer, and new password are required' });
    }

    if (new_password.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    const userResult = await db.query(
      'SELECT id, security_answer_hash FROM users WHERE LOWER(username) = LOWER($1)',
      [username.trim()]
    );

    if (userResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid recovery request' });
    }

    const user = userResult.rows[0];
    const answerValid = await bcrypt.compare(normalizeAnswer(security_answer), user.security_answer_hash);

    if (!answerValid) {
      return res.status(401).json({ error: 'Incorrect security answer. Please check and try again.' });
    }

    const newPasswordHash = await bcrypt.hash(new_password, 10);
    await db.query(
      'UPDATE users SET password_hash = $1 WHERE id = $2',
      [newPasswordHash, user.id]
    );

    return res.json({ message: 'Password reset successful! You can now log in with your new password.' });

  } catch (err) {
    console.error('Password reset error:', err);
    return res.status(500).json({ error: 'Failed to reset password. Please try again.' });
  }
});

module.exports = router;
