import { z } from 'zod';
import { getGeminiClient, getGeminiFallbackModels } from '../config/gemini.js';
import ApiError from '../utils/ApiError.js';

const LANGUAGE_NAMES = {
  en: 'English',
  hi: 'Hindi',
  mr: 'Marathi',
  gu: 'Gujarati',
  pa: 'Punjabi',
  bn: 'Bengali',
  ta: 'Tamil',
  te: 'Telugu',
  kn: 'Kannada',
  ml: 'Malayalam',
};

const DEFAULT_DISCLAIMER =
  'This AI-generated assessment is preliminary and should be verified by an agricultural expert.';

const TIMEOUT_MS = () => Number(process.env.GEMINI_TIMEOUT_MS || 45000);

/* ------------------------------------------------------------------ */
/* Prompt                                                             */
/* ------------------------------------------------------------------ */

const SYSTEM_INSTRUCTION = `You are an agricultural plant health analysis AI assistant.

Analyze the supplied plant image carefully.

Your task is to:

1. Determine whether the image contains a recognizable plant or leaf.
2. Identify the crop if possible.
3. Determine whether the leaf appears healthy or potentially diseased.
4. Identify the most likely disease if visible.
5. Identify possible alternative diseases if uncertain.
6. Describe observable symptoms.
7. Explain possible causes.
8. Provide general prevention strategies.
9. Suggest potential treatment approaches.
10. Suggest organic approaches where appropriate.
11. Suggest chemical treatment options only when appropriate, with safety precautions and without inventing precise application dosages.
12. Explain uncertainty and limitations.
13. Never claim a diagnosis is certain solely from an image.
14. If the image is unclear, blurry, unrelated or not a plant, do not invent a disease.
15. Avoid making up scientific names or treatments.
16. Prefer safe, evidence-based agricultural guidance.
17. Adapt your response to the requested language.

Return ONLY valid JSON in the following structure:

{
  "isPlant": true,
  "cropName": "Tomato",
  "isHealthy": false,
  "diseaseName": "Early Blight",
  "scientificName": "Alternaria solani",
  "confidenceScore": 89,
  "severity": "moderate",
  "symptoms": ["Brown circular spots", "Yellowing around lesions"],
  "causes": ["Potential fungal infection"],
  "alternativeDiagnoses": [{ "name": "Septoria Leaf Spot", "confidenceScore": 20 }],
  "organicTreatment": ["Remove infected leaves", "Maintain appropriate plant spacing"],
  "chemicalTreatment": ["Consider an appropriately registered fungicide after confirming the diagnosis and following its label"],
  "prevention": ["Avoid overhead watering", "Maintain airflow"],
  "environmentalFactors": {
    "humidityRisk": "High",
    "temperatureRisk": "Moderate",
    "observations": "Conditions may favor fungal disease"
  },
  "modelExplanation": "Visible leaf lesions resemble symptoms associated with early blight, but visual diagnosis is uncertain.",
  "disclaimer": "This AI-generated assessment is preliminary and should be verified by an agricultural expert."
}

Rules for the JSON:
- Keep all JSON keys exactly as shown, in English. Write the human-readable values in the requested language.
- confidenceScore is a number from 0 to 100. severity is one of: "none", "mild", "moderate", "severe".
- If the image is not a plant or leaf, set "isPlant" to false, leave diseaseName and scientificName as null, use empty arrays, and explain briefly in "modelExplanation".
- If the plant looks healthy, set "isHealthy" to true, "diseaseName" to "Healthy" and "severity" to "none".
- Never include text outside the JSON object.`;

const buildUserPrompt = ({ cropName, language }) => {
  const languageName = LANGUAGE_NAMES[String(language || 'en').toLowerCase()] || language || 'English';
  const cropLine = cropName
    ? `The user says this is a "${cropName}" plant. Use that as a hint, but report what you actually see.`
    : 'The user did not specify the crop. Identify it if you can.';
  return `${cropLine}\nRespond in this language: ${languageName}.\nAnalyze the attached plant image and return the JSON object.`;
};

