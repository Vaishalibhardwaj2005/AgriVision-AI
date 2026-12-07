import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/authRoutes.js';
import farmRoutes from './routes/farmRoutes.js';
import scanRoutes from './routes/scanRoutes.js';
import advisoryRoutes from './routes/advisoryRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import { getGeminiModel, isGeminiConfigured } from './config/gemini.js';
import { isCloudinaryConfigured } from './config/cloudinary.js';
import { isWeatherConfigured } from './services/weatherService.js';

const app = express();
const uploadsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../uploads');

// Needed so rate limiting sees the real client IP behind a proxy (Render, Heroku, Nginx...).
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.use(
  helmet({
    // Lets the frontend (a different origin) display images served from /uploads.
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
if (process.env.NODE_ENV !== 'production') {
  allowedOrigins.push('http://127.0.0.1:5173', 'http://localhost:5173');
}

app.use(
  cors({
    origin: (origin, callback) => {
      // Requests without an Origin header (Postman, curl, server-to-server) are allowed.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
  })
);

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests from this IP. Please try again later.' },
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

// Locally stored scan images (used when Cloudinary is not configured).
app.use('/uploads', express.static(uploadsDir, { index: false, dotfiles: 'deny' }));

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'AgriVision AI API is running',
    data: {
      uptimeSeconds: Math.round(process.uptime()),
      gemini: { configured: isGeminiConfigured(), model: getGeminiModel() },
      cloudinary: { configured: isCloudinaryConfigured() },
      weather: { configured: isWeatherConfigured() },
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/farms', farmRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/advisories', advisoryRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/weather', weatherRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
