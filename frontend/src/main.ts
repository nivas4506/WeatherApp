import "./style.css";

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
  source?: string;
};

const BACKEND_WEATHER_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000/api/weather";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) {
  throw new Error("App root not found");
}

app.innerHTML = `
  <div class="relative min-h-screen overflow-hidden bg-[url('/weather-bg.avif')] bg-cover bg-center bg-no-repeat">
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_14%_18%,rgba(255,170,90,0.34),transparent_40%),radial-gradient(circle_at_86%_74%,rgba(18,190,152,0.28),transparent_42%),linear-gradient(145deg,rgba(5,28,41,0.82),rgba(5,18,31,0.78))]"></div>

    <main class="relative mx-auto grid w-full max-w-6xl gap-4 p-4 sm:p-6">
      <header class="glass rounded-3xl p-4 shadow-2xl">
        <div class="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p class="mb-1 text-xs uppercase tracking-[0.15em] text-slate-300">Forecast Studio</p>
            <h1 class="font-['Sora'] text-2xl font-semibold text-white sm:text-3xl">Live Weather Monitor</h1>
          </div>
          <div class="relative w-full md:w-[420px]">
            <input id="locationInput" type="text" placeholder="Search city, state, or country" class="h-12 w-full rounded-full border border-white/30 bg-white/15 px-4 pr-14 text-white outline-none placeholder:text-slate-200 focus:border-orange-300" />
            <button id="searchButton" type="button" aria-label="Search" class="absolute right-1 top-1 h-10 w-10 rounded-full bg-gradient-to-br from-orange-300 to-orange-500 text-sm font-bold text-[#723b14]">Go</button>
          </div>
        </div>
      </header>

      <section class="grid gap-4 lg:grid-cols-[340px_1fr]">
        <article class="glass rounded-3xl p-4 shadow-xl">
          <div class="mb-4 flex items-center justify-between gap-3">
            <span id="weatherMain" class="rounded-full bg-emerald-300/25 px-3 py-1 text-sm text-emerald-100">Mostly Sunny</span>
            <span id="sourceBadge" class="rounded-full bg-slate-300/15 px-3 py-1 text-xs uppercase tracking-wide text-slate-200">Live</span>
          </div>
          <h2 id="cityName" class="font-['Sora'] text-2xl font-semibold text-white">Kathmandu, NP</h2>
          <p id="todayLabel" class="text-slate-300">Wednesday, 18 March</p>

          <div class="mt-4 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3">
            <span id="currentConditionIcon" class="text-3xl text-amber-300">Sun</span>
            <p id="currentConditionText" class="text-sm capitalize text-slate-200">Warm and clear afternoon</p>
          </div>

          <div class="mt-5 flex items-end justify-between gap-4">
            <p id="currentTemp" class="text-6xl font-bold leading-none text-white">27<span class="ml-1 text-xl text-slate-300">degC</span></p>
            <div class="text-right text-slate-200">
              <p id="highTemp">H: 30degC</p>
              <p id="lowTemp">L: 19degC</p>
            </div>
          </div>

          <div class="mt-5 grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-white/20 bg-white/10 p-3">
              <p class="text-xs text-slate-300">Feels Like</p>
              <p id="feelsLike" class="mt-1 text-white">29degC</p>
            </div>
            <div class="rounded-xl border border-white/20 bg-white/10 p-3">
              <p class="text-xs text-slate-300">UV Index</p>
              <p id="uvIndex" class="mt-1 text-white">N/A</p>
            </div>
          </div>
        </article>

        <section class="glass rounded-3xl p-4 shadow-xl">
          <div class="grid gap-3 sm:grid-cols-3">
            <div class="rounded-2xl border border-white/20 bg-[#102436]/65 p-3">
              <p class="text-xs text-slate-300">Wind</p>
              <p id="windValue" class="mt-1 text-2xl font-semibold text-white">12 km/h</p>
              <p id="windHint" class="text-sm text-cyan-200">North East</p>
            </div>
            <div class="rounded-2xl border border-white/20 bg-[#102436]/65 p-3">
              <p class="text-xs text-slate-300">Humidity</p>
              <p id="humidityValue" class="mt-1 text-2xl font-semibold text-white">58%</p>
              <p id="humidityHint" class="text-sm text-cyan-200">Comfortable</p>
            </div>
            <div class="rounded-2xl border border-white/20 bg-[#102436]/65 p-3">
              <p class="text-xs text-slate-300">Visibility</p>
              <p id="visibilityValue" class="mt-1 text-2xl font-semibold text-white">9.5 km</p>
              <p id="visibilityHint" class="text-sm text-cyan-200">Clear air</p>
            </div>
          </div>

          <div class="mt-4">
            <h3 class="font-['Sora'] text-lg text-white">Hourly Forecast</h3>
            <div class="soft-scrollbar mt-2 grid grid-flow-col auto-cols-[minmax(95px,1fr)] gap-2 overflow-x-auto pb-2 md:grid-flow-row md:grid-cols-5 md:auto-cols-auto md:overflow-visible">
              <div class="rounded-xl border border-white/20 bg-white/10 p-2 text-center"><p class="text-xs text-slate-300">Now</p><p id="nowIcon" class="my-1 text-xl text-amber-300">Sun</p><strong id="nowTemp" class="block text-white">27degC</strong><span id="nowLabel" class="text-xs text-slate-300">Sunny</span></div>
              <div class="rounded-xl border border-white/20 bg-white/10 p-2 text-center"><p class="text-xs text-slate-300">1 PM</p><p class="my-1 text-xl text-amber-200">Partly</p><strong class="block text-white">28degC</strong><span class="text-xs text-slate-300">Clear</span></div>
              <div class="rounded-xl border border-white/20 bg-white/10 p-2 text-center"><p class="text-xs text-slate-300">2 PM</p><p class="my-1 text-xl text-cyan-200">Wind</p><strong class="block text-white">29degC</strong><span class="text-xs text-slate-300">Breeze</span></div>
              <div class="rounded-xl border border-white/20 bg-white/10 p-2 text-center"><p class="text-xs text-slate-300">3 PM</p><p class="my-1 text-xl text-sky-100">Cloud</p><strong class="block text-white">29degC</strong><span class="text-xs text-slate-300">Clouds</span></div>
              <div class="rounded-xl border border-white/20 bg-white/10 p-2 text-center"><p class="text-xs text-slate-300">4 PM</p><p class="my-1 text-xl text-sky-100">Cloud</p><strong class="block text-white">28degC</strong><span class="text-xs text-slate-300">Clouds</span></div>
            </div>
          </div>

          <div class="mt-4">
            <h3 class="font-['Sora'] text-lg text-white">5-Day Outlook</h3>
            <div class="mt-2 space-y-2">
              <div class="grid grid-cols-[28px_52px_1fr_auto] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2"><span class="text-amber-200">Partly</span><p class="text-white">Thu</p><span class="text-slate-300">Partly Cloudy</span><strong class="text-orange-100">31 / 20</strong></div>
              <div class="grid grid-cols-[28px_52px_1fr_auto] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2"><span class="text-amber-300">Sun</span><p class="text-white">Fri</p><span class="text-slate-300">Sunny</span><strong class="text-orange-100">32 / 21</strong></div>
              <div class="grid grid-cols-[28px_52px_1fr_auto] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2"><span class="text-cyan-200">Rain</span><p class="text-white">Sat</p><span class="text-slate-300">Light Rain</span><strong class="text-orange-100">26 / 18</strong></div>
              <div class="grid grid-cols-[28px_52px_1fr_auto] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2"><span class="text-yellow-200">Storm</span><p class="text-white">Sun</p><span class="text-slate-300">Thunderstorm</span><strong class="text-orange-100">24 / 17</strong></div>
              <div class="grid grid-cols-[28px_52px_1fr_auto] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2"><span class="text-sky-100">Cloud</span><p class="text-white">Mon</p><span class="text-slate-300">Cloudy</span><strong class="text-orange-100">27 / 19</strong></div>
            </div>
          </div>
        </section>
      </section>
    </main>
  </div>
`;

