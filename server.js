require('dotenv').config();
const express = require('express');
const axios = require('axios');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

async function getCoordsFromCity(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const resp = await axios.get(url);
  if (!resp.data.results || !resp.data.results.length) throw new Error('City not found');
  const { latitude, longitude, name, country } = resp.data.results[0];
  return { latitude, longitude, name, country };
}

// Helper to find closest hourly index by comparing date-times
function getClosestHourIdx(currentTimeStr, timeArray) {
  let target = new Date(currentTimeStr).getTime();
  let minDiff = Infinity, closestIdx = -1;
  for (let i = 0; i < timeArray.length; i++) {
    let diff = Math.abs(new Date(timeArray[i]).getTime() - target);
    if (diff < minDiff) {
      minDiff = diff;
      closestIdx = i;
    }
  }
  return closestIdx;
}

app.get('/api/weather', async (req, res) => {
  try {
    let { city, lat, lon } = req.query;
    let coords = {};
    let locationName = 'Your Location';

    if (lat && lon) {
      coords.latitude = lat;
      coords.longitude = lon;
    } else if (city) {
      const parsed = await getCoordsFromCity(city);
      coords = parsed;
      locationName = `${parsed.name}, ${parsed.country}`;
    } else {
      return res.status(400).json({ error: 'city or coords required' });
    }

    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const tomorrow = new Date(now.getTime() + 86400000).toISOString().slice(0, 10);

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&hourly=temperature_2m,precipitation_probability,weathercode,uv_index,relative_humidity_2m,windspeed_10m&daily=temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_sum,windspeed_10m_max&current_weather=true&timezone=auto`;

    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${coords.latitude}&longitude=${coords.longitude}&hourly=pm10,pm2_5,us_aqi,european_aqi&timezone=auto`;

    const [weatherResp, aqResp] = await Promise.all([
      axios.get(weatherUrl),
      axios.get(aqUrl)
    ]);

    const weather = weatherResp.data;
    const air = aqResp.data;

    // Map air quality data by hour time string
    let aqiHourMap = {};
    if (air && air.hourly) {
      air.hourly.time.forEach((t, i) => {
        aqiHourMap[t] = {
          us_aqi: air.hourly.us_aqi ? air.hourly.us_aqi[i] : null,
          european_aqi: air.hourly.european_aqi ? air.hourly.european_aqi[i] : null,
          pm10: air.hourly.pm10 ? air.hourly.pm10[i] : null,
          pm2_5: air.hourly.pm2_5 ? air.hourly.pm2_5[i] : null,
        };
      });
    }

    // Find closest hourly index for current_weather time
    const currIdx = getClosestHourIdx(weather.current_weather.time, weather.hourly.time);

    const result = {
      city: locationName,
      coords: { lat: coords.latitude, lon: coords.longitude },
      current: {
        time: weather.current_weather.time,
        temp: weather.current_weather.temperature,
        weathercode: weather.current_weather.weathercode,
        windspeed: weather.current_weather.windspeed,
        uv_index: weather.hourly.uv_index 
          ? weather.hourly.uv_index[currIdx]
          : null,
        precipitation_probability: weather.hourly.precipitation_probability
          ? weather.hourly.precipitation_probability[currIdx]
          : null,
        humidity: weather.hourly.relative_humidity_2m
          ? weather.hourly.relative_humidity_2m[currIdx]
          : null,
        aqi: air.hourly && aqiHourMap[weather.hourly.time[currIdx]]
          ? aqiHourMap[weather.hourly.time[currIdx]]
          : {},
      },
      hourly: weather.hourly.time.map((t, idx) => ({
        time: t,
        temp: weather.hourly.temperature_2m[idx],
        weathercode: weather.hourly.weathercode[idx],
        precipitation_probability: weather.hourly.precipitation_probability[idx],
        uv_index: weather.hourly.uv_index ? weather.hourly.uv_index[idx] : null,
        windspeed: weather.hourly.windspeed_10m[idx],
        humidity: weather.hourly.relative_humidity_2m[idx],
        aqi: aqiHourMap[t] || {},
      })),
      daily: weather.daily.time.map((d, idx) => ({
        date: d,
        tmax: weather.daily.temperature_2m_max[idx],
        tmin: weather.daily.temperature_2m_min[idx],
        uv_index_max: weather.daily.uv_index_max[idx],
        precipitation_sum: weather.daily.precipitation_sum[idx],
        windspeed_max: weather.daily.windspeed_10m_max[idx],
      }))
    };

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
});

// Serve index.html fallback
app.get('*', (req, res) => {
  res.sendFile(path.resolve(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on http://localhost:' + PORT));
