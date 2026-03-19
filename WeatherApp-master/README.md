# WeatherApp

<p align="center">
  <img alt="WeatherApp badge" src="https://img.shields.io/badge/WeatherApp-Mobile%20Weather%20Experience-123c7a?style=for-the-badge" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Strict%20Mode-3178c6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8.x-646cff?style=for-the-badge&logo=vite&logoColor=white" />
  <img alt="Express" src="https://img.shields.io/badge/Express-Backend%20Proxy-111827?style=for-the-badge&logo=express&logoColor=white" />
</p>

<p align="center">
  Mobile-first weather app with a polished multi-screen UI (Home, Search, Map, Settings), live OpenWeather integration, and production-focused frontend logic.
</p>

## App Preview

<p align="center">
  <img alt="WeatherApp mobile preview" src="frontend/public/app-preview.png" width="360" />
</p>

## What Changed (Latest)

- Rebuilt frontend logic to be launch-ready while preserving the Stitch-style UI.
- Added robust state handling for weather data, app tab routing, and map layer mode.
- Added persistent user settings in localStorage:
  - Temperature unit (Celsius/Fahrenheit)
  - Wind unit (km/h or mph)
  - Appearance/notification toggles
- Added recent search history:
  - Click recent item to reload city
  - Clear all history action
- Added map screen logic:
  - Search from map input
  - Dynamic TEMP/RAIN/WIND layer chip updates
- Added resilient loading UX:
  - Loading state for search actions
  - Status/error banner for network/API failures
  - Geolocation-first boot, fallback to default coordinates

## Features

- Mobile-first weather UI with 4 app screens:
  - Home
  - Search
  - Map
  - Settings
- Live weather and forecast data from backend API proxy
- Search by city with keyboard Enter support
- 7-day outlook generated from forecast data
- Unit conversion across UI for temperature and wind
- Popular city quick actions
- Persistent user preferences and search history

## Tech Stack

### Frontend
- Vite
- TypeScript (strict)
- Tailwind CSS + PostCSS

### Backend
- Node.js
- Express
- dotenv

### External API
- OpenWeather Current Weather API
- OpenWeather 5-day / 3-hour Forecast API

## Project Structure

```text
WeatherApp-master/
├─ frontend/
│  ├─ src/
│  │  ├─ main.ts              # App UI + state + data + settings logic
│  │  ├─ style.pcss           # Tailwind + custom mobile UI styles
│  │  └─ style.css            # Placeholder file
│  ├─ public/
│  │  ├─ app-preview.png      # README app screenshot
│  │  └─ weather-bg.avif
│  ├─ index.html
│  └─ package.json
├─ backend/
│  ├─ server.js               # /api/weather and /api/forecast proxy endpoints
│  ├─ .env                    # OPEN_WEATHER_API_KEY, PORT
│  └─ package.json
└─ README.md
```

## Quick Start

### 1) Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
OPEN_WEATHER_API_KEY=YOUR_OPENWEATHER_KEY
PORT=3000
```

Run backend:

```bash
npm start
```

Backend URL:

```text
http://localhost:3000
```

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Optional `frontend/.env` override:

```env
VITE_BACKEND_URL=http://localhost:3000/api/weather
```

## Backend API

### GET `/api/weather`

Supported query styles:

- `q` (city name)
- `lat` + `lon`

Examples:

```text
/api/weather?q=London
/api/weather?lat=51.5072&lon=-0.1276
```

### GET `/api/forecast`

Supported query styles:

- `q` (city name)
- `lat` + `lon`

Examples:

```text
/api/forecast?q=London
/api/forecast?lat=51.5072&lon=-0.1276
```

### Mock Mode

Use mock data for development/testing:

```text
/api/weather?mock=true
/api/forecast?mock=true
```

## Scripts

### Frontend

- `npm run dev` - Start Vite dev server
- `npm run build` - Type-check and production build
- `npm run preview` - Preview production build

### Backend

- `npm start` - Start Express server

## Launch Notes

- `npm run build` is passing for frontend.
- Keep API keys only in backend `.env`.
- For App Store launch, this web app should be wrapped in a native shell (for example Capacitor) and then signed per platform requirements.
