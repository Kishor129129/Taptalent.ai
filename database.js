const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'currency.db');

// Initialize database
function initDatabase() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        reject(err);
        return;
      }
      console.log('Connected to SQLite database');
    });

    // Create quotes table
    db.run(`
      CREATE TABLE IF NOT EXISTS quotes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        source TEXT NOT NULL UNIQUE,
        buy_price REAL NOT NULL,
        sell_price REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(db);
    });
  });
}

// Save quote to database
function saveQuote(db, source, buyPrice, sellPrice) {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT OR REPLACE INTO quotes (source, buy_price, sell_price, updated_at)
       VALUES (?, ?, ?, datetime('now'))`,
      [source, buyPrice, sellPrice],
      function(err) {
        if (err) {
          reject(err);
          return;
        }
        resolve(this.lastID);
      }
    );
  });
}

// Get all quotes from database
function getAllQuotes(db) {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT source, buy_price, sell_price, updated_at
       FROM quotes
       ORDER BY updated_at DESC`,
      [],
      (err, rows) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(rows);
      }
    );
  });
}

// Check if quotes are fresh (within 60 seconds)
function areQuotesFresh(db) {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT MAX(updated_at) as last_update FROM quotes`,
      [],
      (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        if (!row || !row.last_update) {
          resolve(false);
          return;
        }
        const lastUpdate = new Date(row.last_update);
        const now = new Date();
        const diffSeconds = (now - lastUpdate) / 1000;
        resolve(diffSeconds < 60);
      }
    );
  });
}

// Get average prices
function getAveragePrices(db) {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT AVG(buy_price) as avg_buy, AVG(sell_price) as avg_sell
       FROM quotes`,
      [],
      (err, rows) => {
        if (err) {
          reject(err);
          return;
        }
        if (rows && rows.length > 0) {
          resolve({
            average_buy_price: parseFloat(rows[0].avg_buy).toFixed(2),
            average_sell_price: parseFloat(rows[0].avg_sell).toFixed(2)
          });
        } else {
          resolve(null);
        }
      }
    );
  });
}

module.exports = {
  initDatabase,
  saveQuote,
  getAllQuotes,
  areQuotesFresh,
  getAveragePrices
};

