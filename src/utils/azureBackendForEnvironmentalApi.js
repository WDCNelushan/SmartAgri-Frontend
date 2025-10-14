import axios from 'axios';

/**
 * Environmental Data API utility functions
 * This handles all environmental sensor data (pH, temperature, humidity, soil moisture)
 */

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY; // For OpenWeatherMap or similar
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5';

/**
 * Get current environmental data for farmer's location
 * @param {string} location - Farmer's location/district
 * @returns {Promise<Object>} - Environmental data
 */
export async function getCurrentEnvironmentalData(location = 'Colombo') {
    try {
        const token = localStorage.getItem("token");
        
        // Try to get from backend first (if sensors are connected)
        if (token) {
            try {
                const response = await axios.get(
                    `${API_BASE_URL}/api/environmental/current`,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                        },
                        params: { location }
                    }
                );
                
                if (response.data) {
                    return response.data;
                }
            } catch (backendError) {
                console.warn('Backend environmental data not available, falling back to weather API:', backendError);
            }
        }

        // Fallback to external weather API
        if (WEATHER_API_KEY) {
            const weatherResponse = await axios.get(
                `${WEATHER_API_URL}/weather`,
                {
                    params: {
                        q: `${location},LK`, // Sri Lanka
                        appid: WEATHER_API_KEY,
                        units: 'metric'
                    }
                }
            );

            return {
                temperature: Math.round(weatherResponse.data.main.temp),
                humidity: weatherResponse.data.main.humidity,
                soilMoisture: Math.round(weatherResponse.data.main.humidity * 0.6), // Estimate based on humidity
                forecast: weatherResponse.data.weather[0].description,
                windSpeed: weatherResponse.data.wind.speed,
                location: weatherResponse.data.name,
                lastUpdated: new Date().toISOString()
            };
        }

        // Fallback to mock data with some randomization
        return generateMockEnvironmentalData(location);

    } catch (error) {
        console.error('Error fetching environmental data:', error);
        return generateMockEnvironmentalData(location);
    }
}

/**
 * Get pH sensor data for farmer
 * @param {number} days - Number of days of history to fetch
 * @returns {Promise<Object>} - pH data with history and current reading
 */
export async function getPhSensorData(days = 7) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        // Try to get real pH data from backend
        try {
            const response = await axios.get(
                `${API_BASE_URL}/api/sensors/ph`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                    params: { days }
                }
            );
            
            if (response.data) {
                return response.data;
            }
        } catch (backendError) {
            console.warn('Backend pH data not available, using mock data:', backendError);
        }

        // Generate realistic mock pH data
        return generateMockPhData(days);

    } catch (error) {
        console.error('Error fetching pH data:', error);
        return generateMockPhData(days);
    }
}

/**
 * Get soil sensor data (moisture, temperature, nutrients)
 * @returns {Promise<Object>} - Soil sensor readings
 */
export async function getSoilSensorData() {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        // Try to get real soil data from backend
        try {
            const response = await axios.get(
                `${API_BASE_URL}/api/sensors/soil`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    }
                }
            );
            
            if (response.data) {
                return response.data;
            }
        } catch (backendError) {
            console.warn('Backend soil data not available, using mock data:', backendError);
        }

        // Generate realistic mock soil data
        return generateMockSoilData();

    } catch (error) {
        console.error('Error fetching soil data:', error);
        return generateMockSoilData();
    }
}

/**
 * Get crop-specific environmental recommendations
 * @param {Array} crops - Array of crop data
 * @returns {Promise<Object>} - Recommendations for each crop type
 */
export async function getCropEnvironmentalRecommendations(crops) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token || !crops || crops.length === 0) {
            return {};
        }

        const cropTypes = [...new Set(crops.map(crop => crop.type || crop.crop_type))];
        
        try {
            const response = await axios.post(
                `${API_BASE_URL}/api/recommendations/environmental`,
                { cropTypes },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            
            if (response.data) {
                return response.data;
            }
        } catch (backendError) {
            console.warn('Backend recommendations not available, using defaults:', backendError);
        }

        // Fallback to default recommendations
        return generateDefaultCropRecommendations(cropTypes);

    } catch (error) {
        console.error('Error fetching crop recommendations:', error);
        return {};
    }
}

/**
 * Submit new sensor reading (pH, soil moisture, etc.)
 * @param {Object} sensorData - Sensor reading data
 * @returns {Promise<Object>} - API response
 */
export async function submitSensorReading(sensorData) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.post(
            `${API_BASE_URL}/api/sensors/reading`,
            sensorData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error submitting sensor reading:', error);
        throw new Error(error.response?.data?.message || 'Failed to submit sensor reading');
    }
}

// Helper functions for generating mock data

