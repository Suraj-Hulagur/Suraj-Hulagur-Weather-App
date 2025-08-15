const WEATHER_CODES = {
  0: ['Clear sky', '☀️'],
  1: ['Mainly clear', '🌤️'],
  2: ['Partly cloudy', '⛅'],
  3: ['Overcast', '☁️'],
  45: ['Fog', '🌫️'],
  48: ['Depositing rime fog', '🌫️'],
  51: ['Light drizzle', '🌦️'],
  53: ['Drizzle', '🌦️'],
  55: ['Dense drizzle', '🌦️'],
  56: ['Freezing drizzle', '🌧️'],
  57: ['Heavy freezing drizzle', '🌧️'],
  61: ['Slight rain', '🌦️'],
  63: ['Moderate rain', '🌧️'],
  65: ['Heavy rain', '🌧️'],
  66: ['Freezing rain', '🌧️'],
  67: ['Heavy freezing rain', '🌧️'],
  71: ['Slight snow', '🌨️'],
  73: ['Snow', '🌨️'],
  75: ['Heavy snow', '🌨️'],
  77: ['Snow grains', '🌨️'],
  80: ['Slight shower', '🌦️'],
  81: ['Shower', '🌦️'],
  82: ['Heavy shower', '⛈️'],
  85: ['Slight snow shower', '🌨️'],
  86: ['Heavy snow shower', '🌨️'],
  95: ['Thunderstorm', '⛈️'],
  96: ['Thunderstorm hail', '⛈️'],
  99: ['Severe thunderstorm', '⛈️'],
};

