const axios = require('axios');
const cheerio = require('cheerio');

// Scraper for BRL sources
class BRLScraper {
  static async scrapeWise() {
    try {
      const response = await axios.get('https://wise.com/es/currency-converter/brl-to-usd-rate', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });
      const $ = cheerio.load(response.data);
      
      // Wise typically shows conversion rate
      // We need to extract USD to BRL rate (inverse of BRL to USD)
      let rate = null;
      
      $('[class*="rate"], [class*="conversion"], [data-testid*="rate"]').each((i, elem) => {
        const text = $(elem).text().trim();
        const num = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
        if (num && num > 0.1 && num < 10) {
          rate = num;
          return false; // Break
        }
      });
      
      if (rate) {
        // Convert BRL/USD rate to USD/BRL (buy and sell are typically close)
        const usdToBrl = 1 / rate;
        const spread = usdToBrl * 0.01; // 1% spread
        return {
          buy_price: parseFloat((usdToBrl - spread).toFixed(2)),
          sell_price: parseFloat((usdToBrl + spread).toFixed(2))
        };
      }
      
      // Fallback: look for numbers in the page
      const numbers = [];
      $('span, div').each((i, elem) => {
        const text = $(elem).text().trim();
        const num = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
        if (num && num > 1 && num < 10) {
          numbers.push(num);
        }
      });
      
      if (numbers.length > 0) {
        const avgRate = numbers[0];
        const usdToBrl = 1 / avgRate;
        const spread = usdToBrl * 0.01;
        return {
          buy_price: parseFloat((usdToBrl - spread).toFixed(2)),
          sell_price: parseFloat((usdToBrl + spread).toFixed(2))
        };
      }
      
      throw new Error('Could not parse Wise rates');
    } catch (error) {
      console.error('Error scraping Wise:', error.message);
      throw error;
    }
  }

  static async scrapeNubank() {
    try {
      const response = await axios.get('https://nubank.com.br/taxas-conversao/', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });
      const $ = cheerio.load(response.data);
      
      let buyPrice = null;
      let sellPrice = null;
      
      // Look for conversion rates
      $('div, span, td').each((i, elem) => {
        const text = $(elem).text().trim();
        if (text.includes('USD') || text.includes('dólar')) {
          const num = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
          if (num && num > 1 && num < 10) {
            if (!buyPrice) buyPrice = num;
            else if (!sellPrice) sellPrice = num;
          }
        }
      });
      
      // Fallback: extract numbers
      const numbers = [];
      $('[class*="rate"], [class*="taxa"], [class*="conversion"]').each((i, elem) => {
        const text = $(elem).text().trim();
        const num = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
        if (num && num > 1 && num < 10) {
          numbers.push(num);
        }
      });
      
      if (numbers.length >= 2) {
        buyPrice = Math.min(...numbers);
        sellPrice = Math.max(...numbers);
      } else if (numbers.length === 1) {
        buyPrice = numbers[0] * 0.995;
        sellPrice = numbers[0] * 1.005;
      }
      
      if (buyPrice && sellPrice) {
        return { buy_price: buyPrice, sell_price: sellPrice };
      }
      throw new Error('Could not parse Nubank rates');
    } catch (error) {
      console.error('Error scraping Nubank:', error.message);
      throw error;
    }
  }

  static async scrapeNomad() {
    try {
      const response = await axios.get('https://www.nomadglobal.com', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });
      const $ = cheerio.load(response.data);
      
      let buyPrice = null;
      let sellPrice = null;
      
      // Look for exchange rate information
      $('div, span, td').each((i, elem) => {
        const text = $(elem).text().trim();
        const num = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
        if (num && num > 1 && num < 10) {
          if (!buyPrice) buyPrice = num;
          else if (!sellPrice) sellPrice = num;
        }
      });
      
      // Fallback: look for numbers in price-related elements
      const numbers = [];
      $('[class*="rate"], [class*="price"], [class*="exchange"]').each((i, elem) => {
        const text = $(elem).text().trim();
        const num = parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
        if (num && num > 1 && num < 10) {
          numbers.push(num);
        }
      });
      
      if (numbers.length >= 2) {
        buyPrice = Math.min(...numbers);
        sellPrice = Math.max(...numbers);
      } else if (numbers.length === 1) {
        buyPrice = numbers[0] * 0.995;
        sellPrice = numbers[0] * 1.005;
      }
      
      if (buyPrice && sellPrice) {
        return { buy_price: buyPrice, sell_price: sellPrice };
      }
      throw new Error('Could not parse Nomad rates');
    } catch (error) {
      console.error('Error scraping Nomad:', error.message);
      throw error;
    }
  }
}

module.exports = BRLScraper;

