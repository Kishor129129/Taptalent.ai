# Deployment Guide - Currency Exchange API

## Quick Deploy Options

### Option 1: Render (Recommended - Free & Easy)

1. **Sign up/Login**: Go to https://render.com and sign up with GitHub

2. **Create New Web Service**:
   - Click "New +" → "Web Service"
   - Connect your GitHub account
   - Select repository: `Kishor129129/Taptalent.ai`
   - Click "Connect"

3. **Configure Service**:
   - **Name**: `currency-exchange-api` (or any name)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**:
     - `CURRENCY` = `ARS` (or `BRL`)
     - `PORT` = `3000` (auto-set by Render)

4. **Deploy**: Click "Create Web Service"
   - Wait 2-3 minutes for deployment
   - Your app will be live at: `https://currency-exchange-api.onrender.com`

### Option 2: Railway (Simple & Fast)

1. **Sign up**: Go to https://railway.app and sign up with GitHub

2. **New Project**:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose `Kishor129129/Taptalent.ai`

3. **Configure**:
   - Railway auto-detects Node.js
   - Add environment variable: `CURRENCY=ARS`
   - Click "Deploy"

4. **Get URL**: Railway provides a public URL automatically

### Option 3: Heroku (Classic Option)

1. **Install Heroku CLI**: https://devcenter.heroku.com/articles/heroku-cli

2. **Login**:
   ```bash
   heroku login
   ```

3. **Create App**:
   ```bash
   heroku create currency-exchange-api
   ```

4. **Set Environment Variables**:
   ```bash
   heroku config:set CURRENCY=ARS
   ```

5. **Deploy**:
   ```bash
   git push heroku main
   ```

6. **Open**:
   ```bash
   heroku open
   ```

## After Deployment

Once deployed, test your endpoints:
- `https://your-app-url.onrender.com/quotes`
- `https://your-app-url.onrender.com/average`
- `https://your-app-url.onrender.com/slippage`
- `https://your-app-url.onrender.com/health`

## Important Notes

- **Free tier limitations**: Some platforms may spin down after inactivity
- **Database**: SQLite files are ephemeral on free tiers - consider PostgreSQL for production
- **Scraping**: Some websites may block requests from cloud IPs - monitor logs
- **Auto-refresh**: The 60-second refresh works automatically in the background

