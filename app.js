/* =========================================
1. Application State & Persistence
   ========================================= */
const STORAGE_KEYS = {
  unit: "weatherly_unit",
  theme: "weatherly_theme",
  defaultCity: "weatherly_default_city",
};

const VALID_VIEWS = ["dashboard", "current", "forecast", "map"];

// Keyless Esri ArcGIS basemaps that work over both file:// and http://
const TILE_URLS = {
  dark: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
  light: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
};

const state = {
  activeView: "dashboard",
  unit: localStorage.getItem(STORAGE_KEYS.unit) || "celsius",
  theme: localStorage.getItem(STORAGE_KEYS.theme) || "dark",
  defaultCity: localStorage.getItem(STORAGE_KEYS.defaultCity) || "Limuru",
  weatherData: null,
  map: null,
  baseLayer: null,
  marker: null,
  radarLayer: null,
  radarVisible: true,
};

/* =========================================
2. Custom Glowing Vector Weather Icons
   ========================================= */
const WEATHER_SVGS = {
  clear: `<svg viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="32" r="14" fill="#FBBF24"/>
    <g stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round">
      <line x1="32" y1="6" x2="32" y2="12"/><line x1="32" y1="52" x2="32" y2="58"/>
      <line x1="6" y1="32" x2="12" y2="32"/><line x1="52" y1="32" x2="58" y2="32"/>
      <line x1="13.6" y1="13.6" x2="17.8" y2="17.8"/><line x1="46.2" y1="46.2" x2="50.4" y2="50.4"/>
      <line x1="13.6" y1="50.4" x2="17.8" y2="46.2"/><line x1="46.2" y1="17.8" x2="50.4" y2="13.6"/>
    </g>
  </svg>`,
  cloudy: `<svg viewBox="0 0 64 64" fill="none">
    <circle cx="24" cy="24" r="10" fill="#FBBF24"/>
    <path d="M22 46h24a10 10 0 0 0 1.5-19.88A13 13 0 0 0 22.4 23 11 11 0 0 0 22 46z" fill="#E2E8F0"/>
  </svg>`,
  rain: `<svg viewBox="0 0 64 64" fill="none">
    <path d="M18 40h28a10 10 0 0 0 1.4-19.9A13 13 0 0 0 22.4 17 11 11 0 0 0 18 40z" fill="#94A3B8"/>
    <g stroke="#38BDF8" stroke-width="3.5" stroke-linecap="round">
      <line x1="22" y1="46" x2="19" y2="54"/>
      <line x1="32" y1="46" x2="29" y2="54"/>
      <line x1="42" y1="46" x2="39" y2="54"/>
    </g>
  </svg>`,
  storm: `<svg viewBox="0 0 64 64" fill="none">
    <path d="M18 38h28a10 10 0 0 0 1.4-19.9A13 13 0 0 0 22.4 15 11 11 0 0 0 18 38z" fill="#64748B"/>
    <polygon points="33,38 24,50 31,50 28,60 41,46 33,46" fill="#FACC15"/>
  </svg>`,
  snow: `<svg viewBox="0 0 64 64" fill="none">
    <path d="M18 38h28a10 10 0 0 0 1.4-19.9A13 13 0 0 0 22.4 15 11 11 0 0 0 18 38z" fill="#CBD5E1"/>
    <g fill="#7DD3FC">
      <circle cx="23" cy="48" r="2.8"/><circle cx="33" cy="52" r="2.8"/><circle cx="43" cy="48" r="2.8"/>
    </g>
  </svg>`,
};

/* =========================================
3. DOM Element References
   ========================================= */
