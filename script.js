document.addEventListener('DOMContentLoaded', function() {
    const apiKey = 'YOUR_API_KEY'; // Replace with your OpenWeatherMap API key
    const cityInput = document.getElementById('cityInput');
    const searchBtn = document.getElementById('searchBtn');
    const currentWeatherDiv = document.getElementById('currentWeather');
    const forecastContainer = document.getElementById('forecastContainer');
    const errorMessage = document.getElementById('errorMessage');
    
    // Event listener for search button
    searchBtn.addEventListener('click', fetchWeather);
    cityInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            fetchWeather();
        }
    });
    
    // Default city on load
    fetchWeather('London');
    
    function fetchWeather() {
        const city = cityInput.value.trim() || 'London';
        const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;
        
        // Clear previous error
        errorMessage.textContent = '';
        
        // Fetch current weather
        fetch(currentWeatherUrl)
            .then(response => {
                if (!response.ok) {
                    throw new Error('City not found');
                }
                return response.json();
            })
            .then(data => displayCurrentWeather(data))
            .catch(err => {
                errorMessage.textContent = err.message;
                console.error('Error fetching current weather:', err);
            });
        
        // Fetch forecast
        fetch(forecastUrl)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Forecast not available');
                }
                return response.json();
            })
            .then(data => displayForecast(data))
            .catch(err => {
                console.error('Error fetching forecast:', err);
            });
    }
    
    function displayCurrentWeather(data) {
        const { name, main, weather, wind, sys, dt } = data;
        const iconCode = weather[0].icon;
        const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
        const date = new Date(dt * 1000);
        
        currentWeatherDiv.innerHTML = `
            <div class="current-weather">
                <h2>${name}, ${sys.country}</h2>
                <p>${date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <img src="${iconUrl}" alt="${weather[0].description}" class="weather-icon">
                <div class="temperature">${Math.round(main.temp)}°C</div>
                <p>${weather[0].main} (${weather[0].description})</p>
            </div>
            <div class="weather-details">
                <div class="detail-item">
                    <p><strong>Feels Like</strong></p>
                    <p>${Math.round(main.feels_like)}°C</p>
                </div>
                <div class="detail-item">
                    <p><strong>Humidity</strong></p>
                    <p>${main.humidity}%</p>
                </div>
                <div class="detail-item">
                    <p><strong>Wind Speed</strong></p>
                    <p>${wind.speed} m/s</p>
                </div>
                <div class="detail-item">
                    <p><strong>Pressure</strong></p>
                    <p>${main.pressure} hPa</p>
                </div>
            </div>
        `;
    }
    
    function displayForecast(data) {
        // Clear previous forecast
        forecastContainer.innerHTML = '';
        
        // Group forecasts by day
        const dailyForecasts = {};
        data.list.forEach(forecast => {
            const date = new Date(forecast.dt * 1000).toLocaleDateString();
            if (!dailyForecasts[date]) {
                dailyForecasts[date] = [];
            }
            dailyForecasts[date].push(forecast);
        });
        
        // Get the next 5 days (excluding today)
        const forecastDates = Object.keys(dailyForecasts).slice(1, 6);
        
        forecastDates.forEach(date => {
            const dayForecasts = dailyForecasts[date];
            const middayForecast = dayForecasts.find(f => {
                const hour = new Date(f.dt * 1000).getHours();
                return hour >= 11 && hour <= 14;
            }) || dayForecasts[Math.floor(dayForecasts.length / 2)];
            
            const { main, weather, dt } = middayForecast;
            const iconCode = weather[0].icon;
            const iconUrl = `https://openweathermap.org/img/wn/${iconCode}.png`;
            const dateObj = new Date(dt * 1000);
            
            const forecastCard = document.createElement('div');
            forecastCard.className = 'forecast-card';
            forecastCard.innerHTML = `
                <div class="forecast-date">${dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
                <img src="${iconUrl}" alt="${weather[0].description}" class="forecast-icon">
                <div class="forecast-temp">${Math.round(main.temp)}°C</div>
                <div class="forecast-desc">${weather[0].main}</div>
                <div class="forecast-details">
                    <p>H: ${Math.round(main.temp_max)}°C</p>
                    <p>L: ${Math.round(main.temp_min)}°C</p>
                    <p>Humidity: ${main.humidity}%</p>
                </div>
            `;
            
            forecastContainer.appendChild(forecastCard);
        });
    }
});