const ui = {
  input: document.getElementById("locationInput") as HTMLInputElement,
  button: document.getElementById("searchButton") as HTMLButtonElement,
  sourceBadge: document.getElementById("sourceBadge") as HTMLSpanElement,
  weatherMain: document.getElementById("weatherMain") as HTMLSpanElement,
  cityName: document.getElementById("cityName") as HTMLHeadingElement,
  todayLabel: document.getElementById("todayLabel") as HTMLParagraphElement,
  currentConditionIcon: document.getElementById("currentConditionIcon") as HTMLSpanElement,
  currentConditionText: document.getElementById("currentConditionText") as HTMLParagraphElement,
  currentTemp: document.getElementById("currentTemp") as HTMLParagraphElement,
  highTemp: document.getElementById("highTemp") as HTMLParagraphElement,
  lowTemp: document.getElementById("lowTemp") as HTMLParagraphElement,
  feelsLike: document.getElementById("feelsLike") as HTMLParagraphElement,
  uvIndex: document.getElementById("uvIndex") as HTMLParagraphElement,
  windValue: document.getElementById("windValue") as HTMLParagraphElement,
  windHint: document.getElementById("windHint") as HTMLParagraphElement,
  humidityValue: document.getElementById("humidityValue") as HTMLParagraphElement,
  humidityHint: document.getElementById("humidityHint") as HTMLParagraphElement,
  visibilityValue: document.getElementById("visibilityValue") as HTMLParagraphElement,
  visibilityHint: document.getElementById("visibilityHint") as HTMLParagraphElement,
  nowIcon: document.getElementById("nowIcon") as HTMLParagraphElement,
  nowTemp: document.getElementById("nowTemp") as HTMLElement,
  nowLabel: document.getElementById("nowLabel") as HTMLSpanElement
};

