import "./style.pcss";

type WeatherData = {
  weather: Array<{ id: number; main: string; description: string }>;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  wind?: { speed?: number; deg?: number };
  visibility?: number;
  name?: string;
  sys?: { country?: string };
};

type ForecastData = {
  list: Array<{
    dt: number;
    main: {
      temp_min: number;
      temp_max: number;
    };
    weather?: Array<{ id: number; description: string }>;
  }>;
};

type OutlookDay = {
  day: string;
  icon: string;
  high: number;
  low: number;
};

type TabName = "home" | "search" | "map" | "settings";

type TempUnit = "c" | "f";
type WindUnit = "kmh" | "mph";
type MapLayer = "temp" | "rain" | "wind";

type AppSettings = {
  tempUnit: TempUnit;
  windUnit: WindUnit;
  darkMode: boolean;
  glassEffect: boolean;
  severeAlerts: boolean;
  dailyForecast: boolean;
};

type RecentSearch = {
  city: string;
  timestamp: number;
};

type Query = {
  q?: string;
  lat?: number;
  lon?: number;
};

type AppState = {
  activeTab: TabName;
  mapLayer: MapLayer;
  currentQuery: Query;
  isLoading: boolean;
  settings: AppSettings;
  recentSearches: RecentSearch[];
  lastWeather: WeatherData | null;
  lastForecast: ForecastData | null;
};

const BACKEND_WEATHER_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000/api/weather";
const FORECAST_URL = BACKEND_WEATHER_URL.replace(/\/weather(\?|$)/, "/forecast$1");
const STORAGE_KEY = "weather-app-store-v1";
const DEFAULT_QUERY: Query = { lat: 51.5072, lon: -0.1276 };

const DEFAULT_SETTINGS: AppSettings = {
  tempUnit: "c",
  windUnit: "kmh",
  darkMode: true,
  glassEffect: true,
  severeAlerts: true,
  dailyForecast: false
};

const POPULAR_CITIES = ["New York", "Tokyo", "Paris", "Sydney"];
const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("App root not found");
}