const dom = {
  navButtons: document.querySelectorAll(".nav-btn[data-view]"),
  goViewTriggers: document.querySelectorAll("[data-go-view]"),
  pageViews: document.querySelectorAll(".page-view"),
  myLocationBtn: document.getElementById("myLocationBtn"),
  openSettingsBtn: document.getElementById("openSettingsBtn"),
  closeSettingsBtn: document.getElementById("closeSettingsBtn"),
  settingsModal: document.getElementById("settingsModal"),
  sidebarCoords: document.getElementById("sidebarCoords"),

  unitButtons: document.querySelectorAll("#unitControl .seg-btn"),
  themeButtons: document.querySelectorAll("#themeControl .seg-btn"),
  defaultCityInput: document.getElementById("defaultCityInput"),
  savePreferencesBtn: document.getElementById("savePreferencesBtn"),
  preferencesFeedback: document.getElementById("preferencesFeedback"),

  searchForm: document.getElementById("searchForm"),
  cityInput: document.getElementById("cityInput"),
  statusMessage: document.getElementById("statusMessage"),

  // Page 1: Dashboard Overview
  dashConditionBadge: document.getElementById("dashConditionBadge"),
  dashCityName: document.getElementById("dashCityName"),
  dashDescription: document.getElementById("dashDescription"),
  dashWeatherIcon: document.getElementById("dashWeatherIcon"),
  dashCurrentTemp: document.getElementById("dashCurrentTemp"),
  dashFeelsLike: document.getElementById("dashFeelsLike"),
  dashHumidity: document.getElementById("dashHumidity"),
  dashWind: document.getElementById("dashWind"),
  dashUv: document.getElementById("dashUv"),
  dashSun: document.getElementById("dashSun"),
  dashVisibility: document.getElementById("dashVisibility"),
  dashHiLo: document.getElementById("dashHiLo"),
  dashMiniForecast: document.getElementById("dashMiniForecast"),
  dashMapCity: document.getElementById("dashMapCity"),
  dashRadarState: document.getElementById("dashRadarState"),

  // Page 2: Current Weather & 24h Hourly
  curConditionBadge: document.getElementById("curConditionBadge"),
  curCityName: document.getElementById("curCityName"),
  curPoeticSummary: document.getElementById("curPoeticSummary"),
  curWeatherIcon: document.getElementById("curWeatherIcon"),
  curTemp: document.getElementById("curTemp"),
  curFeelsInline: document.getElementById("curFeelsInline"),
  hourlyChartWrap: document.getElementById("hourlyChartWrap"),
  hourlyStrip: document.getElementById("hourlyStrip"),
  feelsLike: document.getElementById("feelsLike"),
  humidity: document.getElementById("humidity"),
  windSpeed: document.getElementById("windSpeed"),
  uvIndex: document.getElementById("uvIndex"),
  visibility: document.getElementById("visibility"),
  sunTimes: document.getElementById("sunTimes"),

  // Page 3: 7-Day Forecast
  fcCityName: document.getElementById("fcCityName"),
  fcWeekHigh: document.getElementById("fcWeekHigh"),
  fcWeekLow: document.getElementById("fcWeekLow"),
  forecastList: document.getElementById("forecastList"),

  // Page 4: Live Radar Map
  toggleRadarBtn: document.getElementById("toggleRadarBtn"),
  mapLocationLabel: document.getElementById("mapLocationLabel"),
  mapCoordsBadge: document.getElementById("mapCoordsBadge"),
};

/* =========================================
4. Multi-Page View Router
   ========================================= */
function switchView(viewName, updateHash = true) {
  const targetView = VALID_VIEWS.includes(viewName) ? viewName : "dashboard";
  state.activeView = targetView;

  dom.pageViews.forEach((section) => {
    section.classList.toggle("active", section.id === `view-${targetView}`);
  });

  dom.navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === targetView);
  });

  if (updateHash && window.location.hash !== `#${targetView}`) {
    history.pushState(null, "", `#${targetView}`);
  }

  window.scrollTo({ top: 0, behavior: "smooth" });

  if (targetView === "map" && state.map) {
    setTimeout(() => {
      state.map.invalidateSize();
      if (state.weatherData) {
        state.map.setView([state.weatherData.lat, state.weatherData.lon], 9);
      }
    }, 80);
  }
}

/* =========================================
5. Helper Functions (Units, Weather Codes, Theme)
   ========================================= */
