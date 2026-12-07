<<<<<<< HEAD
# AgriVision AI – Backend

AI-powered crop disease detection platform. Farmers register, manage farms, upload a leaf photo, and get a structured analysis (disease, confidence, symptoms, prevention, treatment) from **Google Gemini**. Every scan is stored so users can review history, compare scans and give feedback.

> The AI result is a **preliminary visual assessment**, not a confirmed diagnosis. Every response includes a disclaimer, and the prompt forbids the model from claiming certainty or inventing diseases, scientific names or dosages.

## Features

- JWT authentication, bcrypt password hashing, farmer/admin roles
- Farm CRUD with ownership checks and pagination (admins can see all farms)
- Leaf image analysis with Gemini (structured JSON, validated before saving)
- Scan history with pagination, crop search, disease/date/farm filters and sorting
- Scan details, delete, and side-by-side comparison of two scans
- User and admin dashboards built with MongoDB aggregation pipelines
- Feedback on predictions (rating, "was it correct?", comment)
- Advisories (admin-managed guidance, searchable by crop/disease/language)
- Optional weather endpoint with crop-stress indicators (works without a key)
- Image storage on Cloudinary, or local `uploads/` if Cloudinary is not configured

## Tech stack

Node.js · Express 4 · MongoDB + Mongoose · `@google/genai` (official Google GenAI SDK) · JWT · bcryptjs · Multer · Cloudinary · Zod · Helmet · CORS · express-rate-limit · Axios · Nodemon. Plain JavaScript (ES modules).

## Folder structure

```
AgriVision-AI/
├── README.md
└── backend/
    ├── src/
    │   ├── config/         db.js, gemini.js, cloudinary.js
    │   ├── controllers/    auth, farm, scan, advisory, feedback, dashboard, weather
    │   ├── models/         User, Farm, Scan, Feedback, Advisory
    │   ├── routes/         one router per controller
    │   ├── services/       geminiService, cloudinaryService, weatherService
    │   ├── middleware/     auth, admin, upload, error, validate
    │   ├── validators/     Zod schemas (auth, farm, scan, feedback, advisory)
    │   ├── utils/          ApiError, responseHelper, generateToken, asyncHandler, helpers
    │   ├── app.js          Express app (security, routes, error handling)
    │   └── server.js       Startup: env checks, DB connection, listen, graceful shutdown
    ├── scripts/seedAdmin.js
    ├── postman/AgriVision-AI.postman_collection.json
    ├── uploads/            local image storage (git-ignored)
    ├── .env.example  .env  .gitignore  package.json
```

## Installation

Requires **Node.js 18.18+** and a MongoDB database.
=======
# 🌱 AgriVision AI

**AI-Powered Crop Disease Detection & Crop Health Monitoring Platform**

AgriVision AI is an intelligent agriculture support platform designed to help farmers identify potential crop diseases from plant-leaf images and access practical crop-health guidance. It uses Google's Gemini multimodal API to analyze images, while a Node.js backend manages authentication, farms, scan history, feedback, and application data stored in MongoDB.

> **Disclaimer:** AI-generated crop-health results are preliminary assessments, not definitive diagnoses. Farmers should verify important decisions with qualified agricultural experts and follow local product labels and regulations.

---

## ✨ Features

- 🔐 User registration and login with JWT authentication
- 👨‍🌾 Farmer profile and farm management
- 🌿 Crop and farm records
- 📷 Plant/leaf image upload and AI analysis with Google Gemini
- 🧪 Disease prediction, confidence/likelihood score, symptoms and possible causes
- 🛡️ Prevention and treatment guidance, including organic options where appropriate
- 📚 Scan history and historical comparison
- 💬 Feedback on AI predictions
- 📊 Farmer and administrator dashboards
- 🌦️ Optional weather integration and contextual risk indicators
- 🌐 Multilingual response support (depending on implementation)
- 🧰 REST API architecture

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Tailwind CSS (planned/optional) |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| AI image analysis | Google Gemini API (Google GenAI SDK) |
| Authentication | JWT, bcryptjs |
| Image upload | Multer |
| Image storage | Local storage for development / Cloudinary (optional) |
| Validation | Zod (recommended) |
| Security | Helmet, CORS, Express Rate Limit |
| Weather | External weather API (optional) |

## 🏗️ Architecture

```mermaid
flowchart TD
    A[Farmer / Admin] --> B[React Frontend]
    B --> C[Node.js + Express REST API]
    C --> D[(MongoDB)]
    C --> E[Gemini AI Service]
    E --> F[Plant Image Analysis]
    F --> E
    E --> C
    C --> G[Optional Weather API]
```

## 📁 Suggested Project Structure

