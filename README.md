# WeatherApp

<p align="center">
  <img alt="WeatherApp banner" src="https://img.shields.io/badge/WeatherApp-Live%20Weather%20Dashboard-0b2432?style=for-the-badge&logo=tailwindcss&logoColor=38bdf8" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.x-3178c6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img alt="Tailwind" src="https://img.shields.io/badge/TailwindCSS-3.4-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  <img alt="Express" src="https://img.shields.io/badge/Express-4.x-111827?style=for-the-badge&logo=express&logoColor=white" />
</p>

<p align="center">
  A modern weather dashboard built with a <b>TypeScript + Tailwind</b> frontend and an <b>Express backend proxy</b> for OpenWeather API calls.
</p>

## App Preview

<p align="center">
  <img alt="WeatherApp mobile preview" src="WeatherApp-master/frontend/public/app-preview.png" width="360" />
</p>

> For full project documentation, see `WeatherApp-master/README.md`.

---

## Features

- Modern, glass-style weather UI
- Responsive layout for desktop and mobile
- Search weather by city
- Current weather metrics:
  - Temperature, feels-like, high/low
  - Wind speed and direction
  - Humidity and visibility
- Backend API proxy to keep frontend clean and configurable
- Optional mock mode for API testing

---

## Tech Stack

### Frontend
- Vite
- TypeScript
- Tailwind CSS

### Backend
- Node.js
- Express
- dotenv

### Weather Source
- OpenWeather Current Weather API

---

## Project Structure

```text
WeatherApp/
├─ frontend/                  # TypeScript + Tailwind weather UI
│  ├─ src/
│  │  ├─ main.ts              # UI + weather fetching logic
│  │  └─ style.css            # Tailwind layers + utility styles
│  ├─ public/
│  │  └─ weather-bg.avif      # Background image
│  ├─ index.html
│  └─ package.json
├─ backend/                   # Express API proxy
│  ├─ server.js               # /api/weather endpoint
│  ├─ .env                    # Runtime API key (local only)
│  ├─ .env.example
│  └─ package.json
└─ README.md
```

---

## Quick Start

### 1) Backend setup

```bash
cd backend
npm install
```

Create `.env` file in `backend/`:

```env
OPEN_WEATHER_API_KEY=YOUR_OPENWEATHER_KEY
PORT=3000
```

Run backend:

```bash
npm start
```

Backend runs at:

```text
http://localhost:3000
```

---

### 2) Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

By default, frontend calls:

```text
http://localhost:3000/api/weather
```

To override backend URL, create `frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:3000/api/weather
```

---

## API Contract (Backend)

### GET `/api/weather`

Use either:

- `lat` + `lon`
- `q` (city string)

Examples:

```text
/api/weather?lat=27.7172&lon=85.3240
/api/weather?q=Kathmandu
```

### Optional Mock Mode

Use mock response without calling OpenWeather:

```text
/api/weather?mock=true
/api/weather?q=Tokyo&mock=true
```

---

## Available Scripts

### Frontend (`frontend/package.json`)

- `npm run dev` - Start dev server
- `npm run build` - Type-check and production build
- `npm run preview` - Preview built app

### Backend (`backend/package.json`)

- `npm start` - Start Express server

---

## Notes

- If OpenWeather returns `401 Invalid API key`, verify your API key and plan access.
- New OpenWeather keys may need time to activate.
- Keep your real API key in `backend/.env` only.

---

## Author

Built for the WeatherApp project by nivas4506.
