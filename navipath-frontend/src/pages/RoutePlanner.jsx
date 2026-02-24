import React, { useState, useEffect } from 'react';
import ShipMap from '../components/ShipMap';
import { Navigation, Clock, Anchor, MapPin, Globe } from 'lucide-react';
import { PORT_DATABASE, getCountryFromID } from '../utils/portMapping';

const RoutePlanner = () => {
  const [activeRoute, setActiveRoute] = useState(null);
  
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
        const res = await fetch('http://localhost:5000/api/routes/ports');
        const data = await res.json(); // Returns array like ["INMAA", "CNSHA", "USLAX"]
        setAvailablePortIDs(data);
      } catch (err) {
        console.error("Failed to load ports:", err);
      }
    };
    fetchPorts();
  }, []);

  // --- HELPER FUNCTIONS FOR DROPDOWNS ---

  // A. Get Unique Countries based on the available ports
  const getUniqueCountries = () => {
    const countries = new Set();
    availablePortIDs.forEach(id => {
        // Use our utility or derive from first 2 letters
        const countryName = PORT_DATABASE[id]?.country || getCountryFromID(id);
        countries.add(countryName);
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

    try {
        const response = await fetch('http://localhost:5000/api/routes/calculate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ source: sourcePort, destination: destPort })
        });

        if (!response.ok) throw new Error("Route not found in database");

        const data = await response.json();

        setActiveRoute({
            start: PORT_DATABASE[data.source]?.name || data.source,
            end: PORT_DATABASE[data.destination]?.name || data.destination,
            startCoords: data.path[0],          
            endCoords: data.path[data.path.length - 1], 
            waypoints: data.path.slice(1, -1),
            distance: data.distance,
            days:data.days,
            duration:data.duration
        });

    } catch (error) {
        alert("Route data not available for this combination.");
    }
  };

  return (
    <div className="h-screen w-full bg-[#0f172a] pt-24 px-4 pb-4 flex gap-4 overflow-hidden">
      
      {/* Sidebar Controls */}
      <div className="w-96 flex flex-col gap-4 z-10 overflow-y-auto custom-scrollbar">
        
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Navigation className="text-blue-400" /> Route Planner
            </h2>
            
            <form onSubmit={handleCalculate} className="space-y-6">
                
                {/* === SECTION 1: ORIGIN === */}
                <div className="space-y-3 p-3 bg-white/5 rounded-xl border border-white/5">
                    <p className="text-xs text-blue-400 uppercase font-bold tracking-wider">Origin Details</p>
                    
                    {/* Source Country */}
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Country</label>
                        <div className="relative">
                            <Globe className="absolute left-3 top-2.5 text-gray-400" size={16} />
                            <select 
                                className="w-full bg-slate-900 border border-white/10 rounded-lg py-2 pl-10 text-white text-sm focus:border-blue-500 outline-none"
                                value={sourceCountry}
                                onChange={(e) => {
                                    setSourceCountry(e.target.value);
                                    setSourcePort(''); // Reset port when country changes
                                }}
                            >
                                <option value="">Select Country...</option>
                                {getUniqueCountries().map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Source Port (Dependent on Country) */}
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Port</label>
                        <div className="relative">
                            <Anchor className="absolute left-3 top-2.5 text-gray-400" size={16} />
                            <select 
                                className="w-full bg-slate-900 border border-white/10 rounded-lg py-2 pl-10 text-white text-sm focus:border-blue-500 outline-none disabled:opacity-50"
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

                {/* === SECTION 2: DESTINATION === */}
                <div className="space-y-3 p-3 bg-white/5 rounded-xl border border-white/5">
                    <p className="text-xs text-green-400 uppercase font-bold tracking-wider">Destination Details</p>
                    
                    {/* Dest Country */}
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Country</label>
                        <div className="relative">
                            <Globe className="absolute left-3 top-2.5 text-gray-400" size={16} />
                            <select 
                                className="w-full bg-slate-900 border border-white/10 rounded-lg py-2 pl-10 text-white text-sm focus:border-blue-500 outline-none"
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
                            <MapPin className="absolute left-3 top-2.5 text-gray-400" size={16} />
                            <select 
                                className="w-full bg-slate-900 border border-white/10 rounded-lg py-2 pl-10 text-white text-sm focus:border-blue-500 outline-none disabled:opacity-50"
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

                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg shadow-lg shadow-blue-900/40 transition-all">
                    Calculate Voyage
                </button>
            </form>
        </div>

        {/* Results Card */}
        {activeRoute && (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl animate-fade-in-up mt-4">
        
        <h3 className="text-sm uppercase tracking-widest text-gray-400 font-bold mb-4 border-b border-white/10 pb-2">
            Voyage Metrics
            <h1>{activeRoute.distance}</h1>
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
            
            {/* Distance Card */}
            <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl flex flex-col items-center justify-center text-center">
                <div className="flex items-center gap-2 text-blue-300 text-xs font-bold uppercase mb-1">
                    <Navigation size={14} /> Total Distance
                </div>
                <div className="text-2xl font-mono font-bold text-white">
                    {activeRoute.distance}
                </div>
            </div>

            {/* Time Card */}
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex flex-col items-center justify-center text-center">
                <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase mb-1">
                    <Clock size={14} /> ETA
                </div>
                <div className="text-2xl font-mono font-bold text-white">
                    {activeRoute.days}
                </div>
                <div className="text-xs text-emerald-400/60 font-mono mt-1">
                    ({activeRoute.duration})
                </div>
            </div>

        </div>

        {/* Status Badge */}
        <div className="mt-4 p-3 bg-slate-800 rounded-lg flex justify-between items-center text-xs text-gray-400">
            <span>Route ID: <span className="text-white font-mono">RT-{Math.floor(Math.random() * 9000) + 1000}</span></span>
            <span className="flex items-center gap-1 text-green-400">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Optimal Path
            </span>
        </div>

    </div>
)}
      </div>

      {/* Map Display */}
      <div className="flex-1 h-full relative z-0">
         <ShipMap routeData={activeRoute} />
      </div>

    </div>
  );
};

export default RoutePlanner;