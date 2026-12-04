
const cityInput = document.getElementById("cityInput");
const error = document.getElementById("error");

// Weather icon and description
function getWeatherInfo(code) {

    if (code === 0) return ["☀️", "Clear Sky"];
    if (code <= 3) return ["⛅", "Partly Cloudy"];
    if (code <= 48) return ["🌫️", "Foggy"];
    if (code <= 57) return ["🌦️", "Drizzle"];
    if (code <= 67) return ["🌧️", "Rain"];
    if (code <= 77) return ["❄️", "Snow"];
    if (code <= 82) return ["🌧️", "Rain Showers"];
    if (code <= 86) return ["🌨️", "Snow Showers"];
    if (code >= 95) return ["⛈️", "Thunderstorm"];

    return ["🌤️", "Cloudy"];
}

// Search weather
async function getWeather() {

    const city = cityInput.value.trim();

    error.textContent = "";

    if (city === "") {
        error.textContent = "Please enter a city name!";
        return;
    }

    if (!/^[\p{L}\p{M} .'-]+$/u.test(city)) {
        error.textContent = "Please enter a valid city name!";
        return;
    }

    try {

        error.textContent = "Loading weather...";

        // Step 1: Get city location
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);
        if (!geoResponse.ok) throw new Error("Unable to find city.");

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Try another city.");
        }

        const location = geoData.results[0];

        // Step 2: Get weather details
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);
        if (!weatherResponse.ok) throw new Error("Weather data unavailable.");

        const data = await weatherResponse.json();

        // Step 3: Display current weather
        const current = data.current;
        const info = getWeatherInfo(current.weather_code);

        document.getElementById("cityName").textContent =
            location.name + ", " + (location.country || "");

        document.getElementById("weatherIcon").textContent = info[0];

        document.getElementById("temperature").textContent =
            Math.round(current.temperature_2m) + "°C";

        document.getElementById("description").textContent = info[1];

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m;

        document.getElementById("wind").textContent =
            current.wind_speed_10m;

        // Step 4: Display 5-day forecast
        const forecast = document.getElementById("forecast");

        forecast.innerHTML = "";

        data.daily.time.forEach((date, index) => {

            const dayInfo = getWeatherInfo(
                data.daily.weather_code[index]
            );

            const card = document.createElement("div");
            card.className = "forecast-card";

            const day = new Date(date + "T12:00:00")
                .toLocaleDateString("en-US", {
                    weekday: "short"
                });

            card.innerHTML = `
                <h3>${day}</h3>
                <p>${dayInfo[0]}</p>
                <p>${dayInfo[1]}</p>
                <p>
                    ${Math.round(data.daily.temperature_2m_max[index])}° /
                    ${Math.round(data.daily.temperature_2m_min[index])}°
                </p>
            `;

            forecast.appendChild(card);

        });

        error.textContent = "";

    } catch (err) {

        error.textContent = err.message;

    }
}
