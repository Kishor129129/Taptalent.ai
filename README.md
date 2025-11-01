# Currency Exchange API

A Node.js backend API that aggregates currency exchange rates from multiple sources and provides endpoints for quotes, averages, and slippage calculations.

## Features

- **GET /quotes**: Returns currency quotes from 3 different sources
- **GET /average**: Returns average buy/sell prices across all sources
- **GET /slippage**: Returns slippage percentage for each source compared to average
- **Auto-refresh**: Data is automatically refreshed every 60 seconds
- **Database**: SQLite database for storing quotes with timestamps

## Supported Currencies

- **ARS (Argentine Peso)**: Default currency
  - Ambito.com
  - DolarHoy.com
  - Cronista.com
  
- **BRL (Brazilian Real)**: Set via environment variable
  - Wise.com
  - Nubank.com.br
  - NomadGlobal.com

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Set currency type:
```bash
# For ARS (default)
export CURRENCY=ARS

# For BRL
export CURRENCY=BRL
```

4. Start the server:
```bash
npm start
```

The server will start on port 3000 by default. You can change it by setting the `PORT` environment variable.

## API Endpoints

### GET /quotes
Returns an array of currency quotes from all sources.

**Response:**
```json
[
  {
    "buy_price": 140.3,
    "sell_price": 144,
    "source": "https://www.ambito.com/contenidos/dolar.html"
  },
  ...
]
```

### GET /average
Returns average buy and sell prices across all sources.

**Response:**
```json
{
  "average_buy_price": 142.3,
  "average_sell_price": 147.4
}
```

### GET /slippage
Returns slippage percentage for each source compared to the average.

**Response:**
```json
[
  {
    "buy_price_slippage": 0.04,
    "sell_price_slippage": -0.06,
    "source": "https://www.ambito.com/contenidos/dolar.html"
  },
  ...
]
```

### GET /health
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Environment Variables

- `PORT`: Server port (default: 3000)
- `CURRENCY`: Currency type - ARS or BRL (default: ARS)

## Data Refresh

The API automatically refreshes quotes every 60 seconds. Quotes are considered fresh if they were updated within the last 60 seconds. The refresh happens automatically in the background.

## Database

The application uses SQLite database (`currency.db`) to store quotes. The database is created automatically on first run.

## Deployment

### Local Development
```bash
npm start
```

### Production Deployment

1. **Using PM2:**
```bash
npm install -g pm2
pm2 start server.js --name currency-api
pm2 save
pm2 startup
```

2. **Using Docker:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

3. **Using Heroku:**
```bash
heroku create your-app-name
heroku config:set CURRENCY=ARS
git push heroku main
```

4. **Using Railway/Render:**
   - Connect your GitHub repository
   - Set environment variables (`CURRENCY`, `PORT`)
   - Deploy

## GitHub Deployment

1. Initialize git repository:
```bash
git init
git add .
git commit -m "Initial commit"
```

2. Create a new repository on GitHub

3. Add remote and push:
```bash
git remote add origin <your-github-repo-url>
git branch -M main
git push -u origin main
```

## Notes

- Web scraping may require adjustments based on changes to source websites' HTML structure
- Some sources may implement anti-scraping measures; you may need to use proxies or different approaches
- The scraper uses basic HTML parsing - actual implementation may need refinement based on real website structures
- Consider adding rate limiting and error handling for production use

## License

ISC

