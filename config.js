const CURRENCY = process.env.CURRENCY || 'ARS'; // Default to ARS, can be set to BRL

module.exports = {
  CURRENCY,
  PORT: process.env.PORT || 3000,
  REFRESH_INTERVAL: 60000 // 60 seconds in milliseconds
};

