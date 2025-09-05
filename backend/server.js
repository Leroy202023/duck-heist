require('dotenv').config();
const express = require('express');

const express = require('express');
const db = require('./db');
const app = express();
app.use(express.json());

// User registration endpoint
app.post('/api/register', (req, res) => {
  const { username, password } = req.body;
  db.run('INSERT INTO users (username, password_hash) VALUES (?, ?)', [username, password], function(err) {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    res.status(201).json({ message: 'User registered' });
  });
});

// User login endpoint
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM users WHERE username = ? AND password_hash = ?', [username, password], (err, row) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (row) {
      res.json({ message: 'Login successful' });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });
});

// High score endpoint
app.post('/api/highscore', (req, res) => {
  const { username, score } = req.body;
  db.run('INSERT INTO highscores (username, score) VALUES (?, ?)', [username, score], function(err) {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    res.status(201).json({ message: 'High score saved' });
  });
});

app.get('/api/highscores', (req, res) => {
  db.all('SELECT username, score FROM highscores ORDER BY score DESC LIMIT 10', [], (err, rows) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    res.json(rows);
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
