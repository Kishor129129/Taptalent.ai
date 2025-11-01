const db = require('../database');
const ARSScraper = require('../scrapers/arsScraper');
const BRLScraper = require('../scrapers/brlScraper');
const { CURRENCY } = require('../config');

class QuoteFetcher {
  constructor(database) {
    this.db = database;
    this.sources = this.getSources();
  }

  getSources() {
    if (CURRENCY === 'ARS') {
      return [
        {
          name: 'Ambito',
          url: 'https://www.ambito.com/contenidos/dolar.html',
          scraper: ARSScraper.scrapeAmbito
        },
        {
          name: 'DolarHoy',
          url: 'https://www.dolarhoy.com',
          scraper: ARSScraper.scrapeDolarHoy
        },
        {
          name: 'Cronista',
          url: 'https://www.cronista.com/MercadosOnline/moneda.html?id=ARSB',
          scraper: ARSScraper.scrapeCronista
        }
      ];
    } else {
      return [
        {
          name: 'Wise',
          url: 'https://wise.com/es/currency-converter/brl-to-usd-rate',
          scraper: BRLScraper.scrapeWise
        },
        {
          name: 'Nubank',
          url: 'https://nubank.com.br/taxas-conversao/',
          scraper: BRLScraper.scrapeNubank
        },
        {
          name: 'Nomad',
          url: 'https://www.nomadglobal.com',
          scraper: BRLScraper.scrapeNomad
        }
      ];
    }
  }

  async fetchAllQuotes() {
    const results = [];
    
    for (const source of this.sources) {
      try {
        const quote = await source.scraper();
        await db.saveQuote(this.db, source.url, quote.buy_price, quote.sell_price);
        results.push({
          source: source.url,
          buy_price: quote.buy_price,
          sell_price: quote.sell_price,
          status: 'success'
        });
      } catch (error) {
        console.error(`Error fetching from ${source.name}:`, error.message);
        results.push({
          source: source.url,
          error: error.message,
          status: 'failed'
        });
      }
    }
    
    return results;
  }

  async refreshQuotes() {
    const isFresh = await db.areQuotesFresh(this.db);
    if (!isFresh) {
      console.log('Refreshing quotes...');
      await this.fetchAllQuotes();
    }
  }
}

module.exports = QuoteFetcher;

