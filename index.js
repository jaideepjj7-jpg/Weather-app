let search=document.querySelector("#search");
let citydiv=document.querySelector("#city");
let heading=document.querySelector("#heading");
let show_temp=document.querySelector("#temp");
let show_humi=document.querySelector("#humi");
let visi=document.querySelector("#visi");
let wind=document.querySelector("#wind");
let heading1=document.querySelector("#heading1");
let icon_div= document.querySelector("#weatherIcon");
let text = document.querySelector("#Text");
let weatherinfo= document.querySelector(".weather-info");
let pressure = document.querySelector("#pressure");
let feel = document.querySelector("#feelslike");
let uv =document.querySelector("#uv-index");
let moons =document.querySelector("#moonset");
let sunr =document.querySelector("#sunrise");
let suns =document.querySelector("#sunset");
let temp_div=document.querySelector("#div_temp");
let head = document.querySelector("#head");
let cityValue = citydiv.value;
let cloud = document.querySelector("#cloud");
let isday = document.querySelector("#is_day");
let raining = document.querySelector("#raining");
const sunElement = document.querySelector("#sun");
const sunProgress = document.querySelector("#progress");

const sunriseTimeElement = document.querySelector("#sunriseTime");
const sunsetTimeElement = document.querySelector("#sunsetTime");
const sunPositionText = document.querySelector("#positionText");
let sunRiseDate;
let sunSetDate;
let sunTimezone;
let sunClockInterval;
search.onclick=()=>{
    head.style.display="block";
    div_temp.style.display="block";
    heading1.style.display="block";
    heading.innerText=citydiv.value;
    let city_search = citydiv.value;
    getWeather(citydiv.value);
    weatherinfo.style.display="grid";
}
const weatherInfo = {
    0: {
        condition: "Clear sky",
        icon: "☀️"
    },
    1: {
        condition: "Mainly clear",
        icon: "🌤️"
    },
    2: {
        condition: "Partly cloudy",
        icon: "⛅"
    },
    3: {
        condition: "Overcast",
        icon: "☁️"
    },
    45: {
        condition: "Fog",
        icon: "🌫️"
    },
    48: {
        condition: "Depositing rime fog",
        icon: "🌫️"
    },
    51: {
        condition: "Light drizzle",
        icon: "🌦️"
    },
    53: {
        condition: "Moderate drizzle",
        icon: "🌦️"
    },
    55: {
        condition: "Dense drizzle",
        icon: "🌧️"
    },
    56: {
        condition: "Light freezing drizzle",
        icon: "🌧️"
    },
    57: {
        condition: "Dense freezing drizzle",
        icon: "🌧️"
    },
    61: {
        condition: "Slight rain",
        icon: "🌧️"
    },
    63: {
        condition: "Moderate rain",
        icon: "🌧️"
    },
    65: {
        condition: "Heavy rain",
        icon: "🌧️"
    },
    66: {
        condition: "Light freezing rain",
        icon: "🌧️"
    },
    67: {
        condition: "Heavy freezing rain",
        icon: "🌧️"
    },
    71: {
        condition: "Slight snowfall",
        icon: "🌨️"
    },
    73: {
        condition: "Moderate snowfall",
        icon: "❄️"
    },
    75: {
        condition: "Heavy snowfall",
        icon: "❄️"
    },
    77: {
        condition: "Snow grains",
        icon: "🌨️"
    },
    80: {
        condition: "Slight rain showers",
        icon: "🌦️"
    },
    81: {
        condition: "Moderate rain showers",
        icon: "🌧️"
    },
    82: {
        condition: "Violent rain showers",
        icon: "⛈️"
    },
    85: {
        condition: "Slight snow showers",
        icon: "🌨️"
    },
    86: {
        condition: "Heavy snow showers",
        icon: "❄️"
    },
    95: {
        condition: "Thunderstorm",
        icon: "⛈️"
    },
    96: {
        condition: "Thunderstorm with slight hail",
        icon: "⛈️"
    },
    99: {
        condition: "Thunderstorm with heavy hail",
        icon: "⛈️"
    }
};
function getWeatherInfo(code) {
    return weatherInfo[code] || {
        condition: "Unknown weather",
        icon: "🌡️"
    };
}
async function ll_getting(cityName){
    console.log("Searching city:",cityName);
    const geoURL =`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=10&language=en&format=json`;
    const geoResponse = await fetch(geoURL);
    if(!geoResponse.ok){
        throw new Error("Geocoding API request failed");
    }
    const geoData = await geoResponse.json();
    console.log("========== GEOCODING RESPONSE ==========");
    console.log("ll_getting",geoData);
    let latitude = geoData.results[0].latitude;
    let longitude = geoData.results[0].longitude;
    let state = geoData.results[0].admin1;
    let country = geoData.results[0].country;
    let name = geoData.results[0].name;
    heading1.innerText = name +","+ state +","+ country;
    return{latitude:latitude,longitude:longitude,};
}
function getCityTime(timezone) {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    }).formatToParts(new Date());
    const result = {};
    parts.forEach(part => {
        if (part.type !== "literal") {
            result[part.type] = Number(part.value);
        }
    });
    return result;
}
function convertCityDate(value) {
    const [date, time] = value.split("T");
    const [year, month, day] = date.split("-").map(Number);
    const [hour, minute] = time.split(":").map(Number);
    return Date.UTC(
        year,
        month - 1,
        day,
        hour,
        minute
    );
}
function sunFormatTime(value) {
    const date = new Date(convertCityDate(value));
    return date.toLocaleTimeString("en-US", {
        timeZone: "UTC",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}
function updateSunTimeline(data) {
    const daily = data.daily;
    if (!daily || !daily.sunrise || !daily.sunset) {
        console.error("Sunrise/Sunset data missing!");
        return;
    }
    sunTimezone = data.timezone;
    const now = getCityTime(sunTimezone);
    const today =
        `${now.year}-${String(now.month).padStart(2, "0")}-${String(now.day).padStart(2, "0")}`;
    const todayIndex = daily.time.indexOf(today);
    if (todayIndex === -1) {
        console.error("Today's sunrise/sunset not found!");
        return;
    }
    const sunrise = daily.sunrise[todayIndex];
    const sunset = daily.sunset[todayIndex];
    if (!sunrise || !sunset) {
        console.error("Invalid sunrise/sunset!");
        return;
    }
    sunRiseDate = convertCityDate(sunrise);
    sunSetDate = convertCityDate(sunset);
    if (sunSetDate <= sunRiseDate) {
        console.error("Invalid sunrise/sunset range!");
        return;
    }
    sunriseTimeElement.textContent = sunFormatTime(sunrise);
    sunsetTimeElement.textContent = sunFormatTime(sunset);
    updateAutomaticSunPosition();
    // Update every 30 seconds
    clearInterval(sunClockInterval);
    sunClockInterval = setInterval(() => {
        updateAutomaticSunPosition();
    }, 30000);

}
function updateAutomaticSunPosition() {
    if (!sunRiseDate || !sunSetDate) return;
    const now = getCityTime(sunTimezone);
    const currentTime = Date.UTC(
        now.year,
        now.month - 1,
        now.day,
        now.hour,
        now.minute,
        now.second
    );
    let percentage =
        ((currentTime - sunRiseDate) /
        (sunSetDate - sunRiseDate)) * 100;
    percentage = Math.max(0, Math.min(100, percentage));
    sunElement.style.left = percentage + "%";
    sunProgress.style.width = percentage + "%";
    if (currentTime < sunRiseDate) {
        sunPositionText.textContent = "Before Sunrise 🌙";
    } else if (currentTime > sunSetDate) {
        sunPositionText.textContent = "After Sunset 🌙";
    } else {

        sunPositionText.textContent =
            Math.round(percentage) + "% Daylight ☀️";
    }

}
async function getWeather(cityName){
    try {
        const location = await ll_getting(cityName);
        const{latitude,longitude}=location;
        const API_URL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,uv_index,precipitation,visibility,rain,showers,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,rain,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,precipitation_probability_max&forecast_hours=12&forecast_days=7&temperature_unit=celsius&wind_speed_unit=kmh&timezone=auto`;

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Weather API Error");
        }
        
        const data = await response.json();
        
        // Update sunrise and sunset
        updateSunTimeline(data);
        
        // Update 12 hours forecast
        renderTodayForecast(data);
        
        // Update 7 days forecast
        renderWeeklyForecast(data);

        
        
        let current_temp = data.current.apparent_temperature;
        
        show_temp.innerText = current_temp+"°C";
        let feelslike_temp = current_temp + 1;
        feel.innerText = "Feels Like : "+ feelslike_temp + " °C";
        
        const icon_get = data.current.weather_code;
        const info = getWeatherInfo(icon_get);
        
        console.log("weather_code",icon_get);
        console.log("weather condition", info.condition);
        console.log("weather icon", info.icon);
        document.querySelector("#weatherBox").style.display="flex";
        icon_div.innerText = info.icon;
        text.innerText = info.condition;
        
        // Weather icon animation theme
        
        const weatherBox = document.querySelector("#weatherBox");
        
        weatherBox.classList.remove(
            "sunny",
            "cloudy",
            "rainy",
            "snowy",
            "stormy",
            "foggy"
        );
        
        let code = data.current.weather_code;
        
        if ([0, 1].includes(code)) {
            weatherBox.classList.add("sunny");
        }
        else if ([2, 3].includes(code)) {
            weatherBox.classList.add("cloudy");
        }
        else if ([45, 48].includes(code)) {
            weatherBox.classList.add("foggy");
        }
        else if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
            weatherBox.classList.add("rainy");
        }
        else if ([71, 73, 75, 77, 85, 86].includes(code)) {
            weatherBox.classList.add("snowy");
        }
        else if ([95, 96, 99].includes(code)) {
            weatherBox.classList.add("stormy");
        }

        show_humi.innerText= data.current.relative_humidity_2m + "%";
        let corr_visi = data.current.visibility / 1000;
        visi.innerText= corr_visi + "km";
        wind.innerText= data.current.wind_speed_10m + "Km/h";
        pressure.innerText= data.current.pressure_msl + "mb";

        let windDirection = data.current.wind_speed_10m;
        const arrow = document.querySelector("#windArrow");
        const value = document.querySelector("#windValue");
        function updateWindDirection(degrees){
            windDirection = degrees;
            let arrowDirection = (degrees + 180)%360;
            arrow.style.transform = `translate(-50% ,-50%) rotate(${arrowDirection}deg)`;
            value.textContent = degrees + "°";
        }
        updateWindDirection(windDirection);
        cloud.innerText = data.current.cloud_cover + "%";
        
        
    }catch (error) {
        console.error(error);
    };
};

/* ================================= */
/* TODAY 12 HOURS FORECAST */
/* ================================= */

function renderTodayForecast(data) {

    const hourly = data.hourly;
    const todayDivs = document.querySelectorAll(".today_divs");

    const totalHours = Math.min(12, hourly.time.length);

    for (let i = 0; i < 12; i++) {

        const div = todayDivs[i];

        if (i >= totalHours) {
            div.innerHTML = "No Data";
            continue;
        }

        const time = hourly.time[i];
        const hourParts = time.split("T")[1].split(":");

        const hour = Number(hourParts[0]);
        const minute = Number(hourParts[1]);

        const displayTime = new Date(
            Date.UTC(2020, 0, 1, hour, minute)
        ).toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
            timeZone: "UTC"
        });

        const temperature = hourly.temperature_2m[i];

        const weatherCode = hourly.weather_code[i];

        const weather = getWeatherInfo(weatherCode);

        const rainProbability =
            hourly.precipitation_probability[i];

        div.innerHTML = `
            <div class="forecast-time">
                ${displayTime}
            </div>

            <div class="forecast-icon">
                ${weather.icon}
            </div>

            <div class="forecast-condition">
                ${weather.condition}
            </div>

            <div class="forecast-temp">
                ${Math.round(temperature)}°C
            </div>

            <div class="forecast-rain">
                🌧️ Rain: ${rainProbability ?? "N/A"}%
            </div>
        `;
    }
}


/* ================================= */
/* WEEKLY 7 DAYS FORECAST */
/* ================================= */

function renderWeeklyForecast(data) {

    const weeklyDiv = document.querySelector("#weekly");

    const daily = data.daily;

    weeklyDiv.innerHTML = "";

    const totalDays = Math.min(7, daily.time.length);

    for (let i = 0; i < totalDays; i++) {

        const date = daily.time[i];

        const [year, month, day] = date.split("-").map(Number);

        const displayDate = new Date(
            Date.UTC(year, month - 1, day)
        ).toLocaleDateString("en-US", {
            weekday: "short",
            day: "numeric",
            month: "short",
            timeZone: "UTC"
        });

        const weatherCode = daily.weather_code[i];

        const weather = getWeatherInfo(weatherCode);

        const maxTemp = daily.temperature_2m_max[i];

        const minTemp = daily.temperature_2m_min[i];

        const rainProbability =
            daily.precipitation_probability_max[i];

        const forecastDiv = document.createElement("div");

        forecastDiv.className = "weekly_divs";

        forecastDiv.innerHTML = `
            <div class="weekly-date">
                ${displayDate}
            </div>

            <div class="weekly-icon">
                ${weather.icon}
            </div>

            <div class="weekly-condition">
                ${weather.condition}
            </div>

            <div class="weekly-temp">
                Max: ${Math.round(maxTemp)}°C
                <br>
                Min: ${Math.round(minTemp)}°C
            </div>

            <div class="weekly-rain">
                🌧️ Rain: ${rainProbability ?? "N/A"}%
            </div>
        `;

        weeklyDiv.appendChild(forecastDiv);
    }
}