function toCelsius(value: number): number {
  return value > 170 ? value - 273.15 : value;
}

function formatTemp(value: number): string {
  return `${Math.round(toCelsius(value))}degC`;
}

function windDirectionFromDegrees(deg?: number): string {
  if (typeof deg !== "number") {
    return "Calm";
  }
  const directions = ["North", "North East", "East", "South East", "South", "South West", "West", "North West"];
  return directions[Math.round(deg / 45) % 8];
}

function humidityStatus(value: number): string {
  if (value < 35) return "Dry";
  if (value <= 65) return "Comfortable";
  return "Humid";
}

function visibilityStatus(km: number): string {
  if (km >= 10) return "Excellent";
  if (km >= 6) return "Clear air";
  if (km >= 3) return "Moderate haze";
  return "Low visibility";
}

function pickConditionLabel(weatherId: number): string {
  if (weatherId >= 200 && weatherId <= 232) return "Storm";
  if (weatherId >= 300 && weatherId <= 531) return "Rain";
  if (weatherId >= 600 && weatherId <= 622) return "Snow";
  if (weatherId >= 701 && weatherId <= 781) return "Wind";
  if (weatherId === 800) return "Sun";
  if (weatherId === 801) return "Partly";
  return "Cloud";
}

function updateDateLabel(): void {
  const now = new Date();
  ui.todayLabel.textContent = now.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
}

