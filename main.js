/**
 * main.js — The Weather App
 * All weather data fetched from OpenWeatherMap Free API
 * API Key: d6fd2161c08ca7b2ece51cbe4b0ccab0
 */

'use strict';

/* ============================================================
   CONFIG
   ============================================================ */
const API_KEY = 'd6fd2161c08ca7b2ece51cbe4b0ccab0';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';

/* ============================================================
   WEATHER ICON MAP — maps OWM icon codes to emojis
   ============================================================ */
const ICON_MAP = {
  '01d': '☀️', '01n': '🌙',
  '02d': '⛅', '02n': '🌤',
  '03d': '☁️', '03n': '☁️',
  '04d': '☁️', '04n': '☁️',
  '09d': '🌧️', '09n': '🌧️',
  '10d': '🌦️', '10n': '🌧️',
  '11d': '⛈️', '11n': '⛈️',
  '13d': '❄️', '13n': '❄️',
  '50d': '🌫️', '50n': '🌫️',
};

const MAIN_ICON = {
  'Clear': '☀️', 'Clouds': '☁️', 'Rain': '🌧️', 'Drizzle': '🌦️',
  'Thunderstorm': '⛈️', 'Snow': '❄️', 'Mist': '🌫️', 'Fog': '🌫️',
  'Haze': '🌫️', 'Smoke': '🌫️', 'Dust': '🌪️', 'Sand': '🌪️',
  'Ash': '🌋', 'Squall': '💨', 'Tornado': '🌪️'
};

function getIcon(code, main) {
  return ICON_MAP[code] || MAIN_ICON[main] || '🌤️';
}

/* ============================================================
   UTILITY HELPERS
   ============================================================ */
function formatTime(unixTs, offsetSec) {
  const d = new Date((unixTs + offsetSec) * 1000);
  return d.toUTCString().slice(17, 22); // HH:MM
}

function formatTemp(t) { return `${Math.round(t)}°C`; }

function formatWind(mps) { return `${(mps * 3.6).toFixed(1)} km/h`; }

function windDir(deg) {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
}

function formatDate(ts) {
  return new Date(ts * 1000).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function shortDay(ts) {
  return new Date(ts * 1000).toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
}

function shortHour(ts) {
  return new Date(ts * 1000).toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
}

function getCurrentFormattedTime() {
  return new Date().toLocaleString('en-US', {
    weekday: 'short', year: 'numeric', month: 'short',
    day: 'numeric', hour: 'numeric', minute: '2-digit'
  });
}

/* ============================================================
   API FETCH HELPERS
   ============================================================ */
async function fetchCurrentWeather(city) {
  const url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`City not found (${res.status})`);
  return res.json();
}

async function fetchCurrentWeatherByCoords(lat, lon) {
  const url = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Location fetch failed');
  return res.json();
}

async function fetchForecast(city) {
  const url = `${FORECAST_URL}?q=${encodeURIComponent(city)}&units=metric&cnt=40&appid=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Forecast unavailable');
  return res.json();
}

async function fetchForecastByCoords(lat, lon) {
  const url = `${FORECAST_URL}?lat=${lat}&lon=${lon}&units=metric&cnt=40&appid=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Forecast unavailable');
  return res.json();
}

/* ============================================================
   NAVBAR — sticky scroll effect + hamburger
   ============================================================ */
(function initNav() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    });
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', open);
    });
  }
})();

/* ============================================================
   ANIMATE ON SCROLL
   ============================================================ */
(function initScrollAnimations() {
  const els = document.querySelectorAll('.animate-on-scroll');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  els.forEach(el => observer.observe(el));
})();

/* ============================================================
   HERO PARTICLES
   ============================================================ */
