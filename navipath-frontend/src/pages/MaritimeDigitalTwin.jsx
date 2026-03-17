import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import { Ship, Wind, Waves, Play, Pause, RotateCcw, Activity, Navigation } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import searoute from 'searoute-js';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const PORTS = {
  Singapore: [1.2902, 103.8519],
  Dubai: [25.01, 55.03],
  Rotterdam: [51.91, 4.44],
  Shanghai: [31.23, 121.48],
  Mumbai: [18.95, 72.95],
  NewYork: [40.7128, -74.006],
};

const MaritimeDigitalTwin = () => {
  const [source, setSource] = useState('Singapore');
  const [destination, setDestination] = useState('Dubai');
  const [step, setStep] = useState(0);
  const [isAutoPilot, setIsAutoPilot] = useState(false);
  const [path, setPath] = useState([]);
  const [totalDistance, setTotalDistance] = useState(0);
  const [telemetry, setTelemetry] = useState({ wind_s: 0, wave_h: 0, load: 0 });
  const [logs, setLogs] = useState([]);

  // 1. SEAROUTE-JS Integration Logic
  useEffect(() => {
    const startCoord = PORTS[source]; 
    const endCoord = PORTS[destination];

    // Define GeoJSON Points (Lon, Lat)
    const origin = {
      type: "Feature",
      geometry: { type: "Point", coordinates: [startCoord[1], startCoord[0]] }
    };
    const dest = {
      type: "Feature",
      geometry: { type: "Point", coordinates: [endCoord[1], endCoord[0]] }
    };

    try {
      // Generate actual maritime route avoiding land
      const route = searoute(origin, dest, "naut");
      
      // Convert GeoJSON [Lon, Lat] to Leaflet [Lat, Lon]
      const leafletPath = route.geometry.coordinates.map(c => [c[1], c[0]]);
      
      setPath(leafletPath);
      setTotalDistance(route.properties.distance.toFixed(1));
      setStep(0);
      setLogs([]);
    } catch (err) {
      console.error("Routing Error:", err);
      setPath([startCoord, endCoord]); // Fallback
    }
  }, [source, destination]);

  // 2. Open-Meteo Real-Time Weather Fetch
  const fetchWeather = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&current=wave_height,wind_speed`
      );
      const data = await res.json();
      const wave = data.current?.wave_height || 0.5;
      const wind = data.current?.wind_speed || 10;
      const calculatedLoad = 50 + (wave * 12) + (wind * 0.15);
      
      setTelemetry({ wind_s: wind, wave_h: wave, load: calculatedLoad });
      
      const newLog = {
        time: new Date().toLocaleTimeString(),
        pos: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
        wave: wave.toFixed(2),
        load: calculatedLoad.toFixed(1)
      };
      setLogs(prev => [newLog, ...prev].slice(0, 10));
    } catch (err) {
      console.error("Weather Sync Error", err);
    }
  };

  // 3. Auto-Pilot Loop
  useEffect(() => {
    let interval;
    if (isAutoPilot && step < path.length - 1) {
      interval = setInterval(() => {
        setStep(s => s + 1);
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [isAutoPilot, step, path]);

  useEffect(() => {
    if (path[step]) fetchWeather(path[step][0], path[step][1]);
  }, [step, path]);

  const chartData = [
    { name: 'Turbo', val: telemetry.wind_s * 1.5 },
    { name: 'Torque', val: telemetry.load },
    { name: 'Hull Stress', val: telemetry.wave_h * 22 },
    { name: 'Prop Slip', val: telemetry.wave_h * 18 },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 font-sans">
      <header className="flex justify-between items-center mb-6 border-b border-slate-700 pb-4">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Ship className="text-cyan-400" /> Maritime Digital Twin
          <span className="text-xs bg-cyan-900 text-cyan-300 px-2 py-1 rounded animate-pulse">LIVE REALITY</span>
        </h1>
        <div className="flex gap-4">
          <button 
            onClick={() => setIsAutoPilot(!isAutoPilot)}
            className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold transition-all ${isAutoPilot ? 'bg-red-500/20 text-red-400 border border-red-500' : 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20'}`}
          >
            {isAutoPilot ? <Pause size={18}/> : <Play size={18}/>} 
            {isAutoPilot ? "Emergency Stop" : "Engage Auto-Pilot"}
          </button>
          <button onClick={() => setStep(0)} className="p-2 bg-slate-800 border border-slate-700 rounded-full hover:bg-slate-700">
            <RotateCcw size={18}/>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Interactive Map */}
        <div className="lg:col-span-2 bg-slate-800 rounded-3xl overflow-hidden border border-slate-700 h-[550px] shadow-2xl relative">
          <MapContainer center={path[0] || [0,0]} zoom={3} style={{ height: '100%', width: '100%' }}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            <Polyline positions={path} color="#22d3ee" weight={3} opacity={0.4} dashArray="10, 10" />
            {path[step] && (
              <Marker position={path[step]}>
                <Popup className="custom-popup">
                  <div className="text-slate-900 font-bold">Vessel Alpha-1</div>
                  <div className="text-xs text-slate-600">Lat: {path[step][0].toFixed(4)}</div>
                </Popup>
              </Marker>
            )}
            <RecenterMap coords={path[step]} />
          </MapContainer>
          
          <div className="absolute bottom-4 left-4 z-[1000] bg-slate-900/80 p-3 rounded-lg border border-cyan-500/30 backdrop-blur-md">
             <p className="text-[10px] text-cyan-400 uppercase font-bold">Route Distance</p>
             <p className="text-xl font-mono">{totalDistance} NM</p>
          </div>
        </div>

        {/* Right: Live Data Panel */}
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <StatCard icon={<Waves className="text-blue-400"/>} label="Wave Height" value={`${telemetry.wave_h.toFixed(2)} m`} />
            <StatCard icon={<Wind className="text-teal-400"/>} label="Wind Speed" value={`${telemetry.wind_s.toFixed(1)} km/h`} />
          </div>

          <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 shadow-xl">
            <h3 className="text-sm font-semibold text-slate-400 mb-4 flex items-center gap-2 uppercase tracking-tighter">
              <Activity size={16} className="text-cyan-400 animate-pulse"/> Propulsion Load Analysis
            </h3>
            <div className="w-full bg-slate-900 rounded-full h-3 mb-2 border border-slate-700">
              <div 
                className={`h-3 rounded-full transition-all duration-700 ${telemetry.load > 85 ? 'bg-red-500' : 'bg-cyan-500'}`}
                style={{ width: `${Math.min(telemetry.load, 100)}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center mt-2">
                <span className="text-[10px] text-slate-500">DYNAMIC THRUST</span>
                <span className="text-lg font-mono text-cyan-400 font-bold">{telemetry.load.toFixed(1)}%</span>
            </div>
          </div>

          <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 h-64 flex flex-col shadow-inner">
            <h3 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                <Navigation size={16}/> AUTO-LOGGING SYSTEM
            </h3>
            <div className="overflow-y-auto flex-1 space-y-2 pr-2 custom-scrollbar">
              {logs.map((log, i) => (
                <div key={i} className="flex justify-between items-center p-2 bg-slate-900/40 rounded-lg border border-slate-700/50 hover:border-cyan-500/30 transition-colors">
                  <span className="text-[10px] text-slate-500 font-mono">{log.time}</span>
                  <span className="text-xs font-semibold text-slate-300">{log.pos}</span>
                  <span className={`text-xs font-bold ${parseFloat(log.wave) > 2 ? 'text-orange-400' : 'text-cyan-500'}`}>{log.wave}m</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: Analytics & Controls */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700 h-80 shadow-2xl">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">Vessel Physical Response</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                cursor={{fill: '#1e293b'}}
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }} 
              />
              <Bar dataKey="val" fill="#22d3ee" radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700 flex flex-col justify-center shadow-2xl">
            <h3 className="text-lg font-semibold mb-6">Mission Deployment Settings</h3>
            <div className="grid grid-cols-2 gap-6 w-full">
                <div className="space-y-2">
                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Origin Port</label>
                    <select className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none" value={source} onChange={(e) => setSource(e.target.value)}>
                        {Object.keys(PORTS).map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Target Destination</label>
                    <select className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none" value={destination} onChange={(e) => setDestination(e.target.value)}>
                        {Object.keys(PORTS).map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </div>
            </div>
            <div className="mt-10 flex gap-4 items-center p-4 bg-cyan-900/10 rounded-2xl border border-cyan-500/20">
                <div className="bg-cyan-500/20 p-3 rounded-full">
                    <Navigation className="text-cyan-400 animate-spin-slow" size={24}/>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed italic">
                    The routing engine utilizes Dijkstra's algorithm across 30,000+ maritime network segments to ensure land-avoidance and Suez/Panama compliance.
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};

// Map Recenter Component
const RecenterMap = ({ coords }) => {
  const map = useMap();
  useEffect(() => {
    if (coords) map.panTo(coords, { animate: true, duration: 1 });
  }, [coords]);
  return null;
};

// Dashboard Card Component
const StatCard = ({ icon, label, value }) => (
  <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 flex items-center gap-5 shadow-lg transition-transform hover:scale-[1.02]">
    <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-700">{icon}</div>
    <div>
      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{label}</p>
      <p className="text-xl font-mono font-bold text-white">{value}</p>
    </div>
  </div>
);

export default MaritimeDigitalTwin;