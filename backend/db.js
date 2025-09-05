const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./duckheist.sqlite');

// Create tables if they don't exist
const userTable = `CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL
);`;

const highscoreTable = `CREATE TABLE IF NOT EXISTS highscores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  score INTEGER NOT NULL
);`;

db.run(userTable);
db.run(highscoreTable);

module.exports = db;