app.innerHTML = `
  <div class="mobile-root min-h-screen text-slate-100">
    <div class="mobile-atmosphere"></div>

    <main class="relative mx-auto w-full max-w-[430px] px-4 pb-28 pt-4">
      <div id="statusBanner" class="hidden rounded-2xl border border-sky-200/25 bg-sky-500/15 px-3 py-2 text-sm text-sky-100"></div>

      <section id="screen-home" class="space-y-5">
        <header class="top-row">
          <h1 id="cityNameHome" class="location-title">📍 London, UK</h1>
          <div class="avatar">👤</div>
        </header>

        <article class="hero-panel text-center">
          <p id="currentConditionIcon" class="hero-icon">⛅</p>
          <p id="currentTemp" class="hero-temp">22<span class="hero-unit">°C</span></p>
          <p id="weatherMain" class="hero-main">PARTLY CLOUDY</p>
          <div class="hero-range">
            <span id="highTemp">H: 26°</span>
            <span id="lowTemp">L: 18°</span>
          </div>
        </article>

        <section class="metrics-grid">
          <article class="metric-card">
            <p class="metric-icon">💧</p>
            <p class="metric-label">HUMIDITY</p>
            <p id="humidityValue" class="metric-value">65%</p>
          </article>
          <article class="metric-card">
            <p class="metric-icon">🌬</p>
            <p class="metric-label">WIND</p>
            <p id="windValue" class="metric-value">12 km/h</p>
          </article>
          <article class="metric-card">
            <p class="metric-icon">☀</p>
            <p class="metric-label">UV INDEX</p>
            <p id="uvIndex" class="metric-value">Mid</p>
          </article>
          <article class="metric-card">
            <p class="metric-icon">🌡</p>
            <p class="metric-label">FEELS LIKE</p>
            <p id="feelsLikeHome" class="metric-value">20°C</p>
          </article>
        </section>

        <section>
          <div class="section-head">
            <h2>HOURLY FORECAST</h2>
          </div>
          <div class="hourly-row soft-scrollbar">
            <article class="hour-card active">
              <p>Now</p>
              <p id="nowIcon" class="hour-icon">⛅</p>
              <p id="nowTemp" class="hour-temp">22°</p>
            </article>
            <article class="hour-card"><p>2 PM</p><p class="hour-icon">☀</p><p class="hour-temp">24°</p></article>
            <article class="hour-card"><p>3 PM</p><p class="hour-icon">☀</p><p class="hour-temp">25°</p></article>
            <article class="hour-card"><p>4 PM</p><p class="hour-icon">☁</p><p class="hour-temp">23°</p></article>
          </div>
        </section>

        <section class="outlook-panel">
          <h3>7-DAY OUTLOOK</h3>
          <div id="homeOutlookList" class="outlook-list"></div>
        </section>
      </section>

      <section id="screen-search" class="hidden space-y-5">
        <header class="top-row">
          <h1 id="cityNameSearch" class="location-title">📍 London, UK</h1>
          <div class="avatar">👤</div>
        </header>

        <div class="search-pill">
          <input id="searchInput" type="text" placeholder="Search for a city..." />
          <button id="searchButton" type="button">Search</button>
        </div>

        <section>
          <div class="section-head">
            <h2>Recent Searches</h2>
            <button id="clearRecent" type="button" class="link-btn">CLEAR ALL</button>
          </div>
          <div id="recentSearchList" class="stack">
            <article class="search-card"><span>LAST VIEWED</span><strong>Berlin</strong><em>14°</em></article>
          </div>
        </section>

        <section>
          <h2 class="section-title">Popular Cities</h2>
          <div class="city-grid">
            <article class="city-tile city-1" data-city="New York"><strong>New York</strong><span>Stormy</span><em>18°</em></article>
            <article class="city-tile city-2" data-city="Tokyo"><strong>Tokyo</strong><span>Light Snow</span><em>4°</em></article>
            <article class="city-tile city-3" data-city="Paris"><strong>Paris</strong><span>Clear Sky</span><em>22°</em></article>
            <article class="city-tile city-4" data-city="Sydney"><strong>Sydney</strong><span>Partly Cloudy</span><em>25°</em></article>
          </div>
        </section>
      </section>

      <section id="screen-map" class="hidden space-y-5">
        <header class="top-row">
          <h1 id="cityNameMap" class="location-title">📍 London, UK</h1>
          <div class="avatar">👤</div>
        </header>

        <article class="map-card-xl">
          <div class="search-overlay">
            <span>🔍</span>
            <input id="mapSearchInput" type="text" placeholder="Search for a city..." />
            <button id="mapSearchButton" type="button">GO</button>
          </div>

          <div class="map-canvas"></div>

          <div class="map-chip map-temp" id="mapTempChip">22° ☁</div>

          <div class="map-right-controls">
            <button id="layer-temp" data-layer="temp" class="active">TEMP</button>
            <button id="layer-rain" data-layer="rain">RAIN</button>
            <button id="layer-wind" data-layer="wind">WIND</button>
          </div>

          <article class="live-card">
            <p class="live-kicker">LIVE ATMOSPHERIC DATA</p>
            <div class="live-top">
              <div>
                <h3 id="mapCity">London</h3>
                <p id="mapSummary">Partly Cloudy</p>
                <p id="mapFeels">Feels like 24°C</p>
              </div>
              <strong id="mapTemp">22°</strong>
            </div>
            <div class="live-stats">
              <div><span>PRECIPITATION</span><b id="mapPrecip">12%</b></div>
              <div><span>UV INDEX</span><b id="mapUv">4</b></div>
              <div><span>VISIBILITY</span><b id="mapVis">10 km</b></div>
            </div>
          </article>
        </article>
      </section>

      <section id="screen-settings" class="hidden space-y-5">
        <header class="top-row">
          <h1 class="location-title">⚙ Settings</h1>
          <div class="avatar">👤</div>
        </header>

        <article class="setting-card profile">
          <div class="avatar big">👤</div>
          <div>
            <strong>Alex Sterling</strong>
            <p>PREMIUM MEMBER</p>
          </div>
        </article>

        <article class="setting-card">
          <h3>Measurement Units</h3>
          <div class="row">
            <span>Temperature</span>
            <div class="chip-group"><button id="unit-celsius" class="chip active">Celsius</button><button id="unit-fahrenheit" class="chip">Fahrenheit</button></div>
          </div>
          <div class="row">
            <span>Wind Speed</span>
            <div class="chip-group"><button id="wind-kmh" class="chip active">km/h</button><button id="wind-mph" class="chip">mph</button></div>
          </div>
        </article>

        <article class="setting-card">
          <h3>Appearance</h3>
          <div class="row"><span>Dark Mode</span><button id="toggle-dark-mode" class="toggle on"></button></div>
          <div class="row"><span>Glassmorphism Effect</span><button id="toggle-glass" class="toggle on"></button></div>
        </article>

        <article class="setting-card">
          <h3>Notifications</h3>
          <div class="row"><span>Severe Weather Alerts</span><button id="toggle-alerts" class="toggle on"></button></div>
          <div class="row"><span>Daily Forecast</span><button id="toggle-daily" class="toggle"></button></div>
        </article>
      </section>
    </main>

    <nav class="bottom-nav">
      <button id="tab-home" class="tab-btn active" type="button"><span>⌂</span><small>HOME</small></button>
      <button id="tab-search" class="tab-btn" type="button"><span>⌕</span><small>SEARCH</small></button>
      <button id="tab-map" class="tab-btn" type="button"><span>🗺</span><small>MAP</small></button>
      <button id="tab-settings" class="tab-btn" type="button"><span>⚙</span><small>SETTINGS</small></button>
    </nav>
  </div>
`;

