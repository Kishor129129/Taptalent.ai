const express = require('express');
const router = express.Router();
const db = require('../database');

// GET /quotes
router.get('/quotes', async (req, res) => {
  try {
    const quotes = await db.getAllQuotes(req.db);
    const formattedQuotes = quotes.map(quote => ({
      buy_price: quote.buy_price,
      sell_price: quote.sell_price,
      source: quote.source
    }));
    
    res.json(formattedQuotes);
  } catch (error) {
    console.error('Error fetching quotes:', error);
    res.status(500).json({ error: 'Failed to fetch quotes' });
  }
});

// GET /average
router.get('/average', async (req, res) => {
  try {
    const averages = await db.getAveragePrices(req.db);
    
    if (!averages) {
      return res.status(404).json({ error: 'No quotes available' });
    }
    
    res.json({
      average_buy_price: parseFloat(averages.average_buy_price),
      average_sell_price: parseFloat(averages.average_sell_price)
    });
  } catch (error) {
    console.error('Error calculating averages:', error);
    res.status(500).json({ error: 'Failed to calculate averages' });
  }
});

// GET /slippage
router.get('/slippage', async (req, res) => {
  try {
    const quotes = await db.getAllQuotes(req.db);
    const averages = await db.getAveragePrices(req.db);
    
    if (!averages || quotes.length === 0) {
      return res.status(404).json({ error: 'No quotes available' });
    }
    
    const avgBuy = parseFloat(averages.average_buy_price);
    const avgSell = parseFloat(averages.average_sell_price);
    
    const slippages = quotes.map(quote => {
      const buySlippage = ((quote.buy_price - avgBuy) / avgBuy) * 100;
      const sellSlippage = ((quote.sell_price - avgSell) / avgSell) * 100;
      
      return {
        buy_price_slippage: parseFloat(buySlippage.toFixed(4)),
        sell_price_slippage: parseFloat(sellSlippage.toFixed(4)),
        source: quote.source
      };
    });
    
    res.json(slippages);
  } catch (error) {
    console.error('Error calculating slippage:', error);
    res.status(500).json({ error: 'Failed to calculate slippage' });
  }
});

module.exports = router;

