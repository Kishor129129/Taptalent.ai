const express = require('express');
const cors = require('cors');
const db = require('./database');
const QuoteFetcher = require('./services/quoteFetcher');
const quotesRouter = require('./routes/quotes');
const { PORT, REFRESH_INTERVAL } = require('./config');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database connection middleware
let databaseInstance = null;

db.initDatabase()
  .then((dbInstance) => {
    databaseInstance = dbInstance;
    
    // Attach db to request
    app.use((req, res, next) => {
      req.db = databaseInstance;
      next();
    });
    
    // Initialize quote fetcher
    const quoteFetcher = new QuoteFetcher(databaseInstance);
    
    // Initial fetch
    quoteFetcher.fetchAllQuotes()
      .then(() => {
        console.log('Initial quotes fetched successfully');
      })
      .catch((err) => {
        console.error('Error fetching initial quotes:', err);
      });
    
    // Schedule periodic refresh (every 60 seconds)
    setInterval(async () => {
      try {
        await quoteFetcher.refreshQuotes();
        console.log('Quotes refreshed');
      } catch (error) {
        console.error('Error refreshing quotes:', error);
      }
    }, REFRESH_INTERVAL);
    
    // Routes
    app.use('/', quotesRouter);
    
    // Health check endpoint
    app.get('/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });
    
    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Currency: ${process.env.CURRENCY || 'ARS'}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });

module.exports = app;