const ui = {
  statusBanner: document.getElementById("statusBanner") as HTMLDivElement,
  cityNameHome: document.getElementById("cityNameHome") as HTMLHeadingElement,
  cityNameSearch: document.getElementById("cityNameSearch") as HTMLHeadingElement,
  cityNameMap: document.getElementById("cityNameMap") as HTMLHeadingElement,
  currentConditionIcon: document.getElementById("currentConditionIcon") as HTMLParagraphElement,
  currentTemp: document.getElementById("currentTemp") as HTMLParagraphElement,
  weatherMain: document.getElementById("weatherMain") as HTMLParagraphElement,
  highTemp: document.getElementById("highTemp") as HTMLParagraphElement,
  lowTemp: document.getElementById("lowTemp") as HTMLParagraphElement,
  humidityValue: document.getElementById("humidityValue") as HTMLParagraphElement,
  windValue: document.getElementById("windValue") as HTMLParagraphElement,
  uvIndex: document.getElementById("uvIndex") as HTMLParagraphElement,
  feelsLikeHome: document.getElementById("feelsLikeHome") as HTMLParagraphElement,
  nowIcon: document.getElementById("nowIcon") as HTMLParagraphElement,
  nowTemp: document.getElementById("nowTemp") as HTMLParagraphElement,
  homeOutlookList: document.getElementById("homeOutlookList") as HTMLDivElement,
  recentSearchList: document.getElementById("recentSearchList") as HTMLDivElement,
  clearRecent: document.getElementById("clearRecent") as HTMLButtonElement,
  searchInput: document.getElementById("searchInput") as HTMLInputElement,
  searchButton: document.getElementById("searchButton") as HTMLButtonElement,
  mapSearchInput: document.getElementById("mapSearchInput") as HTMLInputElement,
  mapSearchButton: document.getElementById("mapSearchButton") as HTMLButtonElement,
  mapTempChip: document.getElementById("mapTempChip") as HTMLDivElement,
  mapCity: document.getElementById("mapCity") as HTMLHeadingElement,
  mapSummary: document.getElementById("mapSummary") as HTMLParagraphElement,
  mapFeels: document.getElementById("mapFeels") as HTMLParagraphElement,
  mapTemp: document.getElementById("mapTemp") as HTMLElement,
  mapPrecip: document.getElementById("mapPrecip") as HTMLElement,
  mapUv: document.getElementById("mapUv") as HTMLElement,
  mapVis: document.getElementById("mapVis") as HTMLElement,
  screenHome: document.getElementById("screen-home") as HTMLElement,
  screenSearch: document.getElementById("screen-search") as HTMLElement,
  screenMap: document.getElementById("screen-map") as HTMLElement,
  screenSettings: document.getElementById("screen-settings") as HTMLElement,
  unitCelsius: document.getElementById("unit-celsius") as HTMLButtonElement,
  unitFahrenheit: document.getElementById("unit-fahrenheit") as HTMLButtonElement,
  windKmh: document.getElementById("wind-kmh") as HTMLButtonElement,
  windMph: document.getElementById("wind-mph") as HTMLButtonElement,
  toggleDarkMode: document.getElementById("toggle-dark-mode") as HTMLButtonElement,
  toggleGlass: document.getElementById("toggle-glass") as HTMLButtonElement,
  toggleAlerts: document.getElementById("toggle-alerts") as HTMLButtonElement,
  toggleDaily: document.getElementById("toggle-daily") as HTMLButtonElement,
  mapLayerTemp: document.getElementById("layer-temp") as HTMLButtonElement,
  mapLayerRain: document.getElementById("layer-rain") as HTMLButtonElement,
  mapLayerWind: document.getElementById("layer-wind") as HTMLButtonElement,
  cityTiles: Array.from(document.querySelectorAll<HTMLElement>(".city-tile[data-city]")),
  tabHome: document.getElementById("tab-home") as HTMLButtonElement,
  tabSearch: document.getElementById("tab-search") as HTMLButtonElement,
  tabMap: document.getElementById("tab-map") as HTMLButtonElement,
  tabSettings: document.getElementById("tab-settings") as HTMLButtonElement
};

