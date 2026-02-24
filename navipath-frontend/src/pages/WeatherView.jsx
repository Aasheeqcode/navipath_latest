import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { CloudRain, Wind, Thermometer, Droplets, Search, Anchor, Navigation, Eye } from 'lucide-react';
import L from 'leaflet';

// Fix for default Leaflet markers
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const WeatherPage = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [city, setCity] = useState('Singapore');

  // WMO Weather Codes decoding (Open-Meteo uses codes, not text)
  const getWeatherDescription = (code) => {
    if (code === 0) return "Clear Sky";
    if (code >= 1 && code <= 3) return "Partly Cloudy";
    if (code >= 45 && code <= 48) return "Foggy";
    if (code >= 51 && code <= 55) return "Drizzle";
    if (code >= 61 && code <= 65) return "Rain";
    if (code >= 80 && code <= 82) return "Showers";
    if (code >= 95) return "Thunderstorm";
    return "Overcast";
  };

  const fetchWeather = async (queryCity) => {
    setLoading(true);
    try {
      // 1. Geocoding API (Find Lat/Lon of City) - FREE, No Key
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${queryCity}&count=1&language=en&format=json`);
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found");
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // 2. Weather API (Get Data) - FREE, No Key
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=visibility,relativehumidity_2m`
      );
      const weatherData = await weatherRes.json();

      // Combine data for our UI
      setWeatherData({
        name: name,
        country: country,
        lat: latitude,
        lon: longitude,
        temp: weatherData.current_weather.temperature,
        wind: weatherData.current_weather.windspeed,
        windDir: weatherData.current_weather.winddirection,
        code: weatherData.current_weather.weathercode,
        // Approximate humidity from the first hourly slot (Open-Meteo simplifies current data)
        humidity: weatherData.hourly.relativehumidity_2m[0], 
        visibility: weatherData.hourly.visibility[0] / 1000 // Convert m to km
      });

    } catch (err) {
      console.error(err);
      alert("Could not find location. Try a major port city.");
    } finally {
      setLoading(false);
    }
  };

  // Helper to fly map to location
  const MapFlyTo = ({ coords }) => {
    const map = useMapEvents({});
    if (coords) {
      map.flyTo([coords.lat, coords.lon], 10, { duration: 1.5 });
    }
    return null;
  };

  return (
    <div className="h-screen w-full bg-[#0f172a] pt-24 px-4 pb-4 flex gap-4 overflow-hidden">
      
      {/* Sidebar Controls */}
      <div className="w-96 flex flex-col gap-4 z-10">
        
        {/* Search */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <CloudRain className="text-blue-400" /> Port Weather
          </h2>
          <div className="relative flex gap-2">
            <input 
              type="text" 
              placeholder="Enter Port Name (e.g. Shanghai)..." 
              className="w-full bg-slate-800/50 border border-white/10 rounded-lg py-2.5 pl-4 text-white focus:border-blue-500 outline-none"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchWeather(city)}
            />
            <button 
              onClick={() => fetchWeather(city)}
              className="bg-blue-600 hover:bg-blue-500 text-white p-2.5 rounded-lg transition-colors"
            >
              <Search size={20} />
            </button>
          </div>
        </div>

        {/* Weather Results */}
        {weatherData && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl animate-fade-in-up">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-2xl font-bold text-white">{weatherData.name}</h3>
                    <p className="text-blue-200 text-sm font-bold">{weatherData.country}</p>
                    <p className="text-gray-400 mt-1">{getWeatherDescription(weatherData.code)}</p>
                </div>
                <div className="text-4xl font-bold text-white">
                    {weatherData.temp}°
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                
                {/* Wind Card */}
                <div className="bg-slate-800/50 p-4 rounded-xl border-l-4 border-blue-500">
                    <div className="flex items-center gap-2 text-gray-400 text-xs font-bold uppercase mb-1">
                        <Wind size={14} /> Wind Speed
                    </div>
                    <div className="text-xl font-mono text-white">{weatherData.wind} <span className="text-xs text-gray-500">km/h</span></div>
                </div>

                {/* Humidity Card */}
                <div className="bg-slate-800/50 p-4 rounded-xl border-l-4 border-emerald-500">
                    <div className="flex items-center gap-2 text-gray-400 text-xs font-bold uppercase mb-1">
                        <Droplets size={14} /> Humidity
                    </div>
                    <div className="text-xl font-mono text-white">{weatherData.humidity}%</div>
                </div>
                
                 {/* Visibility Card */}
                 <div className="bg-slate-800/50 p-4 rounded-xl border-l-4 border-purple-500">
                    <div className="flex items-center gap-2 text-gray-400 text-xs font-bold uppercase mb-1">
                        <Eye size={14} /> Visibility
                    </div>
                    <div className="text-xl font-mono text-white">{weatherData.visibility.toFixed(1)} <span className="text-xs text-gray-500">km</span></div>
                </div>

                {/* Direction Card */}
                <div className="bg-slate-800/50 p-4 rounded-xl border-l-4 border-orange-500">
                    <div className="flex items-center gap-2 text-gray-400 text-xs font-bold uppercase mb-1">
                        <Navigation size={14} /> Wind Dir
                    </div>
                    <div className="text-xl font-mono text-white">{weatherData.windDir}°</div>
                </div>

            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="bg-blue-900/20 border border-blue-500/20 p-4 rounded-xl text-sm text-blue-200 flex gap-3">
             <Anchor className="shrink-0" />
             <p>Map showing <strong>OpenSeaMap</strong> layer. Useful for seamarks, buoys, and shipping lanes.</p>
        </div>
      </div>

      {/* Map Display */}
      <div className="flex-1 h-full rounded-2xl overflow-hidden border border-white/10 relative z-0">
        <MapContainer center={[20, 0]} zoom={3} style={{ height: "100%", width: "100%" }} className="bg-slate-900">
            
            {/* 1. Base Layer (Dark) */}
            <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; OpenStreetMap &copy; CARTO'
            />

            {/* 2. OpenSeaMap Layer (Maritime Info) - FREE */}
            <TileLayer
                url="https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png"
                attribution='Map data: &copy; <a href="http://www.openseamap.org">OpenSeaMap</a> contributors'
            />

            {/* 3. Marker for Searched Location */}
            {weatherData && (
                <>
                    <Marker position={[weatherData.lat, weatherData.lon]}>
                        <Popup>
                            <div className="font-bold">{weatherData.name}</div>
                            Weather: {getWeatherDescription(weatherData.code)}
                        </Popup>
                    </Marker>
                    <MapFlyTo coords={weatherData} />
                </>
            )}

        </MapContainer>
      </div>

    </div>
  );
};

export default WeatherPage;