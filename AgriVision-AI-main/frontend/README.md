# AgriVision AI – React Frontend

Frontend-only recreation of the AgriVision AI crop disease detection site (Vite + React 18 + React Router 6).
All data is static demo data; there is no backend.

## Run

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Routes

| Path         | Screen                              |
|--------------|-------------------------------------|
| `/`          | Landing page                        |
| `/dashboard` | User dashboard                      |
| `/scan`      | Scan Crop (upload + farm/crop pick) |
| `/result`    | Prediction Result (tabs)            |
| `/history`   | Scan History (filterable table)     |
| `/admin`     | Admin Dashboard                     |

Sidebar links to pages not built yet (My Farms, Advisory, Weather, Feedback, admin sub-pages) do nothing for now.

## Images

The farmer photo and leaf photos are cropped from the original design screenshot:

- `public/hero.jpg` is the landing hero (farmer with tablet).
- `public/images/` holds the leaf photos used on the dashboard, result page and scan history.
- They are low resolution (cropped from a 1536px screenshot), so swap in full-size originals with the same file names for a sharper result.
- An image uploaded on the Scan page replaces the leaf on the result page.

## Structure

```
src/
  App.jsx, main.jsx, styles.css
  components/  Logo, Sidebar, Topbar, LeafImage, Charts (line, bar, donut as plain SVG)
  pages/       Landing, Dashboard, ScanCrop, PredictionResult, ScanHistory, AdminDashboard
```

## Connecting a backend later

- `ScanCrop.jsx` → `analyze()` is where you would POST the image and navigate with the response.
- `PredictionResult.jsx` → replace the static `TABS` object and the hard-coded disease/confidence with API data.
- `ScanHistory.jsx` → replace `ROWS` with a fetch.