function formatTemp(celsiusValue) {
  if (celsiusValue === null || celsiusValue === undefined || Number.isNaN(celsiusValue)) {
    return "--°";
  }
  const value =
    state.unit === "fahrenheit" ? (celsiusValue * 9) / 5 + 32 : celsiusValue;
  const suffix = state.unit === "fahrenheit" ? "°F" : "°C";
  return `${Math.round(value)}${suffix}`;
}

function getWeatherMeta(code) {
  if (code === 0) {
    return {
      label: "Clear Sky",
      poetic: "Unbroken sunshine and crisp atmospheric visibility.",
      svg: WEATHER_SVGS.clear,
      themeClass: "weather-clear",
    };
  }
  if ([1, 2, 3].includes(code)) {
    return {
      label: "Partly Cloudy",
      poetic: "Drifting cloud layers filtering bright daylight.",
      svg: WEATHER_SVGS.cloudy,
      themeClass: "weather-cloudy",
    };
  }
  if ([45, 48].includes(code)) {
    return {
      label: "Misty / Foggy",
      poetic: "Low-hanging mist softening the horizon.",
      svg: WEATHER_SVGS.cloudy,
      themeClass: "weather-cloudy",
    };
  }
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return {
      label: "Rain Showers",
      poetic: "Passing rain bands cooling the surface air.",
      svg: WEATHER_SVGS.rain,
      themeClass: "weather-rain",
    };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return {
      label: "Snowfall",
      poetic: "Crisp sub-zero air with active snowfall.",
      svg: WEATHER_SVGS.snow,
      themeClass: "weather-snow",
    };
  }
  if ([95, 96, 99].includes(code)) {
    return {
      label: "Thunderstorm",
      poetic: "Convective storm cells with electrical activity.",
      svg: WEATHER_SVGS.storm,
      themeClass: "weather-storm",
    };
  }
  return {
    label: "Variable Sky",
    poetic: "Shifting atmospheric currents overhead.",
    svg: WEATHER_SVGS.clear,
    themeClass: "weather-clear",
  };
}

function applyDynamicWeatherTheme(themeClass) {
  document.body.classList.remove(
    "weather-clear",
    "weather-cloudy",
    "weather-rain",
    "weather-storm",
    "weather-snow"
  );
  document.body.classList.add(themeClass);
}

function resolveThemeMode(choice) {
  if (choice === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return choice;
}

function applyAppearanceTheme(choice) {
  state.theme = choice;
  localStorage.setItem(STORAGE_KEYS.theme, choice);

  const resolvedTheme = resolveThemeMode(choice);
  document.documentElement.setAttribute("data-theme", resolvedTheme);

  dom.themeButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.themeChoice === choice);
  });

  if (state.baseLayer) {
    state.baseLayer.setUrl(TILE_URLS[resolvedTheme]);
  }
}

function setStatus(text, isError = false) {
  dom.statusMessage.textContent = text;
  dom.statusMessage.style.color = isError ? "var(--danger)" : "var(--text-secondary)";
}

