const API_KEY = "6305f692e2af53d451c8ec7de4dcf860";

const btn = document.getElementById("getWeather");
const input = document.getElementById("cityInput");
const loader = document.getElementById("loader");

let chartInstance = null;

btn.addEventListener("click", getWeather);

input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") getWeather();
});

async function getWeather() {
    const city = input.value.trim();

    if (!city) {
        alert("Введіть місто");
        return;
    }

    loader.classList.remove("hidden");

    try {
        const weatherRes = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=ua`
        );

        const weatherData = await weatherRes.json();

        if (weatherData.cod !== 200) {
            throw new Error(weatherData.message);
        }

        const forecastRes = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric&lang=ua`
        );

        const forecastData = await forecastRes.json();

        showCurrent(weatherData);
        showForecast(forecastData);

    } catch (error) {
        alert(error.message);
    } finally {
        loader.classList.add("hidden");
    }
}

function showCurrent(data) {
    document.getElementById("currentWeather").innerHTML = `
        <h2>${data.name}</h2>
        <p>${Math.round(data.main.temp)}°C</p>
        <p>${data.weather[0].description}</p>
    `;
}

function showForecast(forecast) {
    const now = new Date();

    const filtered = forecast.list.filter(item => {
        const itemDate = new Date(item.dt_txt);
        return itemDate >= now;
    });

    const todayData = filtered.slice(0, 8);

    renderChart(todayData);
    
    const daily = {};

    forecast.list.forEach(item => {
        const date = item.dt_txt.split(" ")[0];

        if (!daily[date]) {
            daily[date] = item;
        }
    });

    renderDays(daily);
}

function renderChart(data) {
    const labels = data.map(i =>
        i.dt_txt.split(" ")[1].slice(0, 5)
    );

    const temps = data.map(i => Math.round(i.main.temp));

    const container = document.getElementById("todayChart");
    container.innerHTML = "<canvas id='chart'></canvas>";

    const ctx = document.getElementById("chart").getContext("2d");

    if (chartInstance) chartInstance.destroy();

    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, "rgba(255, 200, 0, 0.5)");
    gradient.addColorStop(1, "rgba(255, 200, 0, 0)");

    chartInstance = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                data: temps,
                borderColor: "#ffc800",
                backgroundColor: gradient,
                fill: true,
                tension: 0.4,
                pointRadius: 3
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } }
        }
    });
}

function renderDays(data) {
    const container = document.getElementById("weeklyForecast");
    container.innerHTML = "";

    Object.values(data).slice(1, 6).forEach(day => {
        const iconCode = day.weather[0].main;

        const iconMap = {
            Clear: "☀️",
            Clouds: "☁️",
            Rain: "🌧️",
            Snow: "❄️",
            Thunderstorm: "⛈️"
        };

        const icon = iconMap[iconCode] || "🌤️";

        container.innerHTML += `
            <div class="day-card">
                <p>${formatDate(day.dt_txt)}</p>
                <div style="font-size:40px">${icon}</div>
                <p>${Math.round(day.main.temp)}°C</p>
            </div>
        `;
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);

    return date.toLocaleDateString("uk-UA", {
        day: "numeric",
        month: "long"
    });
}