function setUnavailable(message: string): void {
  ui.sourceBadge.textContent = "Error";
  ui.sourceBadge.className = "rounded-full bg-red-400/20 px-3 py-1 text-xs uppercase tracking-wide text-red-100";
  ui.weatherMain.textContent = "Unavailable";
  ui.cityName.textContent = "Weather unavailable";
  ui.currentConditionText.textContent = message;
  ui.currentConditionIcon.textContent = "None";
  ui.currentTemp.innerHTML = `--<span class="ml-1 text-xl text-slate-300">degC</span>`;
  ui.highTemp.textContent = "H: --degC";
  ui.lowTemp.textContent = "L: --degC";
  ui.feelsLike.textContent = "--degC";
  ui.windValue.textContent = "-- km/h";
  ui.windHint.textContent = "Unavailable";
  ui.humidityValue.textContent = "--%";
  ui.humidityHint.textContent = "Unavailable";
  ui.visibilityValue.textContent = "-- km";
  ui.visibilityHint.textContent = "Unavailable";
  ui.nowIcon.textContent = "None";
  ui.nowTemp.textContent = "--degC";
  ui.nowLabel.textContent = "Unavailable";
}

function updateUI(data: WeatherData): void {
  const weather = data.weather?.[0];
  if (!weather || !data.main) {
    setUnavailable("Malformed weather data");
    return;
  }

  const visibilityKm = (data.visibility ?? 0) / 1000;
  const windKmh = (data.wind?.speed ?? 0) * 3.6;
  const conditionLabel = pickConditionLabel(weather.id);

  ui.sourceBadge.textContent = data.source === "mock" ? "Mock" : "Live";
  ui.sourceBadge.className = data.source === "mock"
    ? "rounded-full bg-amber-300/25 px-3 py-1 text-xs uppercase tracking-wide text-amber-100"
    : "rounded-full bg-slate-300/15 px-3 py-1 text-xs uppercase tracking-wide text-slate-200";

  ui.weatherMain.textContent = weather.main;
  ui.cityName.textContent = `${data.name ?? "Unknown"}, ${data.sys?.country ?? "--"}`;
  ui.currentConditionText.textContent = weather.description;
  ui.currentConditionIcon.textContent = conditionLabel;
  ui.currentTemp.innerHTML = `${Math.round(toCelsius(data.main.temp))}<span class="ml-1 text-xl text-slate-300">degC</span>`;
  ui.highTemp.textContent = `H: ${formatTemp(data.main.temp_max)}`;
  ui.lowTemp.textContent = `L: ${formatTemp(data.main.temp_min)}`;
  ui.feelsLike.textContent = formatTemp(data.main.feels_like);
  ui.uvIndex.textContent = "N/A";
  ui.windValue.textContent = `${Math.round(windKmh)} km/h`;
  ui.windHint.textContent = windDirectionFromDegrees(data.wind?.deg);
  ui.humidityValue.textContent = `${data.main.humidity}%`;
  ui.humidityHint.textContent = humidityStatus(data.main.humidity);
  ui.visibilityValue.textContent = `${visibilityKm.toFixed(1)} km`;
  ui.visibilityHint.textContent = visibilityStatus(visibilityKm);
  ui.nowIcon.textContent = conditionLabel;
  ui.nowTemp.textContent = formatTemp(data.main.temp);
  ui.nowLabel.textContent = weather.main;
  updateDateLabel();
}

async function requestWeather(query: { lat?: number; lon?: number; q?: string }): Promise<WeatherData> {
  const params = new URLSearchParams();
  if (typeof query.lat === "number" && typeof query.lon === "number") {
    params.set("lat", String(query.lat));
    params.set("lon", String(query.lon));
  }
  if (query.q?.trim()) {
    params.set("q", query.q.trim());
  }

  const response = await fetch(`${BACKEND_WEATHER_URL}?${params.toString()}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Unable to load weather");
  }
  return data as WeatherData;
}

async function loadWeather(query: { lat?: number; lon?: number; q?: string }): Promise<void> {
  ui.weatherMain.textContent = "Loading...";
  try {
    const data = await requestWeather(query);
    updateUI(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load weather";
    setUnavailable(message);
  }
}

ui.button.addEventListener("click", () => {
  const city = ui.input.value.trim();
  if (!city) return;
  loadWeather({ q: city });
});

ui.input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    ui.button.click();
  }
});

loadWeather({ lat: 27.7172, lon: 85.324 });