const state: AppState = {
  activeTab: "home",
  mapLayer: "temp",
  currentQuery: { ...DEFAULT_QUERY },
  isLoading: false,
  settings: loadPersisted().settings,
  recentSearches: loadPersisted().recentSearches,
  lastWeather: null,
  lastForecast: null
};

function loadPersisted(): Pick<AppState, "settings" | "recentSearches"> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { settings: { ...DEFAULT_SETTINGS }, recentSearches: [] };
    }

    const parsed = JSON.parse(raw) as { settings?: Partial<AppSettings>; recentSearches?: RecentSearch[] };
    const normalizedRecent = (parsed.recentSearches ?? [])
      .filter((entry) => typeof entry.city === "string" && typeof entry.timestamp === "number")
      .slice(0, 6);

    return {
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {})
      },
      recentSearches: normalizedRecent
    };
  } catch {
    return { settings: { ...DEFAULT_SETTINGS }, recentSearches: [] };
  }
}

function persistState(): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      settings: state.settings,
      recentSearches: state.recentSearches
    })
  );
}

function toCelsius(value: number): number {
  return value;
}

function toFahrenheit(celsius: number): number {
  return celsius * (9 / 5) + 32;
}

function formatTemp(celsius: number, withUnit = true): string {
  const rounded = Math.round(state.settings.tempUnit === "c" ? celsius : toFahrenheit(celsius));
  if (!withUnit) return `${rounded}°`;
  return `${rounded}°${state.settings.tempUnit === "c" ? "C" : "F"}`;
}

function pickConditionIcon(weatherId: number): string {
  if (weatherId >= 200 && weatherId <= 232) return "⛈";
  if (weatherId >= 300 && weatherId <= 531) return "🌧";
  if (weatherId >= 600 && weatherId <= 622) return "❄";
  if (weatherId >= 701 && weatherId <= 781) return "🌬";
  if (weatherId === 800) return "☀";
  if (weatherId === 801) return "⛅";
  return "☁";
}

