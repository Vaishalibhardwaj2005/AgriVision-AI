import 'dotenv/config'; // must be the first import so env vars exist before other modules read them
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { isGeminiConfigured, getGeminiModel } from './config/gemini.js';
import { isWeatherConfigured } from './services/weatherService.js';

const PORT = Number(process.env.PORT || 5000);

const requiredEnv = ['MONGODB_URI', 'JWT_SECRET'];

const start = async () => {
  const missing = requiredEnv.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
  if (process.env.JWT_SECRET.length < 16) {
    console.error('JWT_SECRET is too short. Use a long random string (at least 16 characters).');
    process.exit(1);
  }

  try {
    await connectDB();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }

  if (!isGeminiConfigured()) {
    console.warn('GEMINI_API_KEY is not set: /api/scans/predict will return 503 until it is configured.');
  } else {
    console.log(`Gemini model: ${getGeminiModel()}`);
  }
  if (!isWeatherConfigured()) {
    console.warn('WEATHER_API_KEY is not set to a valid OpenWeatherMap key: /api/weather will return 503 until it is configured.');
  }

  const server = app.listen(PORT, () => {
    console.log(`AgriVision AI API listening on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Set PORT to an available port or stop the process using it.`);
      process.exit(1);
    }
    console.error('Server failed to start:', error.message);
    process.exit(1);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received, shutting down...`);
    server.close(async () => {
      await disconnectDB().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});

start();