```text
AgriVision-AI/
├── frontend/                       # React application
└── backend/
    ├── src/
    │   ├── config/
    │   ├── controllers/
    │   ├── middleware/
    │   ├── models/
    │   ├── routes/
    │   ├── services/
    │   ├── validators/
    │   ├── utils/
    │   ├── app.js
    │   └── server.js
    ├── uploads/                    # Local development uploads, if used
    ├── .env.example
    ├── .gitignore
    └── package.json
```

> The exact structure may change as implementation progresses.

## 🚀 Getting Started

### Prerequisites

Install the following:

- [Node.js](https://nodejs.org/) (LTS recommended)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) or MongoDB Atlas
- Git
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/AgriVision-AI.git
cd AgriVision-AI
```

### 2. Set up the backend
>>>>>>> 3e337d90b62f1140eb4531f627094d4f34d85d41

```bash
cd backend
npm install
<<<<<<< HEAD
cp .env.example .env      # then edit .env (a ready-to-edit .env is already included)
npm run dev               # nodemon; use `npm start` for production
```

The API listens on `http://localhost:5000`. Check `GET /api/health` – it shows whether Gemini, Cloudinary and weather are configured (never the keys).

### MongoDB setup

**Local:** install MongoDB Community Server, start it, and keep `MONGODB_URI=mongodb://127.0.0.1:27017/agrivision_ai`.

**Atlas (cloud):** create a free cluster → *Database Access*: add a user → *Network Access*: allow your IP → *Connect → Drivers*, copy the connection string, put your password in it and set it as `MONGODB_URI` (for example `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/agrivision_ai`).

If the database is unreachable the server prints `MongoDB connection failed: ...` and exits instead of running half-broken.

### Gemini API key setup

1. Open [Google AI Studio](https://aistudio.google.com/apikey) and create an API key.
2. Put it in `.env` as `GEMINI_API_KEY=...` (server-side only; it is never returned by any endpoint).
3. Set `GEMINI_MODEL` to a **vision-capable** model your key can use. Check the current list in AI Studio / the [Gemini models page](https://ai.google.dev/gemini-api/docs/models). The default in `.env.example` is `gemini-3.8-flash`, taken from the current image-understanding docs; if the API answers "model unavailable", change it to a model from that list. No code change is needed.

### Create an admin

Public registration always creates a `farmer`. To create an admin, set `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env` and run:

```bash
npm run seed:admin
```

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | no (5000) | HTTP port |
| `NODE_ENV` | no | `production` hides error stacks and enables `trust proxy` |
| `MONGODB_URI` | **yes** | MongoDB connection string |
| `JWT_SECRET` | **yes** | Long random secret (16+ chars). Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | no (7d) | Token lifetime |
| `GEMINI_API_KEY` | for scans | Google Gemini key |
| `GEMINI_MODEL` | for scans | Vision-capable model name |
| `GEMINI_TIMEOUT_MS` | no (45000) | Per-request timeout |
| `CLIENT_URL` | no | Allowed frontend origin(s), comma-separated |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | no | Cloud image storage; local disk is used when empty |
| `WEATHER_API_KEY` | no | OpenWeatherMap key; `/api/weather` returns 503 without it |
| `MAX_IMAGE_SIZE_MB` | no (5) | Upload size limit |
| `MAX_SCANS_PER_DAY` | no (50) | Per-user daily scan cap (protects Gemini quota) |
| `PUBLIC_URL` | no | Base URL used in links to locally stored images |

## API documentation

All responses use `{ "success": boolean, "message": string, "data": ..., "meta"?: ... }`. Errors use `{ "success": false, "message": string, "errors"?: [...] }`. Send `Authorization: Bearer <token>` on protected routes.

### Auth
| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/register` | `{ name, email, password, phone?, preferredLanguage? }` → `201 { user, token }` |
| POST | `/api/auth/login` | `{ email, password }` → `{ user, token }` |
| GET | `/api/auth/me` | current user |
| PUT | `/api/auth/profile` | `{ name?, phone?, preferredLanguage?, currentPassword?, newPassword? }` |

### Farms (owner or admin)
| Method | Path | Notes |
|---|---|---|
| POST | `/api/farms` | create |
| GET | `/api/farms?page&limit&search` | own farms (admin: all, `ownerId` filter) |
| GET / PUT / DELETE | `/api/farms/:id` | `403` if the farm belongs to someone else |

### Scans
| Method | Path | Notes |
|---|---|---|
| POST | `/api/scans/predict` | `multipart/form-data`: `image` (file), `farmId`, `cropName?`, `language?` |
| GET | `/api/scans/history` | `page, limit, crop, disease, farmId, healthy, from, to, sort=newest\|oldest` (admin: `userId`, `all=true`) |
| GET | `/api/scans/:id` | full record |
| DELETE | `/api/scans/:id` | also removes the stored image and its feedback |
| GET | `/api/scans/compare/:id1/:id2` | both scans + diff (severity trend, symptoms added/removed, confidence change) |

`POST /api/scans/predict` success (`201`):

```json
{
  "success": true,
  "message": "Crop analysis completed",
  "data": {
    "scanId": "...", "cropName": "Tomato", "diseaseName": "Early Blight",
    "confidenceScore": 89, "severity": "moderate",
    "symptoms": [], "prevention": [], "organicTreatment": [], "chemicalTreatment": [],
    "plantImage": "https://...", "disclaimer": "..."
  }
}
```

If the image is not a plant, the API answers `422` with `data.isPlant = false` and **saves nothing**. Other AI failures: `429` (Gemini rate limit), `504` (timeout), `502` (service/response problem), `503` (Gemini not configured). Gemini errors are logged on the server and summarized safely for the client.

### Dashboard, feedback, advisories, weather
| Method | Path | Notes |
|---|---|---|
| GET | `/api/dashboard/user` | totals, most scanned crop, recent scans, disease distribution, 6-month trend |
| GET | `/api/dashboard/admin` | admin only: users, farms, scans, recent users, distribution, monthly analytics, crop stats, feedback summary |
| POST | `/api/feedback` | `{ scanId, rating 1-5, isPredictionCorrect, comment? }` (one per user per scan; resubmitting updates it) |
| GET | `/api/feedback/my` | own feedback |
| GET | `/api/feedback` | admin: all feedback |
| GET | `/api/advisories` | filter by `crop, disease, language` |
| POST / PUT / DELETE | `/api/advisories[/:id]` | admin only |
| GET | `/api/weather?city=Pune` or `?lat=..&lon=..` | temperature, humidity, rainfall, condition, risk indicators |
| GET | `/api/health` | status (public) |

## Testing with Postman

1. Start MongoDB and the API (`npm run dev`). Run `npm run seed:admin` once.
2. Postman → **Import** → `backend/postman/AgriVision-AI.postman_collection.json`.
3. Run the folders in order (or use the Collection Runner for everything except the two image steps). Tokens and ids (`token`, `adminToken`, `otherToken`, `farmId`, `scanId`) are saved automatically; each request has assertions for its expected status code.
4. In **3. Scans**, open *Predict – upload leaf image* → Body → `image` → choose a leaf photo. Do the same for the second predict request (for compare). Requires a working `GEMINI_API_KEY`.

| Case | Request | Expected |
|---|---|---|
| Register / Login / Profile | folder 1 | 201 / 200 / 200 |
| Create + list farms | folder 2 | 201 / 200 |
| Upload leaf image + prediction | folder 3 | 201 with disease fields |
| History, details, compare | folder 3 | 200 |
| Feedback, dashboards | folders 4–5 | 200/201 |
| Authorization failures | folder 7: other user's farm/scan, farmer on admin route | 403 |
| Invalid JWT / no token | folder 7 | 401 |
| Invalid image / no image | folder 7 | 400 |
| Not-a-plant photo (e.g. a car) | predict with that photo | 422, nothing saved |
| MongoDB connection failure | set a wrong `MONGODB_URI` and start | server logs `MongoDB connection failed` and exits |
| Gemini API failure | set a wrong `GEMINI_API_KEY` | predict returns 502 with a safe message (details only in server log) |
| Gemini not configured | leave the key empty | predict returns 503 |

## Security notes

- Passwords hashed with bcrypt (cost 12); hashes are `select: false` and stripped from JSON.
- JWT verified on every protected route; roles checked server-side; public sign-up can never create an admin.
- Ownership checks on farms, scans and feedback (`403` for other users' data; admins can read all where appropriate).
- Zod validates bodies and query strings (strings only, so `?crop[$ne]=x` style operator injection is rejected); route ids are checked as ObjectIds; user text used in regex searches is escaped.
- Uploads: size limit, MIME allow-list **and** magic-byte check of the real file type, kept in memory, stored under random names.
- Helmet, CORS allow-list from `CLIENT_URL`, global rate limit (300/15 min), auth limit (20/15 min), per-user scan limit (10/min) plus a daily cap.
- Gemini output is parsed defensively, validated with a schema, trimmed and normalized before saving; the model is never trusted blindly and the API key never leaves the server.
- Errors go through one handler: no stack traces or internals in production.
- `.env` is git-ignored. **Do not commit real keys.** Rotate any key that was shared.

## Notes and limitations

- The code was syntax-checked and its imports verified, but it has **not been run against a live MongoDB or Gemini key** in the environment where it was written. Run the Postman collection once against your setup to confirm.
- Deleting a farm keeps its scans (history is preserved); their farm reference simply no longer resolves.
- Weather uses OpenWeatherMap's current-weather endpoint; risk indicators are general stress hints, not disease diagnoses.
=======
```

### 3. Configure environment variables

Create a `.env` file inside `backend/` using `.env.example` as a template:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/agrivision_ai

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model

CLIENT_URL=http://localhost:5173

# Optional Cloudinary configuration
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional weather API key
WEATHER_API_KEY=
```

**Never commit your `.env` file or API keys to GitHub.** Use a currently supported Gemini model that accepts image input, and confirm model availability in the official documentation.

### 4. Start MongoDB

If using local MongoDB, ensure the MongoDB service is running.

The default local connection string is:

```text
mongodb://127.0.0.1:27017/agrivision_ai
```

If using MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

### 5. Run the backend

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The API should be available at:

```text
http://localhost:5000
```

If your implementation uses a health endpoint, test it at:

```text
http://localhost:5000/api/health
```

## 🔌 API Endpoints

> These are planned API routes. Actual routes may vary depending on the implementation.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get authenticated profile |
| PUT | `/api/auth/profile` | Update profile |

### Farms

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/farms` | Create farm |
| GET | `/api/farms` | List user's farms |
| GET | `/api/farms/:id` | Get farm details |
| PUT | `/api/farms/:id` | Update farm |
| DELETE | `/api/farms/:id` | Delete farm |

### Crop Scans

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/scans/predict` | Upload image and request AI analysis |
| GET | `/api/scans/history` | List scan history |
| GET | `/api/scans/:id` | Get scan details |
| DELETE | `/api/scans/:id` | Delete a scan |
| GET | `/api/scans/compare/:id1/:id2` | Compare two scans (if implemented) |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/user` | Farmer dashboard data |
| GET | `/api/dashboard/admin` | Admin analytics |

### Advisory and Feedback

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/advisories` | Retrieve advisory information |
| POST | `/api/feedback` | Submit scan feedback |
| GET | `/api/feedback/my` | Retrieve user's feedback |

### Weather (Optional)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/weather` | Retrieve weather and contextual indicators |

## 🧠 Gemini Image Analysis Flow

1. The authenticated user uploads a plant image.
2. The Express API validates the file and farm ownership.
3. The backend sends the image and analysis instructions to Gemini.
4. Gemini returns a structured response.
5. The backend validates the response and stores the scan record.
6. The frontend displays the assessment and guidance.

The Gemini API key must remain on the server and must never be sent to the frontend.

## 🗃️ Data Models

The application may include the following MongoDB collections:

- **Users:** Account details, password hash, role and language preference
- **Farms:** Owner, location, area, soil, irrigation and crops
- **Scans:** Image reference, crop, AI assessment, symptoms, guidance and timestamp
- **Feedback:** User feedback linked to a scan
- **Advisories:** Curated or generated advisory content

## 🧪 Testing

Use Postman or another API client to test:

- Registration and login
- Authentication and protected routes
- Farm CRUD operations
- Image upload validation
- Gemini analysis
- Scan history and scan ownership
- Feedback submission
- Dashboard aggregation
- Invalid tokens and unauthorized requests
- Gemini/API failures and rate limits
- MongoDB connection errors

## 🔒 Security Notes

- Store secrets in environment variables.
- Hash passwords with bcrypt.
- Protect private routes with JWT.
- Validate request bodies and query parameters.
- Restrict image file types and file sizes.
- Apply rate limits to authentication and AI analysis endpoints.
- Check ownership before accessing or modifying farms and scans.
- Avoid exposing internal error messages or secrets.
- Treat AI output as untrusted and validate its structure.
- Do not present AI predictions as guaranteed diagnoses.

## 📈 Evaluation (Academic Project)

The project can be evaluated using:

- **Functional testing:** Authentication, farm management, scans, history and feedback
- **API performance:** Response time, throughput and error rate
- **Usability:** Task completion and user feedback
- **AI assessment:** Expert-reviewed sample cases, consistency and limitations
- **Security:** Authorization, validation, rate limiting and upload handling

Because Gemini is a general-purpose multimodal model, report evaluation results based on a documented test dataset and methodology rather than assuming model accuracy.

## 🗺️ Future Enhancements

- Regional languages and voice-based assistance
- Weather-based risk notifications
- Expert/agronomist consultation
- Offline-friendly progressive web app
- Crop-specific seasonal advisory
- Model comparison with a custom trained CNN or transfer-learning model
- Notifications and reminders
- Mobile application

## 👨‍💻 Developer

**AgriVision AI** — MCA Final-Year Project

Developed as an AI-assisted agriculture decision-support platform using web technologies and multimodal AI.

## 📄 License

Choose and add an appropriate license before publicly distributing this repository.

---

🌱 **AgriVision AI — Smarter crop-health insights for better farming decisions.**
>>>>>>> 3e337d90b62f1140eb4531f627094d4f34d85d41