function uvStatus(humidity: number): string {
  if (humidity >= 75) return "Low";
  if (humidity >= 45) return "Mid";
  return "High";
}

function formatWind(speedInMetersPerSecond = 0): string {
  if (state.settings.windUnit === "mph") {
    return `${Math.round(speedInMetersPerSecond * 2.236936)} mph`;
  }
  return `${Math.round(speedInMetersPerSecond * 3.6)} km/h`;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function relativeTimeLabel(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}M AGO`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}H AGO`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "YESTERDAY";
  return `${days}D AGO`;
}

function showStatus(message: string, variant: "info" | "error" = "info"): void {
  ui.statusBanner.textContent = message;
  ui.statusBanner.classList.remove("hidden", "bg-red-500/15", "border-red-200/25", "text-red-100");

  if (variant === "error") {
    ui.statusBanner.classList.add("bg-red-500/15", "border-red-200/25", "text-red-100");
  }
}

function hideStatus(): void {
  ui.statusBanner.classList.add("hidden");
}

function setLoading(isLoading: boolean): void {
  state.isLoading = isLoading;
  ui.searchButton.disabled = isLoading;
  ui.mapSearchButton.disabled = isLoading;
  ui.searchButton.textContent = isLoading ? "Loading..." : "Search";
  ui.mapSearchButton.textContent = isLoading ? "..." : "GO";
}

function pushRecentSearch(city: string): void {
  const normalizedCity = city.trim();
  if (!normalizedCity) return;

  state.recentSearches = [
    { city: normalizedCity, timestamp: Date.now() },
    ...state.recentSearches.filter((entry) => entry.city.toLowerCase() !== normalizedCity.toLowerCase())
  ].slice(0, 6);

  persistState();
  renderRecentSearches();
}

function renderRecentSearches(): void {
  if (state.recentSearches.length === 0) {
    ui.recentSearchList.innerHTML =
      '<article class="search-card"><span>NO HISTORY</span><strong>Search a city to begin</strong><em>-</em></article>';
    return;
  }

  ui.recentSearchList.innerHTML = state.recentSearches
    .map((entry, index) => {
      const weather = state.lastWeather;
      const temp = weather ? formatTemp(weather.main.temp, false) : "--";
      const label = index === 0 ? "LAST VIEWED" : relativeTimeLabel(entry.timestamp);
      return `<article class="search-card recent-item" data-city="${escapeHtml(entry.city)}"><span>${label}</span><strong>${escapeHtml(entry.city)}</strong><em>${temp}</em></article>`;
    })
    .join("");

  const items = Array.from(ui.recentSearchList.querySelectorAll<HTMLElement>(".recent-item[data-city]"));
  for (const item of items) {
    item.addEventListener("click", () => {
      const city = item.dataset.city;
      if (!city) return;
      ui.searchInput.value = city;
      void handleSearch(city);
    });
  }
}

function renderOutlook(days: OutlookDay[]): void {
  ui.homeOutlookList.innerHTML = days
    .map(
      (d) =>
        `<article class="outlook-row"><span>${d.day}</span><em>${d.icon}</em><strong>${d.high}°</strong><small>${d.low}°</small></article>`
    )
    .join("");
}

