const welcome = document.getElementById("welcome");
const cityInput = document.getElementById("city");
const searchButton = document.getElementById("searchBtn");
const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const weather = document.getElementById("weather");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const forecast = document.getElementById("forecast");

const username = sessionStorage.getItem("weatherDashboardUser");
welcome.textContent = username ? `Welcome back, ${username}` : "Welcome to Skyline";

const message = document.createElement("p");
message.className = "message";
message.setAttribute("role", "status");
document.querySelector(".hero").appendChild(message);

const weatherCodes = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Foggy", 48: "Icy fog", 51: "Light drizzle", 53: "Drizzle",
    55: "Heavy drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain",
    71: "Light snow", 73: "Snow", 75: "Heavy snow", 80: "Rain showers",
    81: "Rain showers", 82: "Heavy showers", 95: "Thunderstorm"
};

function describeWeather(code) {
    return weatherCodes[code] || "Unknown conditions";
}

function formatDay(date) {
    return new Intl.DateTimeFormat(undefined, { weekday: "short" })
        .format(new Date(`${date}T12:00:00`));
}

function renderForecast(daily) {
    forecast.innerHTML = "";
    daily.time.slice(0, 5).forEach(function (date, index) {
        const card = document.createElement("article");
        card.className = "forecast-day";
        card.innerHTML = `<strong>${formatDay(date)}</strong><p>${describeWeather(daily.weather_code[index])}</p><p>${Math.round(daily.temperature_2m_max[index])}\\u00b0 / ${Math.round(daily.temperature_2m_min[index])}\\u00b0C</p>`;
        forecast.appendChild(card);
    });
}

async function searchWeather() {
    const query = cityInput.value.trim();
    if (!query) {
        message.textContent = "Enter a city name to search.";
        cityInput.focus();
        return;
    }

    message.textContent = "Loading weather...";
    searchButton.disabled = true;

    try {
        const placeResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`);
        if (!placeResponse.ok) throw new Error("Location lookup failed.");

        const placeData = await placeResponse.json();
        const place = placeData.results && placeData.results[0];
        if (!place) throw new Error("City not found. Try a more specific name.");

        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`);
        if (!weatherResponse.ok) throw new Error("Weather data could not be loaded.");

        const data = await weatherResponse.json();
        const current = data.current;

        cityName.textContent = place.admin1 ? `${place.name}, ${place.admin1}` : place.name;
        temperature.textContent = `${Math.round(current.temperature_2m)}\\u00b0C`;
        weather.textContent = describeWeather(current.weather_code);
        humidity.textContent = `Humidity: ${current.relative_humidity_2m}%`;
        wind.textContent = `Wind speed: ${Math.round(current.wind_speed_10m)} km/h`;
        renderForecast(data.daily);
        message.textContent = "";
    } catch (error) {
        console.error(error);
        message.textContent = error.message || "Something went wrong. Please try again.";
    } finally {
        searchButton.disabled = false;
    }
}

searchButton.addEventListener("click", searchWeather);
cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") searchWeather();
});
