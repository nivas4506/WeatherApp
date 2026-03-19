require("dotenv").config();
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const OPEN_WEATHER_API_KEY = process.env.OPEN_WEATHER_API_KEY;
const OPEN_WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";
const OPEN_WEATHER_FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

const MOCK_WEATHER_DATA = {
  coord: {
    lon: 7.367,
    lat: 45.133
  },
  weather: [
    {
      id: 501,
      main: "Rain",
      description: "moderate rain",
      icon: "10d"
    }
  ],
  base: "stations",
  main: {
    temp: 284.2,
    feels_like: 282.93,
    temp_min: 283.06,
    temp_max: 286.82,
    pressure: 1021,
    humidity: 60,
    sea_level: 1021,
    grnd_level: 910
  },
  visibility: 10000,
  wind: {
    speed: 4.09,
    deg: 121,
    gust: 3.47
  },
  rain: {
    "1h": 2.73
  },
  clouds: {
    all: 83
  },
  dt: 1726660758,
  sys: {
    type: 1,
    id: 6736,
    country: "IT",
    sunrise: 1726636384,
    sunset: 1726680975
  },
  timezone: 7200,
  id: 3165523,
  name: "Province of Turin",
  cod: 200
};

function getMockWeatherResponse(queryCity) {
  const payload = JSON.parse(JSON.stringify(MOCK_WEATHER_DATA));
  if (queryCity) {
    payload.name = queryCity;
  }
  payload.source = "mock";
  return payload;
}

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET");
  next();
});

app.get("/api/weather", async (req, res) => {
  const { lat, lon, q, mock } = req.query;

  if (String(mock).toLowerCase() === "true") {
    return res.json(getMockWeatherResponse(q));
  }

  if (!OPEN_WEATHER_API_KEY) {
    return res.status(500).json({
      message: "Backend is missing OPEN_WEATHER_API_KEY. Add it in backend/.env and restart the server."
    });
  }

  if ((!lat || !lon) && !q) {
    return res.status(400).json({
      message: "Provide either lat+lon or q query parameters"
    });
  }

  try {
    const params = new URLSearchParams({
      appid: OPEN_WEATHER_API_KEY,
      units: "metric"
    });

    if (q) {
      params.set("q", String(q));
    } else {
      params.set("lat", String(lat));
      params.set("lon", String(lon));
    }

    const response = await fetch(`${OPEN_WEATHER_URL}?${params.toString()}`);
    const data = await response.json();

    if (!response.ok) {
      const isInvalidKey = response.status === 401;
      return res.status(response.status).json({
        message: isInvalidKey
          ? "Invalid OpenWeather API key in backend. Update OPEN_WEATHER_API_KEY in backend/.env."
          : (data.message || "Unable to fetch weather")
      });
    }

    return res.json(data);
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading weather"
    });
  }
});

app.get("/api/forecast", async (req, res) => {
  const { lat, lon, q, mock } = req.query;

  if (String(mock).toLowerCase() === "true") {
    const mockWeather = getMockWeatherResponse(q);
    const now = Date.now();
    const list = Array.from({ length: 5 }, (_, dayIndex) => {
      const dt = Math.floor((now + (dayIndex + 1) * 24 * 60 * 60 * 1000) / 1000);
      const tempBase = Number(mockWeather.main.temp) + (dayIndex % 2 === 0 ? 1.2 : -0.8);
      return {
        dt,
        main: {
          temp_min: tempBase - 2,
          temp_max: tempBase + 2
        },
        weather: mockWeather.weather
      };
    });

    return res.json({
      list,
      city: {
        name: mockWeather.name,
        country: mockWeather.sys?.country
      },
      source: "mock"
    });
  }

  if (!OPEN_WEATHER_API_KEY) {
    return res.status(500).json({
      message: "Backend is missing OPEN_WEATHER_API_KEY. Add it in backend/.env and restart the server."
    });
  }

  if ((!lat || !lon) && !q) {
    return res.status(400).json({
      message: "Provide either lat+lon or q query parameters"
    });
  }

  try {
    const params = new URLSearchParams({
      appid: OPEN_WEATHER_API_KEY,
      units: "metric"
    });

    if (q) {
      params.set("q", String(q));
    } else {
      params.set("lat", String(lat));
      params.set("lon", String(lon));
    }

    const response = await fetch(`${OPEN_WEATHER_FORECAST_URL}?${params.toString()}`);
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        message: data.message || "Unable to fetch forecast"
      });
    }

    return res.json(data);
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading forecast"
    });
  }
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Weather backend running on http://localhost:${PORT}`);
});
