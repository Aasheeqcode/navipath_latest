import React from 'react';
import { Anchor, Navigation, Droplets, MapPin, MoreHorizontal } from 'lucide-react';

const ShipCard = ({ ship }) => {
  // Helper to determine status color
  const statusColors = {
    'En Route': 'bg-green-500/20 text-green-400 border-green-500/50',
    'Docked': 'bg-blue-500/20 text-blue-400 border-blue-500/50',
    'Maintenance': 'bg-orange-500/20 text-orange-400 border-orange-500/50',
    'Delayed': 'bg-red-500/20 text-red-400 border-red-500/50',
  };

  return (
    <div className="group relative bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden hover:border-blue-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-900/20">
      
      {/* Top Section: Image & Overlay */}
      <div className="relative h-48 w-full overflow-hidden">
        <img 
          src={ship.image} 
          alt={ship.name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-transparent to-transparent opacity-90" />
        
        {/* Status Badge */}
        <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-md ${statusColors[ship.status] || 'bg-gray-500/20 text-gray-400'}`}>
          {ship.status}
        </div>

        {/* Ship Name Overlay */}
        <div className="absolute bottom-4 left-4">
          <p className="text-gray-400 text-xs font-mono mb-1">{ship.imo}</p>
          <h3 className="text-xl font-bold text-white tracking-wide">{ship.name}</h3>
        </div>
      </div>

      {/* Bottom Section: Stats Grid */}
      <div className="p-4 grid grid-cols-2 gap-4">
        
        {/* Destination */}
        <div className="col-span-2 flex items-start gap-3 p-3 rounded-xl bg-slate-800/40">
           <MapPin size={18} className="text-blue-400 mt-1 shrink-0" />
           <div>
              <p className="text-xs text-gray-400">Destination</p>
              <p className="text-sm font-semibold text-white truncate">{ship.destination}</p>
              <p className="text-[10px] text-gray-500">ETA: {ship.eta}</p>
           </div>
        </div>

        {/* Speed */}
        <div className="flex items-center gap-2">
           <div className="p-2 rounded-lg bg-slate-800/40 text-blue-400">
             <Navigation size={16} />
           </div>
           <div>
             <p className="text-xs text-gray-400">Speed</p>
             <p className="text-sm font-mono text-white">{ship.speed} kn</p>
           </div>
        </div>

        {/* Cargo Load */}
        <div className="flex items-center gap-2">
           <div className="p-2 rounded-lg bg-slate-800/40 text-purple-400">
             <Anchor size={16} />
           </div>
           <div>
             <p className="text-xs text-gray-400">Cargo</p>
             <p className="text-sm font-mono text-white">{ship.cargo}%</p>
           </div>
        </div>

      </div>

      {/* Action Footer */}
      <div className="px-4 pb-4 pt-2 flex justify-between items-center border-t border-white/5 mt-2">
         <span className="text-xs text-gray-500 font-mono">Updated: 10m ago</span>
         <button className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <MoreHorizontal size={20} />
         </button>
      </div>

    </div>
  );
};

export default ShipCard;