function getWeatherEmoji(code) {
  return WEATHER_CODES[code] ? WEATHER_CODES[code][1] : '🌍';
}
function getWeatherDesc(code) {
  return WEATHER_CODES[code] ? WEATHER_CODES[code] : 'Weather data';
}
function formatHour(str) {
  return new Date(str).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
function formatDay(str) {
  return new Date(str).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}
function getAQIDesc(usAqi) {
  if (usAqi == null) return '-';
  if (usAqi <= 50) return 'Good 🟢';
  if (usAqi <= 100) return 'Moderate 🟡';
  if (usAqi <= 150) return 'Unhealthy for Sensitive Groups 🟠';
  if (usAqi <= 200) return 'Unhealthy 🔴';
  if (usAqi <= 300) return 'Very Unhealthy 🟣';
  return 'Hazardous ⚫';
}
function getUVAdvice(uv) {
  if (uv == null) return '-';
  if (uv >= 11) return 'Extreme UV. Avoid outdoor activities!';
  if (uv >= 8) return 'Very high UV. Use SPF 50+, hat, sunglasses.';
  if (uv >= 6) return 'High UV. Apply sunscreen and minimize midday sun.';
  if (uv >= 3) return 'Moderate UV. Take precautions for long exposure.';
  return 'Low UV.';
}
function getAQIAdvice(aqi) {
  if (aqi == null) return '';
  if (aqi <= 50) return 'Air quality is good.';
  if (aqi <= 100) return 'Air quality moderate.';
  if (aqi <= 150) return 'Sensitive individuals limit outdoor time.';
  if (aqi <= 200) return 'Everyone should reduce prolonged exertion outdoors.';
  return 'Hazardous air quality. Stay indoors.';
}
function getDeterministicAdvice({ temp, windspeed, precipitation_probability, uv_index, humidity, aqi }) {
  if (precipitation_probability != null && precipitation_probability > 60) {
    return "Rain likely—bring an umbrella. No outdoor laundry.";
  }
  if (uv_index != null && uv_index > 6) {
    return "UV high—wear sunscreen and avoid peak sun.";
  }
  if (windspeed != null && windspeed > 20) {
    return "Windy—avoid outdoor cycling or fitness.";
  }
  if (humidity != null && humidity > 80) {
    return "Very humid—hydrate well, avoid strenuous activity.";
  }
  if (aqi != null && aqi > 100) {
    return "Air quality moderate/bad—limit outdoor activity.";
  }
  if (temp > 35) {
    return "Very hot—avoid midday sun, drink water.";
  }
  if (temp < 12) {
    return "Cool—consider a jacket outdoors.";
  }
  return "Weather looks good—enjoy your day!";
}
async function fetchWeather(params) {
  let query = params.city ? `city=${encodeURIComponent(params.city)}` : `lat=${params.lat}&lon=${params.lon}`;
  const res = await fetch(`/api/weather?${query}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data;
}

function displayCurrent(data) {
  const { temp, weathercode, windspeed, uv_index, precipitation_probability, humidity, aqi } = data.current;
  document.getElementById("current-weather").innerHTML = `
    <div class="flex flex-col md:flex-row gap-6 items-center justify-between px-4 py-5 rounded-xl bg-white bg-opacity-70 shadow">
      <div class="flex flex-col items-center justify-center md:items-start gap-1">
        <span class="text-5xl font-bold text-gray-800">${getWeatherEmoji(weathercode)} ${Math.round(temp)}°C</span>
        <span class="text-lg font-semibold text-gray-900">${getWeatherDesc(weathercode)}</span>
        <span class="text-md text-gray-600">Wind: ${Math.round(windspeed)} km/h | Humidity: ${humidity != null ? Math.round(humidity) : '-'}%</span>
        <span class="text-md text-gray-600">
          Rain chance: ${precipitation_probability != null ? Math.round(precipitation_probability) : '-'}%
| UV: ${typeof uv_index === "number" ? uv_index.toFixed(2) : '-'} <span class="text-xs text-gray-500">(only during day)</span>

          | AQI: ${
            aqi && aqi.us_aqi != null 
            ? `<span style="color:${aqi.us_aqi <= 50 ? '#25c725' : aqi.us_aqi <= 100 ? '#e7c515' : aqi.us_aqi <= 150 ? '#ef8250' : '#ee2222'};">${getAQIDesc(aqi.us_aqi)}</span>` 
            : '-' }
        </span>
      </div>
    </div>
  `;
}

function displayHourly(data) {
  let now = new Date();
  let idx = data.hourly.findIndex(h => new Date(h.time) > now);
  let slice = data.hourly.slice(idx, idx + 12); // Next 12 hours
  document.getElementById("hourly-forecast").innerHTML = slice.map((h, i) => `
    <div>
      <span class="text-[15px] font-bold text-gray-600">${formatHour(h.time)}</span>
      <span class="text-[30px]">${getWeatherEmoji(h.weathercode)}</span>
      <span class="font-semibold text-blue-800">${Math.round(h.temp)}°C</span>
      <span class="text-[12px] text-gray-700">${getWeatherDesc(h.weathercode)}</span>
      <span class="text-[13px] text-blue-500">${Math.round(h.precipitation_probability)}% 🌧️</span>
      ${typeof h.uv_index === "number" && h.uv_index > 0
        ? `<span class="text-[13px] text-yellow-700">UV: ${h.uv_index.toFixed(2)}${h.uv_index >= 6 ? ' ☀️' : ''}</span>`
        : ''
      }
      <span class="text-[13px] text-green-600">${getAQIDesc(h.aqi.us_aqi)}</span>
      <span class="text-[12px] text-gray-500">💨 ${Math.round(h.windspeed)}km/h</span>
      <span class="text-[12px] text-gray-500">💧 ${h.humidity != null ? Math.round(h.humidity) : "-"}%</span>
    </div>
  `).join('');
}

function displayDaily(data) {
  document.getElementById("five-day-outlook").innerHTML = data.daily.map(d => `
    <div class="rounded-lg border border-gray-200 bg-white bg-opacity-80 p-2 text-center min-w-[88px]">
      <div class="font-semibold text-gray-800">${formatDay(d.date)}</div>
      <div class="text-lg font-bold text-blue-600">${Math.round(d.tmax)}° / ${Math.round(d.tmin)}°</div>
      <div class="text-md text-yellow-700">🌞 UV: ${d.uv_index_max}</div>
      <div class="text-sm text-gray-700">Rain: ${Math.round(d.precipitation_sum)}mm</div>
      <div class="text-sm text-gray-700">Wind: ${Math.round(d.windspeed_max)}km/h</div>
    </div>
  `).join('');
}

function displayAdvice(data) {
  document.getElementById("chatbot-advice").innerHTML = `
    <div class="rounded-xl px-4 py-3 bg-blue-50 text-gray-900 text-lg font-semibold flex items-center gap-2">
      💡 ${getDeterministicAdvice(data.current)}
    </div>
  `;
}
function showError(msg) {
  document.getElementById("current-weather").innerHTML = `
    <div class="rounded-xl bg-red-100 text-red-800 px-4 py-3">${msg}</div>
  `;
}
function displayCityName(data) {
  document.getElementById("locationName").textContent = data.city;
}
function displayBestOutdoorWindow(hourly) {
  let bestIndex = -1, scoreMax = -1;
  for (let i = 0; i < hourly.length-2; ++i) {
    let a = hourly[i], b = hourly[i+1], c = hourly[i+2];
    let rain = a.precipitation_probability + b.precipitation_probability + c.precipitation_probability;
    let sun = (a.temp + b.temp + c.temp)/3;
    let uv = (a.uv_index + b.uv_index + c.uv_index)/3;
    let wind = (a.windspeed + b.windspeed + c.windspeed)/3;
    let aqi = (a.aqi.us_aqi ?? 0 + b.aqi.us_aqi ?? 0 + c.aqi.us_aqi ?? 0)/3;
    let score = 0;
    if (rain < 20) score += 3;
    if (sun > 22 && sun < 33) score += 2;
    if (wind < 18) score += 1;
    if (uv < 7) score += 1;
    if (aqi < 70) score += 1;
    if (score > scoreMax) { scoreMax = score; bestIndex = i; }
  }
  if (scoreMax > 4 && bestIndex !== -1) {
    let start = formatHour(hourly[bestIndex].time);
    let end = formatHour(hourly[bestIndex+2].time);
    document.getElementById("bestOutdoor").innerHTML = `<div class="bg-green-100 text-green-900 rounded py-1 px-3 text-sm font-bold">Best outdoor window: ${start} - ${end}</div>`;
  } else {
    document.getElementById("bestOutdoor").innerHTML = '';
  }
}

async function startApp() {
  let fallback = false;
  try {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        try {
          const data = await fetchWeather({ lat: pos.coords.latitude, lon: pos.coords.longitude });
          displayCityName(data);
          displayCurrent(data);
          displayHourly(data);
          displayDaily(data);
          displayAdvice(data);
          displayBestOutdoorWindow(data.hourly);
        } catch (e) { showError(e.message); }
      }, async (err) => {
        fallback = true;
        document.getElementById("locationName").textContent = "Enter City:";
      });
    } else {
      fallback = true;
      document.getElementById("locationName").textContent = "Enter City:";
    }
  } catch (e) { showError(e.message); }
}
document.getElementById("searchBtn").addEventListener("click", async () => {
  const city = document.getElementById("city").value.trim();
  if (!city) return showError("Please enter a city.");
  try {
    const data = await fetchWeather({ city });
    displayCityName(data);
    displayCurrent(data);
    displayHourly(data);
    displayDaily(data);
    displayAdvice(data);
    displayBestOutdoorWindow(data.hourly);
  } catch (e) {
    showError(e.message);
  }
});
document.getElementById("city").addEventListener("keyup", (e) => {
  if (e.key === "Enter") document.getElementById("searchBtn").click();
});
document.getElementById("askBtn").addEventListener("click", async () => {
  const question = document.getElementById("chatInput").value.trim().toLowerCase();
  if (!question) return;
  const city = document.getElementById("locationName").textContent;
  try {
    const data = await fetchWeather({ city });
    let reply = "";
    if (question.includes("laundry") || question.includes("dry clothes")) {
      if (data.current.precipitation_probability > 60) reply = "Don’t dry clothes outside. Rain is likely.";
      else reply = "Should be fine to do laundry today; low rain probability.";
    } else if (question.includes("cycling") || question.includes("bike")) {
      if (data.current.windspeed > 20) reply = "Winds above safe cycling threshold—postpone outdoor ride.";
      else reply = "Cycling looks good based on wind and weather.";
    } else if (question.includes("run") || question.includes("jog")) {
      if (data.current.precipitation_probability > 50) reply = "Rain expected soon—prefer indoor run.";
      else if (data.current.uv_index > 6) reply = "UV index high—run outside early or late.";
      else reply = "It’s a good time for a run!";
    } else if (question.includes("uv") || question.includes("sunburn")) {
      reply = getUVAdvice(data.current.uv_index);
    } else if (question.includes("air quality") || question.includes("aqi")) {
      reply = getAQIAdvice(data.current.aqi.us_aqi ?? null)
    } else {
      reply = getDeterministicAdvice(data.current);
    }
    document.getElementById("chatHistory").innerHTML += `
      <div class="my-2"><strong class="text-primary">You:</strong> ${question}</div>
      <div class="my-2 bg-blue-50 text-gray-900 rounded p-2"><strong>Coach:</strong> ${reply}</div>
    `;
    document.getElementById("chatInput").value = "";
    document.getElementById("chatHistory").scrollTop = document.getElementById("chatHistory").scrollHeight;
  } catch (e) {
    showError(e.message);
  }
});
window.onload = startApp;