/* ------------------------------------------------------------------ */
/* Output validation                                                  */
/* ------------------------------------------------------------------ */

const score = z.coerce.number().min(0).max(100);
const textList = z.array(z.string()).nullish();

const aiOutputSchema = z.object({
  isPlant: z.boolean(),
  cropName: z.string().nullish(),
  isHealthy: z.boolean().nullish(),
  diseaseName: z.string().nullish(),
  scientificName: z.string().nullish(),
  confidenceScore: score.nullish(),
  severity: z.string().nullish(),
  symptoms: textList,
  causes: textList,
  alternativeDiagnoses: z.array(z.object({ name: z.string(), confidenceScore: score.nullish() })).nullish(),
  organicTreatment: textList,
  chemicalTreatment: textList,
  prevention: textList,
  environmentalFactors: z
    .object({
      humidityRisk: z.string().nullish(),
      temperatureRisk: z.string().nullish(),
      observations: z.string().nullish(),
    })
    .nullish(),
  modelExplanation: z.string().nullish(),
  disclaimer: z.string().nullish(),
});

const cleanText = (value, max = 500) => (typeof value === 'string' ? value.trim().slice(0, max) : null) || null;
const cleanList = (list, maxItems = 12) =>
  (list || []).map((item) => cleanText(item)).filter(Boolean).slice(0, maxItems);

const SEVERITIES = ['none', 'mild', 'moderate', 'severe'];

/** Extracts a JSON object from model text, tolerating code fences or stray prose. */
export const parseModelJson = (rawText) => {
  if (!rawText || typeof rawText !== 'string') {
    throw new ApiError(502, 'The AI service returned an empty response');
  }
  const stripped = rawText.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  try {
    return JSON.parse(stripped);
  } catch {
    const start = stripped.indexOf('{');
    const end = stripped.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(stripped.slice(start, end + 1));
      } catch {
        /* fall through */
      }
    }
    throw new ApiError(502, 'The AI service returned a malformed response. Please try again.');
  }
};

/** Validates and normalizes the model output. Never trusts it blindly. */
export const normalizeAnalysis = (parsed) => {
  const result = aiOutputSchema.safeParse(parsed);
  if (!result.success) {
    throw new ApiError(502, 'The AI service returned an unexpected response format. Please try again.');
  }
  const ai = result.data;

  if (!ai.isPlant) {
    return {
      isPlant: false,
      modelExplanation: cleanText(ai.modelExplanation, 800),
      disclaimer: cleanText(ai.disclaimer) || DEFAULT_DISCLAIMER,
    };
  }

  const isHealthy = ai.isHealthy === true;
  let severity = String(ai.severity || '').toLowerCase();
  if (!SEVERITIES.includes(severity)) severity = isHealthy ? 'none' : 'unknown';
  if (isHealthy) severity = 'none';

  const diseaseName = isHealthy ? 'Healthy' : cleanText(ai.diseaseName, 100) || 'Undetermined issue';

  return {
    isPlant: true,
    cropName: cleanText(ai.cropName, 60),
    isHealthy,
    diseaseName,
    scientificName: isHealthy ? null : cleanText(ai.scientificName, 100),
    confidenceScore: Math.round(ai.confidenceScore ?? 0),
    severity,
    symptoms: cleanList(ai.symptoms),
    causes: cleanList(ai.causes),
    alternativeDiagnoses: (ai.alternativeDiagnoses || []).slice(0, 5).map((alt) => ({
      name: cleanText(alt.name, 100),
      confidenceScore: Math.round(alt.confidenceScore ?? 0),
    })),
    organicTreatment: cleanList(ai.organicTreatment),
    chemicalTreatment: cleanList(ai.chemicalTreatment),
    prevention: cleanList(ai.prevention),
    environmentalFactors: {
      humidityRisk: cleanText(ai.environmentalFactors?.humidityRisk, 50),
      temperatureRisk: cleanText(ai.environmentalFactors?.temperatureRisk, 50),
      observations: cleanText(ai.environmentalFactors?.observations, 500),
    },
    modelExplanation: cleanText(ai.modelExplanation, 800),
    disclaimer: cleanText(ai.disclaimer) || DEFAULT_DISCLAIMER,
  };
};