function buildOutlookFromForecast(data: ForecastData): OutlookDay[] {
  const byDay = new Map<string, { min: number; max: number; icon: string }>();

  for (const item of data.list ?? []) {
    const day = new Date(item.dt * 1000).toLocaleDateString("en-CA");
    const min = toCelsius(item.main?.temp_min ?? 0);
    const max = toCelsius(item.main?.temp_max ?? 0);
    const icon = pickConditionIcon(item.weather?.[0]?.id ?? 801);
    const existing = byDay.get(day);

    if (!existing) {
      byDay.set(day, { min, max, icon });
      continue;
    }

    existing.min = Math.min(existing.min, min);
    existing.max = Math.max(existing.max, max);
  }

  return Array.from(byDay.entries())
    .slice(0, 5)
    .map(([day, v], i) => ({
      day: i === 0 ? "Tomorrow" : new Date(day).toLocaleDateString("en-US", { weekday: "long" }),
      icon: v.icon,
      high: state.settings.tempUnit === "c" ? Math.round(v.max) : Math.round(toFahrenheit(v.max)),
      low: state.settings.tempUnit === "c" ? Math.round(v.min) : Math.round(toFahrenheit(v.min))
    }));
}

    async function requestWeather(query: Query): Promise<WeatherData> {
  const params = new URLSearchParams();
  if (query.q?.trim()) params.set("q", query.q.trim());
  if (typeof query.lat === "number" && typeof query.lon === "number") {
    params.set("lat", String(query.lat));
    params.set("lon", String(query.lon));
  }

  const response = await fetch(`${BACKEND_WEATHER_URL}?${params.toString()}`);
  const data = (await response.json()) as { message?: string } & WeatherData;
  if (!response.ok) throw new Error(data.message || "Unable to load weather");
  return data as WeatherData;
}

async function requestForecast(query: Query): Promise<ForecastData> {
  const params = new URLSearchParams();
  if (query.q?.trim()) params.set("q", query.q.trim());
  if (typeof query.lat === "number" && typeof query.lon === "number") {
    params.set("lat", String(query.lat));
    params.set("lon", String(query.lon));
  }

  const response = await fetch(`${FORECAST_URL}?${params.toString()}`);
  const data = (await response.json()) as { message?: string } & ForecastData;
  if (!response.ok) throw new Error(data.message || "Unable to load forecast");
  return data as ForecastData;
}

function applyMapLayerValues(weather: WeatherData): void {
  if (state.mapLayer === "temp") {
    ui.mapTempChip.textContent = `${formatTemp(weather.main.temp, false)} ${pickConditionIcon(weather.weather?.[0]?.id ?? 801)}`;
    return;
  }

  if (state.mapLayer === "rain") {
    ui.mapTempChip.textContent = `Rain ${Math.max(5, 100 - weather.main.humidity)}%`;
    return;
  }

  ui.mapTempChip.textContent = formatWind(weather.wind?.speed ?? 0);
}

function syncSettingsUI(): void {
  ui.unitCelsius.classList.toggle("active", state.settings.tempUnit === "c");
  ui.unitFahrenheit.classList.toggle("active", state.settings.tempUnit === "f");
  ui.windKmh.classList.toggle("active", state.settings.windUnit === "kmh");
  ui.windMph.classList.toggle("active", state.settings.windUnit === "mph");

  ui.toggleDarkMode.classList.toggle("on", state.settings.darkMode);
  ui.toggleGlass.classList.toggle("on", state.settings.glassEffect);
  ui.toggleAlerts.classList.toggle("on", state.settings.severeAlerts);
  ui.toggleDaily.classList.toggle("on", state.settings.dailyForecast);

  ui.mapLayerTemp.classList.toggle("active", state.mapLayer === "temp");
  ui.mapLayerRain.classList.toggle("active", state.mapLayer === "rain");
  ui.mapLayerWind.classList.toggle("active", state.mapLayer === "wind");

  document.body.classList.toggle("glass-off", !state.settings.glassEffect);
}

