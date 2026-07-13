# Skyline Weather Dashboard

A responsive weather dashboard that lets users sign in, search for a city, and view live current conditions with a five-day forecast.

## Features

- Simple client-side login flow
- City search with live geocoding
- Current temperature, conditions, humidity, and wind speed
- Five-day forecast
- Responsive design for desktop and mobile
- Clear loading and error states

## Technologies

- HTML5
- CSS3
- JavaScript (ES6+)
- [Open-Meteo](https://open-meteo.com/) geocoding and forecast APIs

## Run locally

Because the login page loads `users.json`, serve the project through a local HTTP server rather than opening the HTML file directly.

### VS Code Live Server

1. Open this project folder in VS Code.
2. Install the **Live Server** extension if needed.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Open the address shown by Live Server in your browser.

## Demo credentials

| Username | Password |
| --- | --- |
| `admin` | `password123` |
| `student` | `jsbasic2026` |

## Project structure

```text
.
├── index.html          # Login page
├── style.css           # Login-page styles
├── login.js            # Login validation and redirect
├── users.json          # Demo user data
├── dashboard.html      # Weather dashboard
├── dashboard.css       # Dashboard styles
└── dashboard.js        # Weather search and forecast logic
```

## Notes

This is a front-end demonstration project. The credentials in `users.json` are visible to anyone who can access the files, so this login approach must not be used for a real production application. Production authentication requires a secure backend and hashed passwords.

