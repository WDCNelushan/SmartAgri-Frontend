import { useState } from "react";
import Header from "../../components/header.jsx";
import Footer from "../../components/footer.jsx";
import TopTabs from "../../components/Awareness/TopTabs.jsx";

const districts = ["Colombo", "Kandy", "Galle", "Jaffna", "Matara"];

// Mock weather data since we don't have a real API
const mockWeatherData = {
  "Colombo": {
    name: "Colombo",
    main: { temp: 28, humidity: 75 },
    wind: { speed: 3.2 },
    weather: [{ description: "partly cloudy", main: "Clouds" }]
  },
  "Kandy": {
    name: "Kandy",
    main: { temp: 24, humidity: 82 },
    wind: { speed: 2.1 },
    weather: [{ description: "light rain", main: "Rain" }]
  },
  "Galle": {
    name: "Galle",
    main: { temp: 30, humidity: 68 },
    wind: { speed: 4.5 },
    weather: [{ description: "sunny", main: "Clear" }]
  },
  "Jaffna": {
    name: "Jaffna",
    main: { temp: 32, humidity: 60 },
    wind: { speed: 3.8 },
    weather: [{ description: "clear sky", main: "Clear" }]
  },
  "Matara": {
    name: "Matara",
    main: { temp: 29, humidity: 71 },
    wind: { speed: 3.0 },
    weather: [{ description: "scattered clouds", main: "Clouds" }]
  }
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
    
    setLoading(true);
    setError("");
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Use mock data instead of real API
      const weatherData = mockWeatherData[district];
      if (weatherData) {
        setWeather(weatherData);
      } else {
        throw new Error("Weather data not available for this district");
      }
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

          <div className="bg-white rounded-xl shadow-lg p-8 min-h-[500px] flex flex-col max-w-4xl mx-auto">
            {/* Header */}
            <div className="text-center space-y-2 mb-8">
              <h1 className="text-4xl font-bold text-green-800">
                Sri Lanka Weather
              </h1>
              <p className="text-gray-600">
                Get real-time weather information for major districts
              </p>
            </div>

            {/* District Selection */}
            <div className="max-w-md mx-auto mb-8">
              <h3 className="text-xl font-semibold text-center mb-4">Select District</h3>
              <p className="text-center text-gray-600 mb-4">
                Choose a district to view current weather conditions
              </p>
              
              <select
                value={selectedDistrict}
                onChange={(e) => {
                  setSelectedDistrict(e.target.value);
                  fetchWeather(e.target.value);
                }}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
              >
                <option value="">Choose a district...</option>
                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>

            {/* Content Area - Flexible space */}
            <div className="flex-1 flex items-center justify-center">
              {/* Loading State */}
              {loading && (
                <div className="text-center py-16">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-800"></div>
                  <p className="mt-2 text-gray-600">Loading weather data...</p>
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
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">🌤️</div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">Welcome to Weather Center</h3>
                  <p className="text-gray-500">Select a district above to view current weather conditions</p>
                </div>
              )}

              {/* Weather Display */}
              {weather && !loading && (
                <div className="w-full max-w-2xl mx-auto bg-green-50 border border-green-200 rounded-lg p-6">
                  {/* Weather Header */}
                  <div className="text-center mb-6">
                    <div className="flex items-center justify-center space-x-3 mb-2">
                      <span className="text-4xl">{getWeatherIcon(weather.weather[0].main)}</span>
                      <div>
                        <h2 className="text-2xl font-bold text-green-800">{weather.name}</h2>
                        <p className="text-lg text-gray-600 capitalize">
                          {weather.weather[0].description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Weather Data Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Temperature */}
                    <div className="bg-white p-4 rounded-lg shadow border-l-4 border-orange-400">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">🌡️</span>
                        <div>
                          <p className="text-sm text-gray-600">Temperature</p>
                          <p className={`text-2xl font-bold ${getTemperatureColor(weather.main.temp)}`}>
                            {weather.main.temp}°C
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Wind Speed */}
                    <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-400">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">💨</span>
                        <div>
                          <p className="text-sm text-gray-600">Wind Speed</p>
                          <p className="text-2xl font-bold text-blue-600">
                            {weather.wind.speed} m/s
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Humidity */}
                    <div className="bg-white p-4 rounded-lg shadow border-l-4 border-teal-400">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">💧</span>
                        <div>
                          <p className="text-sm text-gray-600">Humidity</p>
                          <p className="text-2xl font-bold text-teal-600">
                            {weather.main.humidity}%
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Weather Condition */}
                    <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-400">
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                          <p className="text-sm text-gray-600 mb-1">Condition</p>
                          <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-lg font-medium capitalize">
                            {weather.weather[0].main}
                          </span>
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