function updateUI(weather: WeatherData, forecast: ForecastData): void {
  const w = weather.weather?.[0];
  if (!w || !weather.main) return;

  const city = weather.name ?? "Unknown";
  const conditionIcon = pickConditionIcon(w.id);
  const visibilityKm = ((weather.visibility ?? 0) / 1000).toFixed(0);

  ui.cityNameHome.textContent = `📍 ${city}, ${weather.sys?.country ?? "UK"}`;
  ui.cityNameSearch.textContent = `📍 ${city}, ${weather.sys?.country ?? "UK"}`;
  ui.cityNameMap.textContent = `📍 ${city}, ${weather.sys?.country ?? "UK"}`;
  ui.searchInput.value = city;
  ui.mapSearchInput.value = city;

  ui.currentConditionIcon.textContent = conditionIcon;
  const tempValue = state.settings.tempUnit === "c" ? Math.round(weather.main.temp) : Math.round(toFahrenheit(weather.main.temp));
  const tempUnit = state.settings.tempUnit.toUpperCase();
  ui.currentTemp.innerHTML = `${tempValue}<span class="hero-unit">°${tempUnit}</span>`;
  ui.weatherMain.textContent = w.description.toUpperCase();
  ui.highTemp.textContent = `H: ${formatTemp(weather.main.temp_max, false)}`;
  ui.lowTemp.textContent = `L: ${formatTemp(weather.main.temp_min, false)}`;

  ui.humidityValue.textContent = `${weather.main.humidity}%`;
  ui.windValue.textContent = formatWind(weather.wind?.speed);
  ui.uvIndex.textContent = uvStatus(weather.main.humidity);
  ui.feelsLikeHome.textContent = formatTemp(weather.main.feels_like);

  ui.nowIcon.textContent = conditionIcon;
  ui.nowTemp.textContent = formatTemp(weather.main.temp, false);

  applyMapLayerValues(weather);
  ui.mapCity.textContent = city;
  ui.mapSummary.textContent = w.main;
  ui.mapFeels.textContent = `feels like ${formatTemp(weather.main.feels_like)}`;
  ui.mapTemp.textContent = formatTemp(weather.main.temp, false);
  ui.mapPrecip.textContent = `${Math.max(5, 100 - weather.main.humidity)}%`;
  ui.mapUv.textContent = weather.main.humidity >= 70 ? "2" : weather.main.humidity >= 45 ? "4" : "6";
  ui.mapVis.textContent = `${visibilityKm} km`;

  renderOutlook(buildOutlookFromForecast(forecast));
  renderRecentSearches();
}

function setActiveTab(tab: TabName): void {
  state.activeTab = tab;
  ui.screenHome.classList.toggle("hidden", tab !== "home");
  ui.screenSearch.classList.toggle("hidden", tab !== "search");
  ui.screenMap.classList.toggle("hidden", tab !== "map");
  ui.screenSettings.classList.toggle("hidden", tab !== "settings");

  ui.tabHome.classList.toggle("active", tab === "home");
  ui.tabSearch.classList.toggle("active", tab === "search");
  ui.tabMap.classList.toggle("active", tab === "map");
  ui.tabSettings.classList.toggle("active", tab === "settings");
}

async function loadWeather(query: Query): Promise<void> {
  state.currentQuery = { ...query };
  setLoading(true);
  showStatus("Syncing latest weather...");

  try {
    const [weather, forecast] = await Promise.all([requestWeather(query), requestForecast(query)]);
    state.lastWeather = weather;
    state.lastForecast = forecast;
    updateUI(weather, forecast);
    hideStatus();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load weather right now";
    showStatus(message, "error");
  } finally {
    setLoading(false);
  }
}

async function handleSearch(city: string): Promise<void> {
  const normalized = city.trim();
  if (!normalized) return;
  await loadWeather({ q: normalized });
  pushRecentSearch(normalized);
  setActiveTab("home");
}

function setMapLayer(layer: MapLayer): void {
  state.mapLayer = layer;
  syncSettingsUI();
  if (state.lastWeather) {
    applyMapLayerValues(state.lastWeather);
  }
}

