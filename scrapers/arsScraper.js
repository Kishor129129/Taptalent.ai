const axios = require('axios');
const cheerio = require('cheerio');

// Scraper for ARS sources
class ARSScraper {
  static async scrapeAmbito() {
    try {
      const response = await axios.get('https://www.ambito.com/contenidos/dolar.html', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });
      const $ = cheerio.load(response.data);
      
      // Try to find buy and sell prices - this may need adjustment based on actual HTML structure
      let buyPrice = null;
      let sellPrice = null;
      
      // Common patterns for Ambito
      $('span, div, td').each((i, elem) => {
        const text = $(elem).text().trim();
        if (text.includes('Compra') || text.includes('compra')) {
          const price = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
          if (price && !buyPrice) buyPrice = price;
        }
        if (text.includes('Venta') || text.includes('venta')) {
          const price = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
          if (price && !sellPrice) sellPrice = price;
        }
      });
      
      // Fallback: look for numeric values in specific containers
      if (!buyPrice || !sellPrice) {
        const numbers = [];
        $('span, div').each((i, elem) => {
          const text = $(elem).text().trim();
          const num = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
          if (num && num > 100 && num < 10000) {
            numbers.push(num);
          }
        });
        if (numbers.length >= 2) {
          buyPrice = Math.min(...numbers);
          sellPrice = Math.max(...numbers);
        }
      }
      
      if (buyPrice && sellPrice) {
        return { buy_price: buyPrice, sell_price: sellPrice };
      }
      throw new Error('Could not parse Ambito prices');
    } catch (error) {
      console.error('Error scraping Ambito:', error.message);
      throw error;
    }
  }

  static async scrapeDolarHoy() {
    try {
      const response = await axios.get('https://www.dolarhoy.com', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });
      const $ = cheerio.load(response.data);
      
      let buyPrice = null;
      let sellPrice = null;
      
      // Look for common patterns
      $('div, span, td').each((i, elem) => {
        const text = $(elem).text().trim();
        if (text.includes('Compra') || text.toLowerCase().includes('buy')) {
          const price = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
          if (price && price > 100) buyPrice = price;
        }
        if (text.includes('Venta') || text.toLowerCase().includes('sell')) {
          const price = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
          if (price && price > 100) sellPrice = price;
        }
      });
      
      // Fallback: extract numbers from price elements
      if (!buyPrice || !sellPrice) {
        const prices = [];
        $('[class*="price"], [class*="value"], [class*="cotizacion"]').each((i, elem) => {
          const text = $(elem).text().trim();
          const num = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
          if (num && num > 100 && num < 10000) {
            prices.push(num);
          }
        });
        if (prices.length >= 2) {
          buyPrice = Math.min(...prices);
          sellPrice = Math.max(...prices);
        }
      }
      
      if (buyPrice && sellPrice) {
        return { buy_price: buyPrice, sell_price: sellPrice };
      }
      throw new Error('Could not parse DolarHoy prices');
    } catch (error) {
      console.error('Error scraping DolarHoy:', error.message);
      throw error;
    }
  }

  static async scrapeCronista() {
    try {
      const response = await axios.get('https://www.cronista.com/MercadosOnline/moneda.html?id=ARSB', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });
      const $ = cheerio.load(response.data);
      
      let buyPrice = null;
      let sellPrice = null;
      
      // Look for price elements
      $('span, div, td').each((i, elem) => {
        const text = $(elem).text().trim();
        const num = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
        if (num && num > 100 && num < 10000) {
          if (!buyPrice) buyPrice = num;
          else if (!sellPrice) sellPrice = num;
        }
      });
      
      // Ensure buy < sell
      if (buyPrice && sellPrice && buyPrice > sellPrice) {
        [buyPrice, sellPrice] = [sellPrice, buyPrice];
      }
      
      if (buyPrice && sellPrice) {
        return { buy_price: buyPrice, sell_price: sellPrice };
      }
      throw new Error('Could not parse Cronista prices');
    } catch (error) {
      console.error('Error scraping Cronista:', error.message);
      throw error;
    }
  }
}

module.exports = ARSScraper;

