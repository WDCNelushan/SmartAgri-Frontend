import React, { useState } from "react";
import axios from 'axios';
import Header from "../../components/header.jsx";
import Footer from "../../components/footer.jsx";
import TopTabs from "../../components/Awareness/TopTabs.jsx";
import SectionHeading from "../../components/Awareness/SectionHeading.jsx";

const districts = [
  "Colombo", "Kandy", "Galle", "Jaffna", "Matara",
  "Anuradhapura", "Kurunegala", "Ratnapura", "Badulla", "Ampara",
  "Trincomalee", "Batticaloa", "Gampaha", "Kalutara", "Negombo",
  "Chilaw", "Kalmunai", "Vavuniya", "Mannar", "Nuwara Eliya", "Kegalle"
];

// District coordinates for Open-Meteo API
const districtCoords = {
  // Original districts
  Colombo: { latitude: 6.9271, longitude: 79.8612 },
  Kandy:   { latitude: 7.2906, longitude: 80.6337 },
  Galle:   { latitude: 6.0535, longitude: 80.2210 },
  Jaffna:  { latitude: 9.6615, longitude: 80.0255 },
  Matara:  { latitude: 5.9480, longitude: 80.5350 },
  
  // Additional districts - North Central & North Western
  Anuradhapura: { latitude: 8.3114, longitude: 80.4037 },
  Kurunegala: { latitude: 7.4863, longitude: 80.3647 },
  
  // Central & Uva Provinces
  Ratnapura: { latitude: 6.6828, longitude: 80.3992 },
  Badulla: { latitude: 6.9934, longitude: 81.0550 },
  "Nuwara Eliya": { latitude: 6.9497, longitude: 80.7891 },
  
  // Eastern Province
  Ampara: { latitude: 7.2967, longitude: 81.6747 },
  Trincomalee: { latitude: 8.5874, longitude: 81.2152 },
  Batticaloa: { latitude: 7.7210, longitude: 81.7000 },
  Kalmunai: { latitude: 7.4167, longitude: 81.8167 },
  
  // Western Province (additional cities)
  Gampaha: { latitude: 7.0873, longitude: 79.9990 },
  Kalutara: { latitude: 6.5854, longitude: 79.9607 },
  Negombo: { latitude: 7.2083, longitude: 79.8358 },
  Chilaw: { latitude: 7.5759, longitude: 79.7956 },
  
  // Northern Province
  Vavuniya: { latitude: 8.7514, longitude: 80.4971 },
  Mannar: { latitude: 8.9810, longitude: 79.904 },
  
  // Central Province (Hill Country)
  "Nuwara Eliya": { latitude: 6.9497, longitude: 80.7891 },
  
  // Sabaragamuwa Province
  Kegalle: { latitude: 7.2513, longitude: 80.3464 }
};


const getWeatherIcon = (condition) => {
  switch (condition.toLowerCase()) {
    case "clear":
      return "☀️";
    case "rain":
      return "🌧️";
    case "clouds":
      return "☁️";
    default:
      return "🌤️";
  }
};

const getTemperatureColor = (temp) => {
  if (temp >= 30) return "text-red-500";
  if (temp >= 25) return "text-orange-500";
  if (temp >= 20) return "text-yellow-500";
  return "text-blue-500";
};