function generateMockEnvironmentalData(location) {
    const baseData = {
        'Colombo': { temp: 28, humidity: 75 },
        'Kandy': { temp: 24, humidity: 82 },
        'Galle': { temp: 30, humidity: 68 },
        'Jaffna': { temp: 32, humidity: 60 },
        'Matara': { temp: 29, humidity: 71 }
    };

    const base = baseData[location] || baseData['Colombo'];
    
    // Add some realistic variation
    const tempVariation = (Math.random() - 0.5) * 4; // ±2°C variation
    const humidityVariation = (Math.random() - 0.5) * 10; // ±5% variation

    return {
        temperature: Math.round(base.temp + tempVariation),
        humidity: Math.max(30, Math.min(95, Math.round(base.humidity + humidityVariation))),
        soilMoisture: Math.round(base.humidity * 0.6 + (Math.random() - 0.5) * 20),
        forecast: getRandomForecast(),
        windSpeed: Math.round((Math.random() * 5 + 1) * 10) / 10,
        location: location,
        lastUpdated: new Date().toISOString()
    };
}

function generateMockPhData(days) {
    const optimalRanges = {
        'Tomato': { min: 6.0, max: 6.8 },
        'Carrot': { min: 6.0, max: 7.0 },
        'Lettuce': { min: 6.0, max: 7.0 },
        'Cabbage': { min: 6.0, max: 6.5 },
        'default': { min: 6.0, max: 7.5 }
    };

    const optimal = optimalRanges['default'];
    const currentPh = Number((optimal.min + Math.random() * (optimal.max - optimal.min) + (Math.random() - 0.5) * 0.8).toFixed(1));
    
    const history = [];
    for (let i = days - 1; i >= 0; i--) {
        const variation = (Math.random() - 0.5) * 0.6;
        const ph = Number((currentPh + variation).toFixed(1));
        history.push(Math.max(5.5, Math.min(8.0, ph)));
    }

    return {
        current: currentPh,
        history: history,
        optimal: optimal,
        lastUpdated: new Date().toISOString(),
        sensorStatus: 'active'
    };
}

function generateMockSoilData() {
    return {
        moisture: Math.round(30 + Math.random() * 40), // 30-70%
        temperature: Math.round(22 + Math.random() * 8), // 22-30°C
        nutrients: {
            nitrogen: Math.round(20 + Math.random() * 60), // 20-80 ppm
            phosphorus: Math.round(10 + Math.random() * 40), // 10-50 ppm
            potassium: Math.round(50 + Math.random() * 100) // 50-150 ppm
        },
        conductivity: Number((0.8 + Math.random() * 1.2).toFixed(2)), // 0.8-2.0 dS/m
        lastUpdated: new Date().toISOString(),
        sensorStatus: 'active'
    };
}

function generateDefaultCropRecommendations(cropTypes) {
    const recommendations = {};
    
    const cropData = {
        'Tomato': {
            optimalPh: { min: 6.0, max: 6.8 },
            optimalTemp: { min: 20, max: 30 },
            optimalHumidity: { min: 60, max: 80 },
            tips: ['Maintain consistent moisture', 'Monitor for blight in humid conditions']
        },
        'Carrot': {
            optimalPh: { min: 6.0, max: 7.0 },
            optimalTemp: { min: 15, max: 25 },
            optimalHumidity: { min: 50, max: 70 },
            tips: ['Ensure deep, loose soil', 'Avoid overwatering']
        },
        'Lettuce': {
            optimalPh: { min: 6.0, max: 7.0 },
            optimalTemp: { min: 10, max: 20 },
            optimalHumidity: { min: 70, max: 85 },
            tips: ['Keep soil consistently moist', 'Provide shade in hot weather']
        }
    };

    cropTypes.forEach(cropType => {
        recommendations[cropType] = cropData[cropType] || {
            optimalPh: { min: 6.0, max: 7.5 },
            optimalTemp: { min: 18, max: 28 },
            optimalHumidity: { min: 60, max: 80 },
            tips: ['Monitor environmental conditions regularly']
        };
    });

    return recommendations;
}

function getRandomForecast() {
    const forecasts = [
        'Partly Cloudy', 'Sunny', 'Overcast', 'Light Rain', 
        'Scattered Clouds', 'Clear Skies', 'Mostly Sunny'
    ];
    return forecasts[Math.floor(Math.random() * forecasts.length)];
}

/**
 * Format environmental data for charts
 * @param {Object} data - Raw environmental data
 * @returns {Object} - Formatted data for chart display
 */
export function formatEnvironmentalDataForChart(data) {
    return {
        temperature: {
            value: data.temperature,
            unit: '°C',
            status: data.temperature > 35 ? 'high' : data.temperature < 10 ? 'low' : 'normal',
            color: data.temperature > 30 ? 'red' : data.temperature > 20 ? 'orange' : 'blue'
        },
        humidity: {
            value: data.humidity,
            unit: '%',
            status: data.humidity > 85 ? 'high' : data.humidity < 40 ? 'low' : 'normal',
            color: data.humidity > 80 ? 'blue' : data.humidity > 60 ? 'green' : 'orange'
        },
        soilMoisture: {
            value: data.soilMoisture,
            unit: '%',
            status: data.soilMoisture > 70 ? 'high' : data.soilMoisture < 30 ? 'low' : 'good',
            color: data.soilMoisture > 60 ? 'blue' : data.soilMoisture > 40 ? 'green' : 'red'
        }
    };
}