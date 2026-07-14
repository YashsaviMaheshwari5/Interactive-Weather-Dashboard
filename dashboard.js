const welcome = document.getElementById("welcome");
const cityInput = document.getElementById("city");
const searchButton = document.getElementById("searchBtn");
const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const weather = document.getElementById("weather");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const updated = document.getElementById("updated");
const forecast = document.getElementById("forecast");
const locationButton = document.getElementById("locationBtn");
const celsiusButton = document.getElementById("celsiusBtn");
const fahrenheitButton = document.getElementById("fahrenheitBtn");
const signOutButton = document.getElementById("signOutBtn");

const username = sessionStorage.getItem("weatherDashboardUser");
if (!username) {
    window.location.replace("index.html");
}
welcome.textContent = username ? `Welcome back, ${username}` : "Welcome to Skyline";
let unit = localStorage.getItem("weatherDashboardUnit") || "celsius";
let lastResult = null;

const message = document.createElement("p");
message.className = "message";
message.setAttribute("role", "status");
document.querySelector(".hero").appendChild(message);

const weatherCodes = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Foggy", 48: "Icy fog", 51: "Light drizzle", 53: "Drizzle",
    55: "Heavy drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain",
    71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
    80: "Rain showers", 81: "Rain showers", 82: "Heavy showers",
    85: "Snow showers", 86: "Heavy snow showers", 95: "Thunderstorm",
    96: "Thunderstorm with hail", 99: "Severe thunderstorm with hail"
};

function describeWeather(code) {
    return weatherCodes[code] || "Unknown conditions";
}

function formatDay(date) {
    return new Intl.DateTimeFormat(undefined, { weekday: "short" })
        .format(new Date(`${date}T12:00:00`));
}

function temperatureValue(value) {
    return unit === "fahrenheit" ? Math.round((value * 9) / 5 + 32) : Math.round(value);
}

function temperatureUnit() {
    return unit === "fahrenheit" ? "°F" : "°C";
}

function renderForecast(daily) {
    forecast.innerHTML = "";
    daily.time.slice(0, 5).forEach(function (date, index) {
        const card = document.createElement("article");
        card.className = "forecast-day";
        card.innerHTML = `<strong>${formatDay(date)}</strong><p>${describeWeather(daily.weather_code[index])}</p><p>${temperatureValue(daily.temperature_2m_max[index])}° / ${temperatureValue(daily.temperature_2m_min[index])}°${temperatureUnit().slice(1)}</p>`;
        forecast.appendChild(card);
    });
}

function renderWeather(place, data) {
    const current = data.current;
    cityName.textContent = place.admin1 ? `${place.name}, ${place.admin1}` : place.name;
    temperature.textContent = `${temperatureValue(current.temperature_2m)}${temperatureUnit()}`;
    weather.textContent = describeWeather(current.weather_code);
    humidity.textContent = `Humidity: ${current.relative_humidity_2m}%`;
    wind.textContent = `Wind speed: ${Math.round(current.wind_speed_10m)} km/h`;
    updated.textContent = `Last updated: ${new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(current.time))}`;
    renderForecast(data.daily);
}

async function loadWeather(place) {
    const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`);
    if (!weatherResponse.ok) throw new Error("Weather data could not be loaded.");
    const data = await weatherResponse.json();
    lastResult = { place, data };
    renderWeather(place, data);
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

        await loadWeather(place);
        message.textContent = "";
    } catch (error) {
        console.error(error);
        message.textContent = error.message || "Something went wrong. Please try again.";
    } finally {
        searchButton.disabled = false;
    }
}

function useCurrentLocation() {
    if (!navigator.geolocation) {
        message.textContent = "Location is not supported by this browser.";
        return;
    }
    message.textContent = "Finding your location...";
    locationButton.disabled = true;
    navigator.geolocation.getCurrentPosition(async function (position) {
        try {
            await loadWeather({ name: "Your location", latitude: position.coords.latitude, longitude: position.coords.longitude });
            message.textContent = "";
        } catch (error) {
            console.error(error);
            message.textContent = error.message || "Something went wrong. Please try again.";
        } finally {
            locationButton.disabled = false;
        }
    }, function () {
        message.textContent = "We couldn't access your location. Search for a city instead.";
        locationButton.disabled = false;
    }, { enableHighAccuracy: false, timeout: 10000 });
}

function setUnit(nextUnit) {
    unit = nextUnit;
    localStorage.setItem("weatherDashboardUnit", unit);
    celsiusButton.classList.toggle("is-active", unit === "celsius");
    fahrenheitButton.classList.toggle("is-active", unit === "fahrenheit");
    celsiusButton.setAttribute("aria-pressed", String(unit === "celsius"));
    fahrenheitButton.setAttribute("aria-pressed", String(unit === "fahrenheit"));
    if (lastResult) renderWeather(lastResult.place, lastResult.data);
}

searchButton.addEventListener("click", searchWeather);
cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") searchWeather();
});
locationButton.addEventListener("click", useCurrentLocation);
celsiusButton.addEventListener("click", function () { setUnit("celsius"); });
fahrenheitButton.addEventListener("click", function () { setUnit("fahrenheit"); });
signOutButton.addEventListener("click", function () {
    sessionStorage.removeItem("weatherDashboardUser");
    window.location.replace("index.html");
});
setUnit(unit);