export default function WeatherPage() {
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const activeTab = "weather"; // for TopTabs

  const fetchWeather = async (district) => {
    if (!district) return;
    const coords = districtCoords[district];
    if (!coords) {
      setError('Coordinates not found for district');
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Query parameters for Open-Meteo REST API
      const url = "https://api.open-meteo.com/v1/forecast";
      const params = {
        latitude: coords.latitude,
        longitude: coords.longitude,
        hourly: [
          "temperature_2m",
          "relative_humidity_2m",
          "rain",
          "cloud_cover",
          "wind_speed_10m",
          "soil_temperature_0cm",
          "dew_point_2m",
        ].join(','), // comma separated
        forecast_days: 1,
        timezone: 'Asia/Colombo' // returning times in local zone (optional)
      };

      const resp = await axios.get(url, { params });

      if (!resp?.data || !resp.data.hourly) {
        throw new Error('Unexpected API response');
      }

      const hourly = resp.data.hourly;
      const times = hourly.time.map(t => new Date(t).getTime());
      const now = Date.now();

      // Find nearest hour index to 'now'
      let nearestIndex = 0;
      let minDiff = Math.abs(times[0] - now);
      for (let i = 1; i < times.length; i++) {
        const diff = Math.abs(times[i] - now);
        if (diff < minDiff) {
          minDiff = diff;
          nearestIndex = i;
        }
      }

      // Extract values at nearestIndex (fall back to 0 if missing)
      const idx = nearestIndex || 0;
      const temp = hourly.temperature_2m?.[idx];
      const humidity = hourly.relative_humidity_2m?.[idx];
      const windSpeed = hourly.wind_speed_10m?.[idx];
      const rain = hourly.rain?.[idx];
      const cloudCover = hourly.cloud_cover?.[idx];
      const soilTemp = hourly.soil_temperature_0cm?.[idx];
      const dewPoint = hourly.dew_point_2m?.[idx];

      // Build a comprehensive UI-friendly object
      const weatherData = {
        name: district,
        main: { 
          temp: Math.round(temp) ?? 'N/A', 
          humidity: Math.round(humidity) ?? 'N/A',
          dewPoint: dewPoint ? Math.round(dewPoint) : 'N/A'
        },
        wind: { speed: windSpeed ? Math.round(windSpeed * 10) / 10 : 'N/A' },
        weather: [
          {
            description: rain > 0 ? `Rain (${rain} mm)` : (cloudCover >= 50 ? 'Cloudy' : 'Clear'),
            main: rain > 0 ? 'Rain' : (cloudCover >= 50 ? 'Clouds' : 'Clear')
          }
        ],
        rain: rain ?? 0,
        cloudCover: cloudCover ? Math.round(cloudCover) : 0,
        soilTemp: soilTemp ? Math.round(soilTemp) : 'N/A',
        // Add timestamp for when data was fetched
        timestamp: new Date(times[idx]).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          timeZone: 'Asia/Colombo'
        })
      };

      setWeather(weatherData);

    } catch (err) {
      console.error("Error fetching weather:", err);
      setError("Failed to fetch weather data. Please try again.");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex flex-col">
      <Header />
      
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          
          {/* 🔹 Top-level Tabs */}
          <TopTabs activeTab={activeTab} />

          {/* 🔹 Section Heading */}
          <SectionHeading title="Sri Lanka Weather" />

          <div className="bg-white rounded-xl shadow-lg p-8 min-h-[500px] flex flex-col max-w-4xl mx-auto">
            {/* Header */}
            <div className="text-center space-y-2 mb-8">
              <p className="text-gray-600">
                Get real-time weather information for major districts
              </p>
            </div>

            {/* District Selection */}
            <div className="max-w-lg mx-auto mb-8">
              <h3 className="text-2xl font-bold text-center mb-3 bg-gradient-to-r from-[#0A400C] to-[#819067] bg-clip-text text-transparent">
                Select District
              </h3>
              <p className="text-center text-gray-600 mb-6 text-lg font-medium">
                Choose a district to view current weather conditions
              </p>
              
              <div className="relative">
                <select
                  value={selectedDistrict}
                  onChange={(e) => {
                    setSelectedDistrict(e.target.value);
                    fetchWeather(e.target.value);
                  }}
                  className="w-full appearance-none bg-gradient-to-r from-white to-green-50 border-2 border-[#819067] rounded-2xl px-6 py-4 pr-12 text-lg font-semibold text-[#0A400C] focus:outline-none focus:ring-4 focus:ring-[#819067]/30 focus:border-[#0A400C] hover:border-[#0A400C] transition-all duration-300 cursor-pointer shadow-lg hover:shadow-xl"
                >
                  <option value="" className="text-gray-500 font-medium">🌍 Choose a district...</option>
                  {districts.map((district) => (
                    <option key={district} value={district} className="text-[#0A400C] font-medium py-2">
                      {district}
                    </option>
                  ))}
                </select>
                
                {/* Custom dropdown arrow */}
                <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                  <svg className="w-6 h-6 text-[#819067]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Content Area - Flexible space */}
            <div className="flex-1 flex items-center justify-center">
              {/* Loading State */}
              {loading && (
                <div className="text-center py-16">
                  <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-4 border-[#0A400C]"></div>
                  <p className="mt-4 text-[#819067] font-semibold">Loading weather data...</p>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-2xl mx-auto">
                  <p className="text-red-600">{error}</p>
                </div>
              )}

              {/* Default State - Before selecting district */}
              {!selectedDistrict && !loading && !error && (
                <div className="text-center py-16 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl border-2 border-[#819067] p-8">
                  <div className="text-7xl mb-6 drop-shadow-lg">🌤️</div>
                  <h3 className="text-2xl font-bold text-[#0A400C] mb-3">Welcome to Weather Center</h3>
                  <p className="text-[#819067] text-lg font-medium">Select a district above to view current weather conditions</p>
                </div>
              )}

              {/* Weather Display */}
              {weather && !loading && (
                <div className="w-full max-w-6xl mx-auto bg-gradient-to-br from-green-50 via-white to-blue-50 border-2 border-[#819067] rounded-xl shadow-xl p-6">
                  {/* Weather Header */}
                  <div className="text-center mb-6 bg-gradient-to-r from-[#0A400C] to-[#819067] rounded-lg p-4 text-white">
                    <div className="flex items-center justify-center space-x-3 mb-2">
                      <span className="text-5xl drop-shadow-lg">{getWeatherIcon(weather.weather[0].main)}</span>
                      <div>
                        <h2 className="text-3xl font-bold text-white drop-shadow-md">{weather.name}</h2>
                        <p className="text-lg text-green-100 capitalize font-medium">
                          {weather.weather[0].description}
                        </p>
                        <p className="text-sm text-green-200 mt-1">
                          Updated: {weather.timestamp}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Comprehensive Weather Data Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    {/* Temperature */}
                    <div className="bg-gradient-to-br from-orange-100 to-red-100 p-4 rounded-xl shadow-lg border-2 border-orange-300 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                      <div className="flex items-center space-x-3">
                        <div className="bg-gradient-to-br from-orange-400 to-red-500 p-2 rounded-full">
                          <span className="text-2xl">🌡️</span>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-orange-700 mb-1">Air Temperature</p>
                          <p className={`text-2xl font-bold ${getTemperatureColor(weather.main.temp)} drop-shadow-sm`}>
                            {weather.main.temp}°C
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Humidity */}
                    <div className="bg-gradient-to-br from-teal-100 to-cyan-100 p-4 rounded-xl shadow-lg border-2 border-teal-300 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                      <div className="flex items-center space-x-3">
                        <div className="bg-gradient-to-br from-teal-400 to-cyan-500 p-2 rounded-full">
                          <span className="text-2xl">💧</span>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-teal-700 mb-1">Humidity</p>
                          <p className="text-2xl font-bold text-teal-700 drop-shadow-sm">
                            {weather.main.humidity}%
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Wind Speed */}
                    <div className="bg-gradient-to-br from-blue-100 to-cyan-100 p-4 rounded-xl shadow-lg border-2 border-blue-300 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                      <div className="flex items-center space-x-3">
                        <div className="bg-gradient-to-br from-blue-400 to-cyan-500 p-2 rounded-full">
                          <span className="text-2xl">💨</span>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-blue-700 mb-1">Wind Speed</p>
                          <p className="text-2xl font-bold text-blue-700 drop-shadow-sm">
                            {weather.wind.speed} m/s
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Soil Temperature */}
                    <div className="bg-gradient-to-br from-amber-100 to-yellow-100 p-4 rounded-xl shadow-lg border-2 border-amber-300 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                      <div className="flex items-center space-x-3">
                        <div className="bg-gradient-to-br from-amber-400 to-yellow-500 p-2 rounded-full">
                          <span className="text-2xl">🌱</span>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-amber-700 mb-1">Soil Temperature</p>
                          <p className="text-2xl font-bold text-amber-700 drop-shadow-sm">
                            {weather.soilTemp}°C
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Dew Point */}
                    <div className="bg-gradient-to-br from-indigo-100 to-purple-100 p-4 rounded-xl shadow-lg border-2 border-indigo-300 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                      <div className="flex items-center space-x-3">
                        <div className="bg-gradient-to-br from-indigo-400 to-purple-500 p-2 rounded-full">
                          <span className="text-2xl">🌫️</span>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-indigo-700 mb-1">Dew Point</p>
                          <p className="text-2xl font-bold text-indigo-700 drop-shadow-sm">
                            {weather.main.dewPoint}°C
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Cloud Cover */}
                    <div className="bg-gradient-to-br from-gray-100 to-slate-100 p-4 rounded-xl shadow-lg border-2 border-gray-300 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                      <div className="flex items-center space-x-3">
                        <div className="bg-gradient-to-br from-gray-400 to-slate-500 p-2 rounded-full">
                          <span className="text-2xl">☁️</span>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-gray-700 mb-1">Cloud Cover</p>
                          <p className="text-2xl font-bold text-gray-700 drop-shadow-sm">
                            {weather.cloudCover}%
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Rain Information (if any) */}
                  {weather.rain > 0 && (
                    <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl p-4 mb-4">
                      <div className="flex items-center space-x-3">
                        <span className="text-3xl">🌧️</span>
                        <div>
                          <h3 className="text-lg font-bold text-blue-800">Rainfall Detected</h3>
                          <p className="text-blue-600">
                            Current rainfall: <span className="font-bold">{weather.rain} mm/hour</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Agricultural Advisory */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4">
                    <div className="flex items-start space-x-3">
                      <span className="text-2xl mt-1">🌾</span>
                      <div>
                        <h3 className="text-lg font-bold text-green-800 mb-2">Agricultural Advisory</h3>
                        <div className="text-sm text-green-700 space-y-1">
                          {weather.main.temp > 30 && (
                            <p>• High temperature - Ensure adequate irrigation for crops</p>
                          )}
                          {weather.main.humidity > 80 && (
                            <p>• High humidity - Monitor for fungal diseases</p>
                          )}
                          {weather.rain > 0 && (
                            <p>• Rain detected - Good for irrigation but protect sensitive crops</p>
                          )}
                          {weather.wind.speed > 5 && (
                            <p>• Strong winds - Secure tall crops and greenhouse structures</p>
                          )}
                          {Math.abs(weather.main.temp - weather.soilTemp) > 5 && (
                            <p>• Temperature difference between air and soil - Consider mulching</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="text-center text-sm text-gray-500 mt-8">
              <p>Weather data updates every hour • Built with SmartAgri</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}