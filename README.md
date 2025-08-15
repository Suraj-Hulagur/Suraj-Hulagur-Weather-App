# Suraj-Hulagur-Weather-App

A clean and user-friendly weather app that provides real-time weather and air quality information. It includes a simple rule-based chatbot called Weather Coach that gives advice based on the latest weather data. The app uses free Open-Meteo APIs and modern web technologies for a smooth and fast experience.

---

## Project Structure

```
Suraj Hulagur Weather App
│
├── README.md
├── package.json
├── server.js
├── public/
│   ├── index.html
│   ├── script.js
│   └── styles.css
```

---

## Features

- **Search any city** or use your current location automatically.
- **Current weather:** temperature, humidity, wind speed, UV index, chance of rain, air quality index (AQI).
- **Hourly forecast** for the next 12 hours with detailed info.
- **5-day weather outlook:** shows highs/lows, UV index, rainfall, and wind.
- **Responsive design** using Tailwind CSS – works on desktop and mobile.
- **Rule-based chatbot (Weather Coach):** answers simple questions about running, cycling, laundry, UV safety, and air quality.
- **Best time window** suggestions for outdoor activities, based on weather.
- **Fast loading and smooth UI.**

---

## File Overview

| File            | Purpose                                                                                | Technology/Notes                               |
|-----------------|----------------------------------------------------------------------------------------|------------------------------------------------|
| `index.html`    | Main webpage and user interface; includes chat window. Uses Tailwind CSS for styling.  | Responsive layout and modern look.             |
| `styles.css`    | Custom CSS for cards, animations, scrollbars, and responsive tweaks.                   | Adds polish and smoothness beyond Tailwind.    |
| `script.js`     | Fetches weather data, renders forecasts, manages the chatbot, and handles UI events.   | Rule-based chatbot logic, dynamic UI updates.  |
| `server.js`     | Express backend – fetches weather and air quality from Open-Meteo, serves to frontend. | No API keys required.                          |
| `package.json`  | Backend dependencies and project scripts.                                              | Backend setup details.                         |
| `README.md`     | Project description and instructions.                                                  | This file!                                     |

---

## Weather Coach Chatbot

- Uses a **rule-based system** to answer a handful of weather-related questions.
- Cannot understand complex natural language like an AI-powered chatbot.
- Focuses on practical advice for cycling, running, laundry, UV safety, and air quality.
- No AI/NLP chatbot included in this project.

---

## How to Run

1. **Clone or download** this project.
2. Run `npm install` in the root folder.
3. Start the server: `node server.js` or `npm start`.
4. Open [http://localhost:3000](http://localhost:3000) in your browser.
5. Allow location access or enter a city to view weather, forecast, and chat with Weather Coach.

---

## Additional Notes

- All weather and air quality data is fetched from free Open-Meteo APIs.
- The interface is clean, fast, and easy to use.
- The chatbot answers only specific weather-related questions.

---