function formatClockTime(isoString) {
  if (!isoString) return "--";
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/* =========================================
6. Leaflet Map & RainViewer Radar
   ========================================= */
function initMap(lat = -1.1026, lon = 36.6426) {
  if (typeof L === "undefined") {
    console.warn("Leaflet library unavailable offline.");
    return;
  }

  state.map = L.map("weatherMap").setView([lat, lon], 8);

  const initialTheme = resolveThemeMode(state.theme);
  state.baseLayer = L.tileLayer(TILE_URLS[initialTheme], {
    attribution: "Tiles &copy; Esri",
    maxZoom: 18,
  }).addTo(state.map);

  state.marker = L.marker([lat, lon]).addTo(state.map);
  loadRainViewerRadar();
}

async function loadRainViewerRadar() {
  if (!state.map || typeof L === "undefined") return;
  try {
    const res = await fetch("https://api.rainviewer.com/public/weather-maps.json");
    if (!res.ok) return;
    const data = await res.json();
    const pastFrames = data?.radar?.past;
    if (!pastFrames || pastFrames.length === 0) return;

    const latestFrame = pastFrames[pastFrames.length - 1];
    const tileUrl = `${data.host}${latestFrame.path}/256/{z}/{x}/{y}/2/1_1.png`;

    if (state.radarLayer) {
      state.map.removeLayer(state.radarLayer);
    }

    state.radarLayer = L.tileLayer(tileUrl, {
      opacity: 0.62,
      zIndex: 10,
      maxNativeZoom: 7,
      maxZoom: 18,
      attribution: "Radar &copy; RainViewer",
    });

    if (state.radarVisible) {
      state.radarLayer.addTo(state.map);
    }
  } catch (err) {
    console.warn("RainViewer radar unavailable:", err);
  }
}

function updateMapLocation(lat, lon, label) {
  if (!state.map || !state.marker) return;
  state.map.setView([lat, lon], 9);
  state.marker.setLatLng([lat, lon]).bindPopup(label).openPopup();
  if (state.activeView === "map") {
    setTimeout(() => state.map.invalidateSize(), 60);
  }
}

/* =========================================
7. Geocoding, Reverse Geocoding & Weather
   ========================================= */
async function reverseGeocode(lat, lon) {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
      lat
    )}&longitude=${encodeURIComponent(lon)}&localityLanguage=en`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Reverse geocoding failed");

    const data = await res.json();
    const town = data.locality || data.city || data.principalSubdivision;
    const country = data.countryName;
    const label = [town, country].filter(Boolean).join(", ");
    return label || "My Location";
  } catch {
    return "My Location";
  }
}

async function fetchWeatherByCity(cityQuery) {
  const trimmed = cityQuery.trim();
  if (!trimmed) return;

  setStatus(`Searching "${trimmed}"...`);
  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmed
    )}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) throw new Error("Geocoding service failed");

    const geoData = await geoRes.json();
    if (!geoData.results || geoData.results.length === 0) {
      setStatus(`City "${trimmed}" not found`, true);
      return;
    }

    const place = geoData.results[0];
    const displayLabel = [place.name, place.country].filter(Boolean).join(", ");
    await fetchWeatherByCoords(place.latitude, place.longitude, displayLabel);
  } catch (err) {
    console.error(err);
    setStatus("Unable to fetch city data", true);
  }
}

async function fetchWeatherByCoords(lat, lon, displayLabel = "Current Location") {
  setStatus("Syncing live telemetry...");
  try {
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lon,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,visibility",
      hourly: "temperature_2m,weather_code,precipitation_probability",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max",
      timezone: "auto",
    });

    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    if (!weatherRes.ok) throw new Error("Weather API request failed");

    const data = await weatherRes.json();

    state.weatherData = {
      locationName: displayLabel,
      lat,
      lon,
      current: data.current,
      hourly: data.hourly,
      daily: data.daily,
    };

    renderAllPages();
    updateMapLocation(lat, lon, displayLabel);
    setStatus(`Live • ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
  } catch (err) {
    console.error(err);
    setStatus("Failed to load weather", true);
  }
}

/* =========================================
8. Render 24-Hour SVG Curve & Hourly Strip
   ========================================= */
function extractNext24Hours(hourly, currentIsoTime) {
  if (!hourly || !Array.isArray(hourly.time)) return [];

  const currentPrefix = currentIsoTime ? currentIsoTime.slice(0, 13) : "";
  let startIndex = hourly.time.findIndex((t) => t.startsWith(currentPrefix));
  if (startIndex < 0) startIndex = 0;

  const slices = [];
  const endIndex = Math.min(startIndex + 24, hourly.time.length);
  for (let i = startIndex; i < endIndex; i++) {
    slices.push({
      time: hourly.time[i],
      tempC: hourly.temperature_2m[i],
      code: hourly.weather_code[i],
      pop: hourly.precipitation_probability?.[i] ?? 0,
      isNow: i === startIndex,
    });
  }
  return slices;
}