(function initParticles() {
  const container = document.getElementById('hero-particles');
  if (!container) return;

  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 60 + 20;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      animation-duration: ${Math.random() * 15 + 10}s;
      animation-delay: ${Math.random() * 10}s;
    `;
    container.appendChild(p);
  }
})();

/* ============================================================
   INDEX PAGE — HERO WIDGET + STATS BAR + FORECAST
   ============================================================ */
(function initHomePage() {
  // Guard: only run on index.html
  const heroWidget = document.getElementById('hero-widget');
  if (!heroWidget) return;

  // DOM refs for widget
  const widgetLocationText = document.getElementById('widget-location-text');
  const widgetCity = document.getElementById('widget-city');
  const widgetDate = document.getElementById('widget-date');
  const widgetIcon = document.getElementById('widget-icon');
  const widgetTemp = document.getElementById('widget-temp');
  const widgetCondition = document.getElementById('widget-condition');
  const widgetFeels = document.getElementById('widget-feels');
  const wsHumidity = document.getElementById('ws-humidity');
  const wsWind = document.getElementById('ws-wind');
  const wsVisibility = document.getElementById('ws-visibility');
  const widgetError = document.getElementById('widget-error');

  // DOM refs for stats bar
  const sbTemp = document.getElementById('sb-temp');
  const sbHumidity = document.getElementById('sb-humidity');
  const sbWind = document.getElementById('sb-wind');
  const sbVisibility = document.getElementById('sb-visibility');
  const sbSunrise = document.getElementById('sb-sunrise');
  const sbSunset = document.getElementById('sb-sunset');
  const sbPressure = document.getElementById('sb-pressure');

  // DOM refs for details section
  const dHumidity = document.getElementById('d-humidity');
  const dHumidityDesc = document.getElementById('d-humidity-desc');
  const dHumidityBar = document.getElementById('d-humidity-bar');
  const dWind = document.getElementById('d-wind');
  const dWindDir = document.getElementById('d-wind-dir');
  const dVisibility = document.getElementById('d-visibility');
  const dVisibilityDesc = document.getElementById('d-visibility-desc');
  const dPressure = document.getElementById('d-pressure');
  const dPressureDesc = document.getElementById('d-pressure-desc');

  // Forecast refs
  const hourlyForecastEl = document.getElementById('hourly-forecast');
  const weeklyForecastEl = document.getElementById('weekly-forecast');

  // Widget search
  const widgetSearchInput = document.getElementById('widget-search-input');
  const widgetSearchBtn = document.getElementById('widget-search-btn');

  function populateWidget(data) {
    const icon = getIcon(data.weather[0].icon, data.weather[0].main);
    const vis = data.visibility ? `${(data.visibility / 1000).toFixed(1)} km` : 'N/A';
    const tz = data.timezone || 0;

    widgetCity.textContent = `${data.name}, ${data.sys.country}`;
    widgetDate.textContent = getCurrentFormattedTime();
    widgetIcon.textContent = icon;
    widgetTemp.innerHTML = `${Math.round(data.main.temp)}<sup>°C</sup>`;
    widgetCondition.textContent = data.weather[0].description.replace(/\b\w/g, c => c.toUpperCase());
    widgetFeels.textContent = `Feels like ${formatTemp(data.main.feels_like)}`;
    wsHumidity.textContent = `${data.main.humidity}%`;
    wsWind.textContent = formatWind(data.wind.speed);
    wsVisibility.textContent = vis;
    widgetLocationText.textContent = `${data.name}, ${data.sys.country}`;

    // Stats bar
    if (sbTemp) sbTemp.textContent = formatTemp(data.main.temp);
    if (sbHumidity) sbHumidity.textContent = `${data.main.humidity}%`;
    if (sbWind) sbWind.textContent = formatWind(data.wind.speed);
    if (sbVisibility) sbVisibility.textContent = vis;
    if (sbSunrise) sbSunrise.textContent = formatTime(data.sys.sunrise, tz);
    if (sbSunset) sbSunset.textContent = formatTime(data.sys.sunset, tz);
    if (sbPressure) sbPressure.textContent = `${data.main.pressure} hPa`;

    // Details section
    if (dHumidity) {
      dHumidity.textContent = `${data.main.humidity}%`;
      const level = data.main.humidity > 80 ? 'High humidity' : data.main.humidity > 50 ? 'Moderate humidity' : 'Low humidity';
      dHumidityDesc.textContent = level;
      dHumidityBar.style.width = `${data.main.humidity}%`;
    }
    if (dWind) {
      dWind.textContent = formatWind(data.wind.speed);
      dWindDir.textContent = `Direction: ${windDir(data.wind.deg || 0)} ${data.wind.deg || 0}°`;
    }
    if (dVisibility) {
      const visKm = data.visibility ? (data.visibility / 1000).toFixed(1) : '--';
      dVisibility.textContent = `${visKm} km`;
      const desc = visKm > 8 ? 'Excellent visibility' : visKm > 4 ? 'Good visibility' : 'Poor visibility';
      dVisibilityDesc.textContent = desc;
    }
    if (dPressure) {
      dPressure.textContent = `${data.main.pressure}`;
      dPressureDesc.textContent = data.main.pressure > 1013 ? 'High pressure — fair weather' : 'Low pressure — possible rain';
    }

    widgetError.textContent = '';
  }

  function populateForecast(forecastData) {
    if (!hourlyForecastEl || !weeklyForecastEl) return;

    const list = forecastData.list;

    // HOURLY — next 8 entries (every 3 hours = 24h)
    hourlyForecastEl.innerHTML = '';
    list.slice(0, 8).forEach((item, idx) => {
      const icon = getIcon(item.weather[0].icon, item.weather[0].main);
      const hour = idx === 0 ? 'Now' : shortHour(item.dt);
      const card = document.createElement('div');
      card.className = `hourly-card${idx === 0 ? ' active' : ''}`;
      card.innerHTML = `
        <div class="hourly-time">${hour}</div>
        <div class="hourly-icon">${icon}</div>
        <div class="hourly-temp">${Math.round(item.main.temp)}°</div>
      `;
      card.addEventListener('click', () => {
        document.querySelectorAll('.hourly-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
      });
      hourlyForecastEl.appendChild(card);
    });

    // WEEKLY — group by day, pick midday
    const dayMap = {};
    list.forEach(item => {
      const d = new Date(item.dt * 1000);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (!dayMap[key]) dayMap[key] = [];
      dayMap[key].push(item);
    });

    weeklyForecastEl.innerHTML = '';
    Object.values(dayMap).slice(0, 7).forEach(dayItems => {
      const mid = dayItems[Math.floor(dayItems.length / 2)];
      const high = Math.max(...dayItems.map(d => d.main.temp_max));
      const low = Math.min(...dayItems.map(d => d.main.temp_min));
      const icon = getIcon(mid.weather[0].icon, mid.weather[0].main);

      const card = document.createElement('div');
      card.className = 'day-card';
      card.innerHTML = `
        <div class="day-name">${shortDay(mid.dt)}</div>
        <div class="day-icon">${icon}</div>
        <div class="day-high">${Math.round(high)}°</div>
        <div class="day-low">${Math.round(low)}°</div>
        <div class="day-desc">${mid.weather[0].main}</div>
      `;
      weeklyForecastEl.appendChild(card);
    });
  }

  async function loadWeatherForCity(city) {
    try {
      widgetError.textContent = '';
      widgetTemp.innerHTML = `⏳<sup>°C</sup>`;
      widgetCondition.textContent = 'Loading…';

      const [current, forecast] = await Promise.all([
        fetchCurrentWeather(city),
        fetchForecast(city)
      ]);
      populateWidget(current);
      populateForecast(forecast);
    } catch (err) {
      widgetError.textContent = `⚠️ ${err.message}`;
      widgetTemp.innerHTML = `--<sup>°C</sup>`;
      widgetCondition.textContent = 'Not found';
    }
  }

  async function loadWeatherByCoords(lat, lon) {
    try {
      widgetLocationText.textContent = 'Locating…';
      const [current, forecast] = await Promise.all([
        fetchCurrentWeatherByCoords(lat, lon),
        fetchForecastByCoords(lat, lon)
      ]);
      populateWidget(current);
      populateForecast(forecast);
    } catch (err) {
      widgetError.textContent = '⚠️ Could not load local weather. Try searching a city.';
      loadWeatherForCity('Karachi'); // Fallback
    }
  }

  // Widget search
  function triggerWidgetSearch() {
    const city = widgetSearchInput.value.trim();
    if (city) loadWeatherForCity(city);
  }

  widgetSearchBtn.addEventListener('click', triggerWidgetSearch);
  widgetSearchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') triggerWidgetSearch();
  });

  // Auto-detect location or fallback to Karachi
  if (navigator.geolocation) {
    widgetLocationText.textContent = 'Detecting location…';
    navigator.geolocation.getCurrentPosition(
      pos => loadWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
      () => loadWeatherForCity('Karachi')
    );
  } else {
    loadWeatherForCity('Karachi');
  }
})();

/* ============================================================
   WEATHER.HTML — SEARCH PAGE
   ============================================================ */
(function initWeatherPage() {
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');
  if (!searchInput || !searchBtn) return;

  const errorMsg = document.getElementById('error-msg');
  const weatherResults = document.getElementById('weather-results');

  // Result fields
  const wmCity = document.getElementById('wm-city');
  const wmDate = document.getElementById('wm-date');
  const wmIcon = document.getElementById('wm-icon');
  const wmTemp = document.getElementById('wm-temp');
  const wmCondition = document.getElementById('wm-condition');
  const wmFeels = document.getElementById('wm-feels');
  const wmHumidity = document.getElementById('wm-humidity');
  const wmWind = document.getElementById('wm-wind');
  const wmVisibility = document.getElementById('wm-visibility');
  const wmPressure = document.getElementById('wm-pressure');

  const weSunrise = document.getElementById('we-sunrise');
  const weSunset = document.getElementById('we-sunset');
  const weFeels = document.getElementById('we-feels');
  const weClouds = document.getElementById('we-clouds');
  const weMax = document.getElementById('we-max');
  const weMin = document.getElementById('we-min');

  function showError(msg) {
    errorMsg.textContent = '⚠️ ' + msg;
    errorMsg.classList.remove('hidden');
    weatherResults.classList.add('hidden');
  }

  function showResults(data) {
    errorMsg.classList.add('hidden');
    const tz = data.timezone || 0;
    const icon = getIcon(data.weather[0].icon, data.weather[0].main);

    wmCity.textContent = `${data.name}, ${data.sys.country}`;
    wmDate.textContent = `Updated: ${getCurrentFormattedTime()}`;
    wmIcon.textContent = icon;
    wmTemp.textContent = formatTemp(data.main.temp);
    wmCondition.textContent = data.weather[0].description.replace(/\b\w/g, c => c.toUpperCase());
    wmFeels.textContent = `Feels like ${formatTemp(data.main.feels_like)}`;
    wmHumidity.textContent = `${data.main.humidity}%`;
    wmWind.textContent = `${formatWind(data.wind.speed)} ${windDir(data.wind.deg || 0)}`;
    wmVisibility.textContent = data.visibility ? `${(data.visibility / 1000).toFixed(1)} km` : 'N/A';
    wmPressure.textContent = `${data.main.pressure} hPa`;

    weSunrise.textContent = formatTime(data.sys.sunrise, tz);
    weSunset.textContent = formatTime(data.sys.sunset, tz);
    weFeels.textContent = formatTemp(data.main.feels_like);
    weClouds.textContent = `${data.clouds.all}%`;
    weMax.textContent = formatTemp(data.main.temp_max);
    weMin.textContent = formatTemp(data.main.temp_min);

    weatherResults.classList.remove('hidden');
    weatherResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function doSearch() {
    const city = searchInput.value.trim();
    if (!city) { showError('Please enter a city name.'); return; }

    searchBtn.disabled = true;
    searchBtn.textContent = 'Searching…';

    try {
      const data = await fetchCurrentWeather(city);
      showResults(data);
      searchInput.value = '';
    } catch (err) {
      showError('City not found. Please check the spelling and try again.');
    } finally {
      searchBtn.disabled = false;
      searchBtn.textContent = 'Search';
    }
  }

  searchBtn.addEventListener('click', doSearch);
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') doSearch();
  });

  // Auto-load Karachi on page load as a demo
  fetchCurrentWeather('Karachi').then(showResults).catch(() => {});
})();

/* ============================================================
   CONTACT PAGE — form UX enhancement
   ============================================================ */
(function initContactPage() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const successBanner = document.getElementById('form-success');

  form.addEventListener('submit', (e) => {
    // The form uses mailto: — it opens email client
    // Show success banner as visual feedback
    if (successBanner) {
      setTimeout(() => {
        successBanner.style.display = 'block';
      }, 500);
    }
  });
})();
