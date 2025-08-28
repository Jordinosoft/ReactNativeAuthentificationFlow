// Expose environment variables to the app via Expo config extras
// Reads from .env at project root
const dotenv = require('dotenv');
dotenv.config();

module.exports = ({ config }) => ({
  ...config,
  expo: {
    ...(config.expo || {}),
    extra: {
      ...(config.expo?.extra || {}),
      BACKEND_BASE_URL_LIVE: process.env.BACKEND_BASE_URL_LIVE || '',
    },
  },
});