function renderHourlySection(hours) {
  if (!hours || hours.length === 0) {
    dom.hourlyChartWrap.innerHTML = "";
    dom.hourlyStrip.innerHTML = "";
    return;
  }

  const width = 920;
  const height = 165;
  const padX = 28;
  const padTop = 30;
  const padBottom = 26;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const temps = hours.map((h) => h.tempC);
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const spanT = Math.max(maxT - minT, 1.5);

  const points = hours.map((h, idx) => {
    const x = padX + (idx / Math.max(hours.length - 1, 1)) * plotW;
    const norm = (h.tempC - minT) / spanT;
    const y = padTop + plotH - norm * plotH;
    return { x, y, ...h };
  });

  // Smooth cubic bezier temperature curve
  let linePath = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(1);
    linePath += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padBottom} L ${points[0].x.toFixed(1)} ${height - padBottom} Z`;

  const precipBars = points
    .map((pt) => {
      const barH = (Math.min(Math.max(pt.pop, 0), 100) / 100) * (plotH * 0.65);
      if (barH <= 1) return "";
      return `<rect x="${(pt.x - 5).toFixed(1)}" y="${(height - padBottom - barH).toFixed(
        1
      )}" width="10" height="${barH.toFixed(1)}" rx="3" fill="rgba(56, 189, 248, 0.28)" />`;
    })
    .join("");

  const tempNodes = points
    .filter((_, idx) => idx % 3 === 0 || idx === points.length - 1)
    .map((pt) => {
      const hourLabel = pt.isNow ? "Now" : pt.time.slice(11, 16);
      return `
        <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="3.5" fill="#fbbf24" />
        <text x="${pt.x.toFixed(1)}" y="${(pt.y - 9).toFixed(1)}" text-anchor="middle" fill="currentColor" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600">${formatTemp(pt.tempC)}</text>
        <text x="${pt.x.toFixed(1)}" y="${height - 6}" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="10">${hourLabel}</text>
      `;
    })
    .join("");

  dom.hourlyChartWrap.innerHTML = `
    <svg class="hourly-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.32" />
          <stop offset="100%" stop-color="#fbbf24" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      ${precipBars}
      <path d="${areaPath}" fill="url(#tempAreaGrad)" />
      <path d="${linePath}" fill="none" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round" />
      ${tempNodes}
    </svg>
  `;

  dom.hourlyStrip.innerHTML = "";
  hours.forEach((h) => {
    const meta = getWeatherMeta(h.code);
    const slot = document.createElement("div");
    slot.className = `hourly-slot${h.isNow ? " now-slot" : ""}`;
    slot.innerHTML = `
      <span class="hourly-time">${h.isNow ? "Now" : h.time.slice(11, 16)}</span>
      <span class="hourly-icon">${meta.svg}</span>
      <span class="hourly-temp">${formatTemp(h.tempC)}</span>
      <span class="hourly-pop">💧 ${h.pop}%</span>
    `;
    dom.hourlyStrip.appendChild(slot);
  });
}

/* =========================================
9. Render All Entity Pages
   ========================================= */
