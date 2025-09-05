import { Router } from 'express';
import { db } from '../db';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// User registration
router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.run(
      'INSERT INTO users (username, password_hash) VALUES (?, ?)',
      [username, hashedPassword],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Username already exists' });
          }
          return res.status(400).json({ error: err.message });
        }

        // Create initial player stats
        db.run(
          'INSERT INTO player_stats (user_id) VALUES (?)',
          [this.lastID]
        );

        res.status(201).json({ message: 'User registered successfully' });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Error creating user' });
  }
});

// User login
interface User {
  id: number;
  username: string;
  password_hash: string;
}

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  db.get(
    'SELECT * FROM users WHERE username = ?',
    [username],
    async (err, user: User) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }

      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const passwordMatch = await bcrypt.compare(password, user.password_hash);
      if (!passwordMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Update last login time
      db.run(
        'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
        [user.id]
      );

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, username: user.username },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({ token, username: user.username });
    }
  );
});

// Get high scores
router.get('/highscores', (req, res) => {
  db.all(
    `SELECT u.username, h.score, h.timestamp 
     FROM highscores h 
     JOIN users u ON h.user_id = u.id 
     ORDER BY h.score DESC LIMIT 10`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

// Submit high score
router.post('/highscores', (req, res) => {
  const { userId, score } = req.body;
  
  db.run(
    'INSERT INTO highscores (user_id, score) VALUES (?, ?)',
    [userId, score],
    function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      
      // Update player stats
      db.run(
        `UPDATE player_stats 
         SET games_played = games_played + 1,
             total_score = total_score + ?
         WHERE user_id = ?`,
        [score, userId]
      );
      
      res.status(201).json({ message: 'Score submitted successfully' });
    }
  );
});

// Get player statistics
router.get('/stats/:userId', (req, res) => {
  const userId = req.params.userId;
  
  db.get(
    'SELECT * FROM player_stats WHERE user_id = ?',
    [userId],
    (err, stats) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      if (!stats) {
        return res.status(404).json({ error: 'Stats not found' });
      }
      res.json(stats);
    }
  );
});

export { router };
