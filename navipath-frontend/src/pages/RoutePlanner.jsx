import React, { useState, useEffect, useRef } from 'react';
import ShipMap from '../components/ShipMap';
import { Navigation, Clock, Anchor, MapPin, Globe, Wind, Fuel, Save, RefreshCw, Ship, Droplets, Calendar } from 'lucide-react';
import { PORT_DATABASE, getCountryFromID } from '../utils/portMapping';

const RoutePlanner = () => {
  const [activeRoute, setActiveRoute] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showWeather, setShowWeather] = useState(false);
  const [vesselSpeed, setVesselSpeed] = useState(14);
  const [savedRoutes, setSavedRoutes] = useState([]);
  const [showSavedRoutes, setShowSavedRoutes] = useState(false);
  const mapRef = useRef(null);
  
  // Raw list of Port IDs from Backend (e.g. ["INMAA", "CNSHA"])
  const [availablePortIDs, setAvailablePortIDs] = useState([]);
  
  // Selection States
  const [sourceCountry, setSourceCountry] = useState('');
  const [sourcePort, setSourcePort] = useState('');
  
  const [destCountry, setDestCountry] = useState('');
  const [destPort, setDestPort] = useState('');

  // 1. Fetch Available Ports on Load
  useEffect(() => {
    const fetchPorts = async () => {
      try {
        // Try Python service first, fallback to Node.js backend
        let res = await fetch('http://localhost:5001/api/ports');
        if (!res.ok) {
          res = await fetch('http://localhost:5000/api/routes/ports');
        }
        const data = await res.json();
        
        // Handle both array and object responses
        if (Array.isArray(data)) {
          setAvailablePortIDs(data);
        } else if (typeof data === 'object') {
          // Python service returns object with port codes as keys
          setAvailablePortIDs(Object.keys(data));
        }
      } catch (err) {
        console.error("Failed to load ports:", err);
        // Fallback to static ports
        setAvailablePortIDs(Object.keys(PORT_DATABASE));
      }
    };
    fetchPorts();
    
    // Load saved routes from localStorage
    const saved = localStorage.getItem('savedRoutes');
    if (saved) {
      setSavedRoutes(JSON.parse(saved));
    }
  }, []);

  // --- HELPER FUNCTIONS FOR DROPDOWNS ---

  // A. Get Unique Countries based on the available ports
  const getUniqueCountries = () => {
    const countries = new Set();
    availablePortIDs.forEach(id => {
        // Use our utility or derive from first 2 letters
        const countryName = PORT_DATABASE[id]?.country || getCountryFromID(id);
        if (countryName && countryName !== 'Unknown') {
          countries.add(countryName);
        }
    });
    return Array.from(countries).sort();
  };

  // B. Get Ports filtered by selected Country
  const getPortsByCountry = (selectedCountry) => {
    return availablePortIDs.filter(id => {
        const countryName = PORT_DATABASE[id]?.country || getCountryFromID(id);
        return countryName === selectedCountry;
    });
  };

  // --- HANDLER ---

  const handleCalculate = async (e) => {
    e.preventDefault();
    if (!sourcePort || !destPort) return alert("Please select specific ports.");
    if (sourcePort === destPort) return alert("Source and destination cannot be the same.");

    setIsCalculating(true);

    try {
        // Try Python service first
        let response = await fetch('http://localhost:5000/api/routes/calculate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              source: sourcePort, 
              destination: destPort,
              speed_knots: vesselSpeed
            })
        });

        // Fallback to Node.js backend
        if (!response.ok) {
            response = await fetch('http://localhost:5000/api/routes/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ source: sourcePort, destination: destPort })
            });
        }

        if (!response.ok) throw new Error("Route not found in database");

        const data = await response.json();

        setActiveRoute({
            start: data.sourceName || PORT_DATABASE[data.source]?.name || data.source,
            end: data.destName || PORT_DATABASE[data.destination]?.name || data.destination,
            startCoords: data.path[0],          
            endCoords: data.path[data.path.length - 1], 
            waypoints: data.path.slice(1, -1),
            fullPath: data.path,
            distance_km: data.distance_km || parseFloat(data.distance?.replace(' km', '')),
            distance_nm: data.distance_nm,
            days: data.eta_days || data.days,
            hours: data.eta_hours || data.duration,
            fuel_liters: data.fuel_consumption_liters,
            fuel_tonnes: data.fuel_consumption_tonnes,
            speed: vesselSpeed,
            routeId: `RT-${Date.now().toString(36).toUpperCase()}`
        });

    } catch (error) {
        console.error("Route calculation error:", error);
        alert("Route data not available for this combination.");
    } finally {
        setIsCalculating(false);
    }
  };

  const handleSaveRoute = () => {
    if (!activeRoute) return;
    
    const newSavedRoutes = [...savedRoutes, { ...activeRoute, savedAt: new Date().toISOString() }];
    setSavedRoutes(newSavedRoutes);
    localStorage.setItem('savedRoutes', JSON.stringify(newSavedRoutes));
    alert("Route saved successfully!");
  };

  const handleLoadRoute = (route) => {
    setActiveRoute(route);
    setShowSavedRoutes(false);
  };

  const handleDeleteRoute = (index) => {
    const newRoutes = savedRoutes.filter((_, i) => i !== index);
    setSavedRoutes(newRoutes);
    localStorage.setItem('savedRoutes', JSON.stringify(newRoutes));
  };

  const handleRegenerate = () => {
    if (activeRoute) {
      const newSpeed = vesselSpeed === 14 ? 16 : vesselSpeed === 16 ? 12 : 14;
      setVesselSpeed(newSpeed);
      // Trigger recalculation
      document.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true }));
    }
  };

  return (
    <div className="h-screen w-full bg-[#0f172a] pt-24 px-4 pb-4 flex gap-4 overflow-hidden">
      
      {/* Sidebar Controls */}
      <div className="w-[420px] flex flex-col gap-4 z-10 overflow-y-auto custom-scrollbar">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600/20 to-cyan-600/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Ship className="text-cyan-400" /> Route Planner
                </h2>
                <button 
                  onClick={() => setShowSavedRoutes(!showSavedRoutes)}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                >
                  <Save size={14} /> Saved ({savedRoutes.length})
                </button>
            </div>
            <p className="text-xs text-gray-400">Calculate optimal maritime routes with real-time data</p>
        </div>

        {/* Saved Routes Panel */}
        {showSavedRoutes && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-xl animate-fade-in-up">
            <h3 className="text-sm font-bold text-white mb-3">Saved Routes</h3>
            {savedRoutes.length === 0 ? (
              <p className="text-xs text-gray-500">No saved routes yet.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {savedRoutes.map((route, idx) => (
                  <div key={idx} className="bg-slate-800/50 rounded-lg p-3 flex justify-between items-center">
                    <div>
                      <p className="text-xs text-white font-medium">{route.start} → {route.end}</p>
                      <p className="text-xs text-gray-500">{route.distance_km} km • {route.days}</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => handleLoadRoute(route)} className="p-1.5 bg-blue-600 rounded hover:bg-blue-500">
                        <Navigation size={12} />
                      </button>
                      <button onClick={() => handleDeleteRoute(idx)} className="p-1.5 bg-red-600 rounded hover:bg-red-500">
                        <Anchor size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        
        {/* Route Form */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl">
            
            <form onSubmit={handleCalculate} className="space-y-5">
                
                {/* Speed Control */}
                <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-xl p-3 border border-amber-500/20">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-xs text-amber-400 uppercase font-bold tracking-wider flex items-center gap-2">
                            <Clock size={14} /> Vessel Speed
                        </label>
                        <span className="text-sm font-mono text-white">{vesselSpeed} knots</span>
                    </div>
                    <input 
                        type="range" 
                        min="10" 
                        max="20" 
                        step="1"
                        value={vesselSpeed}
                        onChange={(e) => setVesselSpeed(Number(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>Slow (10)</span>
                        <span>Economy (14)</span>
                        <span>Fast (20)</span>
                    </div>
                </div>
                
                {/* === SECTION 1: ORIGIN === */}
                <div className="space-y-3 p-4 bg-gradient-to-br from-green-500/5 to-emerald-500/5 rounded-xl border border-green-500/10">
                    <p className="text-xs text-green-400 uppercase font-bold tracking-wider flex items-center gap-2">
                        <MapPin size={12} /> Origin Port
                    </p>
                    
                    {/* Source Country */}
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Country</label>
                        <div className="relative">
                            <Globe className="absolute left-3 top-3 text-gray-400" size={16} />
                            <select 
                                className="w-full bg-slate-900/80 border border-white/10 rounded-lg py-2.5 pl-10 text-white text-sm focus:border-green-500 outline-none transition-all"
                                value={sourceCountry}
                                onChange={(e) => {
                                    setSourceCountry(e.target.value);
                                    setSourcePort('');
                                }}
                            >
                                <option value="">Select Country...</option>
                                {getUniqueCountries().map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Source Port */}
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Port</label>
                        <div className="relative">
                            <Anchor className="absolute left-3 top-3 text-gray-400" size={16} />
                            <select 
                                className="w-full bg-slate-900/80 border border-white/10 rounded-lg py-2.5 pl-10 text-white text-sm focus:border-green-500 outline-none transition-all disabled:opacity-40"
                                value={sourcePort}
                                onChange={(e) => setSourcePort(e.target.value)}
                                disabled={!sourceCountry}
                            >
                                <option value="">Select Port...</option>
                                {getPortsByCountry(sourceCountry).map(id => (
                                    <option key={id} value={id}>
                                        {PORT_DATABASE[id]?.name || id} ({id})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Route Direction Indicator */}
                <div className="flex items-center justify-center gap-2">
                    <div className="h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent flex-1"></div>
                    <Navigation className="text-blue-400 rotate-90" size={20} />
                    <div className="h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent flex-1"></div>
                </div>

                {/* === SECTION 2: DESTINATION === */}
                <div className="space-y-3 p-4 bg-gradient-to-br from-red-500/5 to-rose-500/5 rounded-xl border border-red-500/10">
                    <p className="text-xs text-red-400 uppercase font-bold tracking-wider flex items-center gap-2">
                        <MapPin size={12} /> Destination Port
                    </p>
                    
                    {/* Dest Country */}
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Country</label>
                        <div className="relative">
                            <Globe className="absolute left-3 top-3 text-gray-400" size={16} />
                            <select 
                                className="w-full bg-slate-900/80 border border-white/10 rounded-lg py-2.5 pl-10 text-white text-sm focus:border-red-500 outline-none transition-all"
                                value={destCountry}
                                onChange={(e) => {
                                    setDestCountry(e.target.value);
                                    setDestPort('');
                                }}
                            >
                                <option value="">Select Country...</option>
                                {getUniqueCountries().map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Dest Port */}
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Port</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-3 text-gray-400" size={16} />
                            <select 
                                className="w-full bg-slate-900/80 border border-white/10 rounded-lg py-2.5 pl-10 text-white text-sm focus:border-red-500 outline-none transition-all disabled:opacity-40"
                                value={destPort}
                                onChange={(e) => setDestPort(e.target.value)}
                                disabled={!destCountry}
                            >
                                <option value="">Select Port...</option>
                                {getPortsByCountry(destCountry).map(id => (
                                    <option key={id} value={id}>
                                        {PORT_DATABASE[id]?.name || id} ({id})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                    <button 
                        type="submit" 
                        disabled={isCalculating}
                        className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-900/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {isCalculating ? (
                            <>
                                <RefreshCw className="animate-spin" size={18} /> Calculating...
                            </>
                        ) : (
                            <>
                                <Navigation size={18} /> Calculate Voyage
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>

        {/* Results Card - Enhanced */}
        {activeRoute && (
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl animate-fade-in-up">
                
                {/* Route Header */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                    <div>
                        <h3 className="text-xs uppercase tracking-widest text-gray-400 font-bold">
                            Voyage Plan
                        </h3>
                        <p className="text-lg font-bold text-white mt-1">
                            {activeRoute.start} <span className="text-blue-400">→</span> {activeRoute.end}
                        </p>
                    </div>
                    <div className="text-right">
                        <span className="text-xs font-mono text-green-400 bg-green-500/10 px-2 py-1 rounded">
                            {activeRoute.routeId}
                        </span>
                    </div>
                </div>
                
                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                    {/* Distance Card */}
                    <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl">
                        <div className="flex items-center gap-2 text-blue-300 text-xs font-bold uppercase mb-2">
                            <Navigation size={14} /> Distance
                        </div>
                        <div className="text-2xl font-mono font-bold text-white">
                            {activeRoute.distance_km?.toLocaleString()}
                        </div>
                        <div className="text-xs text-blue-400/60 mt-1">kilometers</div>
                        <div className="text-sm font-mono text-gray-400 mt-1">
                            {activeRoute.distance_nm?.toLocaleString()} nm
                        </div>
                    </div>

                    {/* ETA Card */}
                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl">
                        <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase mb-2">
                            <Clock size={14} /> Estimated Time
                        </div>
                        <div className="text-2xl font-mono font-bold text-white">
                            {activeRoute.days}
                        </div>
                        <div className="text-xs text-emerald-400/60 mt-1">days at {activeRoute.speed} knots</div>
                        <div className="text-sm font-mono text-gray-400 mt-1">
                            {activeRoute.hours} hours
                        </div>
                    </div>

                    {/* Fuel Consumption */}
                    <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl">
                        <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase mb-2">
                            <Fuel size={14} /> Fuel Required
                        </div>
                        <div className="text-2xl font-mono font-bold text-white">
                            {activeRoute.fuel_tonnes?.toLocaleString()}
                        </div>
                        <div className="text-xs text-amber-400/60 mt-1">tonnes (est.)</div>
                        <div className="text-sm font-mono text-gray-400 mt-1">
                            {activeRoute.fuel_liters?.toLocaleString()} L
                        </div>
                    </div>

                    {/* Speed */}
                    <div className="bg-purple-500/10 border border-purple-500/20 p-4 rounded-xl">
                        <div className="flex items-center gap-2 text-purple-300 text-xs font-bold uppercase mb-2">
                            <Ship size={14} /> Vessel Speed
                        </div>
                        <div className="text-2xl font-mono font-bold text-white">
                            {activeRoute.speed}
                        </div>
                        <div className="text-xs text-purple-400/60 mt-1">knots</div>
                        <div className="text-sm font-mono text-gray-400 mt-1">
                            {(activeRoute.speed * 1.852).toFixed(1)} km/h
                        </div>
                    </div>
                </div>

                {/* Weather Toggle */}
                <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg mb-4">
                    <div className="flex items-center gap-2">
                        <Wind className="text-cyan-400" size={16} />
                        <span className="text-xs text-gray-300">Weather Overlay</span>
                    </div>
                    <button 
                        onClick={() => setShowWeather(!showWeather)}
                        className={`w-12 h-6 rounded-full transition-all ${showWeather ? 'bg-cyan-500' : 'bg-slate-600'}`}
                    >
                        <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${showWeather ? 'translate-x-6' : 'translate-x-0.5'}`}></div>
                    </button>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                    <button 
                        onClick={handleSaveRoute}
                        className="flex-1 bg-slate-700/50 hover:bg-slate-600/50 text-white text-sm font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all"
                    >
                        <Save size={16} /> Save Route
                    </button>
                    <button 
                        onClick={handleRegenerate}
                        className="flex-1 bg-slate-700/50 hover:bg-slate-600/50 text-white text-sm font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all"
                    >
                        <RefreshCw size={16} /> Recalculate
                    </button>
                </div>

                {/* Status */}
                <div className="mt-4 p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg flex justify-between items-center">
                    <span className="text-xs text-gray-400">Status</span>
                    <span className="flex items-center gap-1 text-xs text-green-400">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Optimal Route Found
                    </span>
                </div>

            </div>
        )}
      </div>

      {/* Map Display */}
      <div className="flex-1 h-full relative z-0">
         <ShipMap 
            routeData={activeRoute} 
            showWeather={showWeather}
            ref={mapRef}
         />
      </div>

    </div>
  );
};

export default RoutePlanner;