function renderAllPages() {
  if (!state.weatherData) return;

  const { locationName, lat, lon, current, hourly, daily } = state.weatherData;
  const meta = getWeatherMeta(current.weather_code);

  applyDynamicWeatherTheme(meta.themeClass);

  const formattedTemp = formatTemp(current.temperature_2m);
  const formattedFeels = formatTemp(current.apparent_temperature);
  const humidityText = `${Math.round(current.relative_humidity_2m)}%`;
  const windText = `${Math.round(current.wind_speed_10m)} km/h`;
  const todayUv = daily.uv_index_max?.[0];
  const uvText = todayUv !== undefined ? todayUv.toFixed(1) : "--";
  const visKm = current.visibility !== undefined ? `${(current.visibility / 1000).toFixed(1)} km` : "--";
  const sunrise = formatClockTime(daily.sunrise?.[0]);
  const sunset = formatClockTime(daily.sunset?.[0]);
  const sunText = `${sunrise} / ${sunset}`;
  const hiLoText = `${formatTemp(daily.temperature_2m_max?.[0])} / ${formatTemp(daily.temperature_2m_min?.[0])}`;
  const coordStr = `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;

  dom.sidebarCoords.textContent = `COORD ${coordStr}`;

  // --- Page 1: Dashboard Overview ---
  dom.dashConditionBadge.textContent = meta.label;
  dom.dashCityName.textContent = locationName;
  dom.dashDescription.textContent = `${meta.poetic} (${hiLoText})`;
  dom.dashWeatherIcon.innerHTML = meta.svg;
  dom.dashCurrentTemp.textContent = formattedTemp;
  dom.dashFeelsLike.textContent = formattedFeels;
  dom.dashHumidity.textContent = humidityText;
  dom.dashWind.textContent = windText;
  dom.dashUv.textContent = uvText;
  dom.dashSun.textContent = sunText;
  dom.dashVisibility.textContent = visKm;
  dom.dashHiLo.textContent = hiLoText;
  dom.dashMapCity.textContent = locationName;
  dom.dashRadarState.textContent = state.radarVisible ? "ACTIVE" : "PAUSED";

  dom.dashMiniForecast.innerHTML = "";
  daily.time.slice(0, 3).forEach((dateStr, idx) => {
    const d = new Date(`${dateStr}T00:00:00`);
    const label = idx === 0 ? "Today" : d.toLocaleDateString([], { weekday: "short" });
    const dMeta = getWeatherMeta(daily.weather_code[idx]);
    const item = document.createElement("div");
    item.className = "mini-fc-item";
    item.innerHTML = `
      <span><strong>${label}</strong></span>
      <span>${dMeta.svg}</span>
      <span class="mono-num">${formatTemp(daily.temperature_2m_max[idx])} / ${formatTemp(
        daily.temperature_2m_min[idx]
      )}</span>
    `;
    dom.dashMiniForecast.appendChild(item);
  });

  // --- Page 2: Current Weather & 24h Curve ---
  dom.curConditionBadge.textContent = meta.label;
  dom.curCityName.textContent = locationName;
  dom.curPoeticSummary.textContent = meta.poetic;
  dom.curWeatherIcon.innerHTML = meta.svg;
  dom.curTemp.textContent = formattedTemp;
  dom.curFeelsInline.textContent = formattedFeels;
  dom.feelsLike.textContent = formattedFeels;
  dom.humidity.textContent = humidityText;
  dom.windSpeed.textContent = windText;
  dom.uvIndex.textContent = uvText;
  dom.visibility.textContent = visKm;
  dom.sunTimes.textContent = sunText;

  const next24 = extractNext24Hours(hourly, current.time);
  renderHourlySection(next24);

  // --- Page 3: 7-Day Forecast ---
  const weekMin = Math.min(...daily.temperature_2m_min);
  const weekMax = Math.max(...daily.temperature_2m_max);
  const weekSpan = Math.max(weekMax - weekMin, 1);

  dom.fcCityName.textContent = locationName;
  dom.fcWeekHigh.textContent = formatTemp(weekMax);
  dom.fcWeekLow.textContent = formatTemp(weekMin);

  dom.forecastList.innerHTML = "";
  daily.time.forEach((dateStr, index) => {
    const dayDate = new Date(`${dateStr}T00:00:00`);
    const dayName =
      index === 0
        ? "Today"
        : dayDate.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });

    const dayMeta = getWeatherMeta(daily.weather_code[index]);
    const rawMin = daily.temperature_2m_min[index];
    const rawMax = daily.temperature_2m_max[index];

    const leftPct = ((rawMin - weekMin) / weekSpan) * 100;
    const widthPct = Math.max(((rawMax - rawMin) / weekSpan) * 100, 12);

    const row = document.createElement("div");
    row.className = "forecast-row";
    row.innerHTML = `
      <span class="forecast-day">${dayName}</span>
      <span class="forecast-icon">${dayMeta.svg}</span>
      <span class="forecast-cond">${dayMeta.label}</span>
      <div class="forecast-range-box">
        <span class="forecast-low">${formatTemp(rawMin)}</span>
        <div class="temp-bar-track">
          <div class="temp-bar-fill" style="left: ${leftPct}%; width: ${widthPct}%;"></div>
        </div>
        <span class="forecast-high">${formatTemp(rawMax)}</span>
      </div>
    `;
    dom.forecastList.appendChild(row);
  });

  // --- Page 4: Live Radar Map ---
  dom.mapLocationLabel.textContent = `Centered on ${locationName}`;
  dom.mapCoordsBadge.textContent = `LAT ${lat.toFixed(4)} • LON ${lon.toFixed(4)}`;
}

/* =========================================
10. Settings & Event Listeners
   ========================================= */
function syncSettingsUI() {
  dom.unitButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.unit === state.unit);
  });
  dom.defaultCityInput.value = state.defaultCity;
  applyAppearanceTheme(state.theme);
}

function openSettingsModal() {
  dom.preferencesFeedback.textContent = "";
  dom.preferencesFeedback.classList.remove("error");
  dom.defaultCityInput.value = state.defaultCity;
  dom.settingsModal.classList.remove("hidden");
}

function closeSettingsModal() {
  dom.settingsModal.classList.add("hidden");
}

function bindEvents() {
  dom.navButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  dom.goViewTriggers.forEach((el) => {
    el.addEventListener("click", () => switchView(el.dataset.goView));
  });

  window.addEventListener("hashchange", () => {
    const hashView = window.location.hash.replace("#", "");
    if (VALID_VIEWS.includes(hashView)) {
      switchView(hashView, false);
    }
  });

  dom.myLocationBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      setStatus("Geolocation not supported by browser", true);
      return;
    }
    setStatus("Detecting your location...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setStatus("Resolving town or city name...");
        const placeName = await reverseGeocode(latitude, longitude);
        fetchWeatherByCoords(latitude, longitude, placeName);
      },
      () => {
        setStatus("Location permission denied", true);
      }
    );
  });

  dom.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    fetchWeatherByCity(dom.cityInput.value);
  });

  dom.toggleRadarBtn.addEventListener("click", () => {
    if (!state.radarLayer || !state.map) return;
    state.radarVisible = !state.radarVisible;
    if (state.radarVisible) {
      state.radarLayer.addTo(state.map);
      dom.toggleRadarBtn.innerHTML = `<span class="pulse-dot"></span> Radar: ON`;
      dom.toggleRadarBtn.classList.add("active");
      dom.dashRadarState.textContent = "ACTIVE";
    } else {
      state.map.removeLayer(state.radarLayer);
      dom.toggleRadarBtn.innerHTML = `<span class="pulse-dot"></span> Radar: OFF`;
      dom.toggleRadarBtn.classList.remove("active");
      dom.dashRadarState.textContent = "PAUSED";
    }
  });

  dom.openSettingsBtn.addEventListener("click", openSettingsModal);
  dom.closeSettingsBtn.addEventListener("click", closeSettingsModal);
  dom.settingsModal.addEventListener("click", (e) => {
    if (e.target === dom.settingsModal) closeSettingsModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !dom.settingsModal.classList.contains("hidden")) {
      closeSettingsModal();
    }
  });

  dom.unitButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.unit = btn.dataset.unit;
      localStorage.setItem(STORAGE_KEYS.unit, state.unit);
      dom.unitButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderAllPages();
    });
  });

  dom.themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyAppearanceTheme(btn.dataset.themeChoice);
    });
  });

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (state.theme === "system") {
      applyAppearanceTheme("system");
    }
  });

  dom.savePreferencesBtn.addEventListener("click", () => {
    const city = dom.defaultCityInput.value.trim();
    if (!city) {
      dom.preferencesFeedback.textContent = "Please enter a valid city name.";
      dom.preferencesFeedback.classList.add("error");
      return;
    }
    state.defaultCity = city;
    localStorage.setItem(STORAGE_KEYS.defaultCity, city);
    dom.preferencesFeedback.classList.remove("error");
    dom.preferencesFeedback.textContent = `Saved "${city}" as your default city.`;
    fetchWeatherByCity(city);
  });
}

/* =========================================
11. Initialize Application
   ========================================= */
function init() {
  syncSettingsUI();
  bindEvents();

  const initialHash = window.location.hash.replace("#", "");
  if (VALID_VIEWS.includes(initialHash)) {
    switchView(initialHash, false);
  }

  initMap();
  fetchWeatherByCity(state.defaultCity);
}

init();