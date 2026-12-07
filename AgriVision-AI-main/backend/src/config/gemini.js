import { GoogleGenAI } from '@google/genai';
import ApiError from '../utils/ApiError.js';

let client = null;

export const getGeminiModel = () => process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

export const getGeminiFallbackModels = () => {
  const primary = getGeminiModel();
  const defaults = [
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-3.1-flash-lite-preview',
    'gemini-3.8-flash',
    'gemini-flash-latest',
  ];
  return [primary, ...defaults.filter((m) => m !== primary)];
};

export const isGeminiConfigured = () => {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key) && !key.startsWith('your_');
};

/**
 * Lazily creates the Gemini client. The key only ever lives on the server;
 * it is never sent to the frontend or included in API responses.
 */
export const getGeminiClient = () => {
  if (!isGeminiConfigured()) {
    throw new ApiError(503, 'AI analysis is not configured on the server');
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
};