function bindSettingsEvents(): void {
  ui.unitCelsius.addEventListener("click", () => {
    state.settings.tempUnit = "c";
    persistState();
    syncSettingsUI();
    if (state.lastWeather && state.lastForecast) {
      updateUI(state.lastWeather, state.lastForecast);
    }
  });

  ui.unitFahrenheit.addEventListener("click", () => {
    state.settings.tempUnit = "f";
    persistState();
    syncSettingsUI();
    if (state.lastWeather && state.lastForecast) {
      updateUI(state.lastWeather, state.lastForecast);
    }
  });

  ui.windKmh.addEventListener("click", () => {
    state.settings.windUnit = "kmh";
    persistState();
    syncSettingsUI();
    if (state.lastWeather && state.lastForecast) {
      updateUI(state.lastWeather, state.lastForecast);
    }
  });

  ui.windMph.addEventListener("click", () => {
    state.settings.windUnit = "mph";
    persistState();
    syncSettingsUI();
    if (state.lastWeather && state.lastForecast) {
      updateUI(state.lastWeather, state.lastForecast);
    }
  });

  ui.toggleDarkMode.addEventListener("click", () => {
    state.settings.darkMode = !state.settings.darkMode;
    persistState();
    syncSettingsUI();
  });

  ui.toggleGlass.addEventListener("click", () => {
    state.settings.glassEffect = !state.settings.glassEffect;
    persistState();
    syncSettingsUI();
  });

  ui.toggleAlerts.addEventListener("click", () => {
    state.settings.severeAlerts = !state.settings.severeAlerts;
    persistState();
    syncSettingsUI();
  });

  ui.toggleDaily.addEventListener("click", () => {
    state.settings.dailyForecast = !state.settings.dailyForecast;
    persistState();
    syncSettingsUI();
  });
}

function bindMainEvents(): void {
  ui.searchButton.addEventListener("click", () => {
    const city = ui.searchInput.value.trim();
    if (!city) return;
    void handleSearch(city);
  });

  ui.searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      ui.searchButton.click();
    }
  });

  ui.mapSearchButton.addEventListener("click", () => {
    const city = ui.mapSearchInput.value.trim();
    if (!city) return;
    void handleSearch(city);
  });

  ui.mapSearchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      ui.mapSearchButton.click();
    }
  });

  ui.clearRecent.addEventListener("click", () => {
    state.recentSearches = [];
    persistState();
    renderRecentSearches();
  });

  for (const tile of ui.cityTiles) {
    tile.addEventListener("click", () => {
      const city = tile.dataset.city;
      if (!city) return;
      void handleSearch(city);
    });
  }

  ui.mapLayerTemp.addEventListener("click", () => setMapLayer("temp"));
  ui.mapLayerRain.addEventListener("click", () => setMapLayer("rain"));
  ui.mapLayerWind.addEventListener("click", () => setMapLayer("wind"));

  ui.tabHome.addEventListener("click", () => setActiveTab("home"));
  ui.tabSearch.addEventListener("click", () => setActiveTab("search"));
  ui.tabMap.addEventListener("click", () => setActiveTab("map"));
  ui.tabSettings.addEventListener("click", () => setActiveTab("settings"));
}

async function loadPopularCities(): Promise<void> {
  const requests = POPULAR_CITIES.map(async (city) => {
    try {
      const weather = await requestWeather({ q: city });
      return { city, weather };
    } catch {
      return null;
    }
  });

  const resolved = await Promise.all(requests);
  for (const item of resolved) {
    if (!item) continue;
    const tile = ui.cityTiles.find((entry) => entry.dataset.city === item.city);
    if (!tile) continue;
    const tempElement = tile.querySelector("em");
    const descElement = tile.querySelector("span");
    if (tempElement) {
      tempElement.textContent = formatTemp(item.weather.main.temp, false);
    }
    if (descElement) {
      descElement.textContent = item.weather.weather[0]?.main ?? "Clear";
    }
  }
}

function getGeoPosition(): Promise<Query | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: Number(position.coords.latitude.toFixed(4)),
          lon: Number(position.coords.longitude.toFixed(4))
        });
      },
      () => resolve(null),
      {
        enableHighAccuracy: false,
        timeout: 4500,
        maximumAge: 15 * 60 * 1000
      }
    );
  });
}

async function bootstrap(): Promise<void> {
  setActiveTab("home");
  syncSettingsUI();
  renderRecentSearches();
  bindMainEvents();
  bindSettingsEvents();

  const geoQuery = await getGeoPosition();
  await loadWeather(geoQuery ?? DEFAULT_QUERY);
  void loadPopularCities();
}

void bootstrap();