/* ------------------------------------------------------------------ */
/* Calling Gemini (timeouts, retries, error mapping)                   */
/* ------------------------------------------------------------------ */

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const withTimeout = (promise, ms) => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(Object.assign(new Error('Gemini request timed out'), { isTimeout: true })), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

const getStatus = (error) => Number(error?.status ?? error?.code ?? error?.error?.code) || null;

const isRetryable = (error) => {
  const status = getStatus(error);
  return error?.isTimeout === true || status === 500 || status === 502 || status === 503 || status === 504 ||
    ['ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND', 'EAI_AGAIN'].includes(error?.code);
};

const shouldFallbackModel = (error) => {
  const status = getStatus(error);
  return isRetryable(error) || status === 404 || status === 429;
};

/** Maps SDK/network failures to safe client-facing errors. Details are logged, not returned. */
const mapGeminiError = (error) => {
  if (error instanceof ApiError) return error;
  const status = getStatus(error);
  console.error('[Gemini] request failed:', status ?? '', error?.message ?? error);

  if (error?.isTimeout) return new ApiError(504, 'The AI service took too long to respond. Please try again.');
  if (status === 429) return new ApiError(429, 'The AI service is busy right now (rate limit). Please try again in a minute.');
  if (status === 401 || status === 403) return new ApiError(502, 'The AI service rejected the server credentials. Contact the administrator.');
  if (status === 404) return new ApiError(502, 'The configured AI model is unavailable. Contact the administrator.');
  if (status === 400) return new ApiError(422, 'The AI service could not process this image. Try a clearer photo.');
  return new ApiError(502, 'The AI service is temporarily unavailable. Please try again.');
};

const generateWithRetry = async (params) => {
  const ai = getGeminiClient();
  const models = getGeminiFallbackModels();
  let lastError;

  for (let m = 0; m < models.length; m += 1) {
    const model = models[m];
    const retries = m === 0 ? 1 : 0; // retry primary once, then fail over quickly to fallback models

    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        const response = await withTimeout(ai.models.generateContent({ ...params, model }), TIMEOUT_MS());
        return { response, model };
      } catch (error) {
        lastError = error;
        if (attempt < retries && isRetryable(error)) {
          await sleep(800);
          continue;
        }
        break;
      }
    }

    if (m < models.length - 1 && shouldFallbackModel(lastError)) {
      console.warn(`[Gemini] model "${model}" failed (${getStatus(lastError) ?? lastError?.message}), trying fallback...`);
      continue;
    }
    break;
  }

  throw mapGeminiError(lastError);
};

/**
 * Sends a leaf image to Gemini and returns a validated, normalized analysis.
 * @param {{ buffer: Buffer, mimeType: string, cropName?: string|null, language?: string }} input
 */
export const analyzePlantImage = async ({ buffer, mimeType, cropName = null, language = 'en' }) => {
  const { response, model } = await generateWithRetry({
    contents: [
      {
        role: 'user',
        parts: [
          { inlineData: { mimeType, data: buffer.toString('base64') } },
          { text: buildUserPrompt({ cropName, language }) },
        ],
      },
    ],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      temperature: 0.2,
      maxOutputTokens: 8192,
    },
  });

  if (response?.promptFeedback?.blockReason) {
    throw new ApiError(422, 'The AI service could not analyze this image. Please try a different photo.');
  }

  const analysis = normalizeAnalysis(parseModelJson(response?.text));
  return { ...analysis, aiModel: model };
};
