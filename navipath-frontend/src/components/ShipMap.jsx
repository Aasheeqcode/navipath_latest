import React, { useEffect, useRef, useImperativeHandle, forwardRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// Import leaflet CSS
import 'leaflet/dist/leaflet.css';

// Custom marker icons
const createShipIcon = (isMoving = false) => new L.DivIcon({
  className: 'custom-ship-icon',
  html: `
    <div style="
      position: relative;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        position: absolute;
        width: 24px;
        height: 24px;
        background: linear-gradient(135deg, #3b82f6, #06b6d4);
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 0 15px ${isMoving ? '#06b6d4' : '#3b82f6'}, 0 2px 10px rgba(0,0,0,0.3);
        animation: ${isMoving ? 'pulse 1.5s ease-in-out infinite' : 'none'};
      "></div>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
        <path d="M20 21c-1.39 0-2.78-.47-4-1.32-2.44 1.71-5.56 1.71-8 0C6.78 20.53 5.39 21 4 21H2v2h2c1.38 0 2.74-.35 4-.99 2.52 1.29 5.48 1.29 8 0 1.26.65 2.62.99 4 .99h2v-2h-2zM3.95 19H4c1.6 0 3.02-.88 4-2 .98 1.12 2.4 2 4 2s3.02-.88 4-2c.98 1.12 2.4 2 4 2h.05l1.89-6.68c.08-.26.06-.54-.06-.78s-.34-.42-.6-.5L20 10.62V6c0-1.1-.9-2-2-2h-3V1H9v3H6c-1.1 0-2 .9-2 2v4.62l-1.29.42c-.26.08-.48.26-.6.5s-.15.52-.06.78L3.95 19zM6 6h12v3.97L12 8 6 9.97V6z"/>
      </svg>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

const createPortIcon = (type = 'source') => new L.DivIcon({
  className: 'custom-port-icon',
  html: `
    <div style="
      position: relative;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        position: absolute;
        width: 100%;
        height: 100%;
        background: ${type === 'source' ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #ef4444, #dc2626)'};
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 4px 15px rgba(0,0,0,0.4);
      "></div>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      </svg>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40]
});

// Animated route line component
const AnimatedRoute = ({ positions }) => {
  const polylineRef = useRef();
  
  return (
    <Polyline 
      ref={polylineRef}
      positions={positions}
      pathOptions={{ 
        color: '#3b82f6', 
        weight: 4, 
        opacity: 0.9,
        dashArray: null,
        lineCap: 'round',
        lineJoin: 'round'
      }}
    />
  );
};

// Distance marker component
const DistanceMarkers = ({ positions }) => {
  const markers = [];
  const totalPoints = positions.length;
  
  // Add markers at intervals
  const interval = Math.max(1, Math.floor(totalPoints / 5));
  
  for (let i = interval; i < totalPoints - interval; i += interval) {
    const pos = positions[i];
    if (pos) {
      markers.push(
        <Marker 
          key={i} 
          position={pos}
          icon={new L.DivIcon({
            className: 'distance-marker',
            html: `<div style="
              background: rgba(15, 23, 42, 0.9);
              border: 1px solid rgba(59, 130, 246, 0.5);
              border-radius: 12px;
              padding: 4px 8px;
              font-size: 10px;
              color: #94a3b8;
              font-weight: 500;
              white-space: nowrap;
            ">●</div>`,
            iconSize: [30, 20],
            iconAnchor: [15, 10]
          })}
        />
      );
    }
  }
  
  return <>{markers}</>;
};

// Fit bounds component
const FitBounds = ({ routeData }) => {
  const map = useMap();
  
  useEffect(() => {
    if (routeData && routeData.fullPath && routeData.fullPath.length > 0) {
      const bounds = L.latLngBounds(routeData.fullPath);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [routeData, map]);
  
  return null;
};

// Zoom controls component
const ZoomControls = ({ onReset }) => {
  const map = useMap();
  
  return (
    <div className="leaflet-top leaflet-right" style={{ marginTop: '80px' }}>
      <div className="leaflet-control bg-slate-800 rounded-lg overflow-hidden shadow-xl">
        <button 
          onClick={() => map.zoomIn()}
          className="block w-full px-3 py-2 text-gray-300 hover:bg-slate-700 hover:text-white transition-colors border-b border-slate-700"
          title="Zoom In"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
          </svg>
        </button>
        <button 
          onClick={() => map.zoomOut()}
          className="block w-full px-3 py-2 text-gray-300 hover:bg-slate-700 hover:text-white transition-colors border-b border-slate-700"
          title="Zoom Out"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 13H5v-2h14v2z"/>
          </svg>
        </button>
        <button 
          onClick={() => map.setView([20, 78], 4)}
          className="block w-full px-3 py-2 text-gray-300 hover:bg-slate-700 hover:text-white transition-colors"
          title="Reset View"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

const ShipMap = forwardRef(({ routeData, showWeather }, ref) => {
  const mapRef = useRef(null);
  const [shipPosition, setShipPosition] = useState(null);
  const [animationStarted, setAnimationStarted] = useState(false);
  
  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    fitBounds: () => {
      if (mapRef.current && routeData) {
        const bounds = L.latLngBounds(routeData.fullPath || routeData.path);
        mapRef.current.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }));

  // Simulate ship movement
  useEffect(() => {
    if (routeData && routeData.waypoints && routeData.waypoints.length > 0) {
      // Start ship at the beginning
      setShipPosition(routeData.startCoords);
      setAnimationStarted(true);
      
      // Animate through waypoints
      let currentIndex = 0;
      const interval = setInterval(() => {
        if (currentIndex < routeData.waypoints.length) {
          setShipPosition(routeData.waypoints[currentIndex]);
          currentIndex++;
        } else {
          clearInterval(interval);
          setShipPosition(routeData.endCoords);
        }
      }, 1500);
      
      return () => clearInterval(interval);
    }
  }, [routeData]);

  const defaultCenter = [20.5937, 78.9629];
  const defaultZoom = 4;
  const maxBounds = [
    [-90, -180],
    [90, 180]
  ];
  
  // Build full route path
  const routePositions = routeData ? [
    routeData.startCoords, 
    ...(routeData.waypoints || []), 
    routeData.endCoords
  ] : [];

  return (
    <div className="h-full w-full rounded-xl overflow-hidden border border-white/10 shadow-2xl relative z-0">
      
      {/* Map Container */}
      <MapContainer 
        ref={mapRef}
        center={defaultCenter} 
        zoom={defaultZoom} 
        maxBounds={maxBounds}
        maxBoundsViscosity={1.0}
        scrollWheelZoom={true} 
        className="h-full w-full"
        zoomControl={false}
      >
        {/* Dark Mode Map Tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {/* Fit bounds when route changes */}
        <FitBounds routeData={routeData} />
        
        {/* Zoom controls */}
        <ZoomControls />

        {/* Render the Active Route if it exists */}
        {routeData && (
          <>
            {/* Source Port Marker */}
            <Marker 
              position={routeData.startCoords} 
              icon={createPortIcon('source')}
            >
               <Popup>
                 <div className="text-slate-900 min-w-[150px]">
                   <strong className="text-green-600">🟢 Origin Port</strong><br/>
                   <span className="font-medium">{routeData.start}</span><br/>
                   <span className="text-xs text-gray-500">
                     Lat: {routeData.startCoords[0].toFixed(4)}, Lon: {routeData.startCoords[1].toFixed(4)}
                   </span>
                 </div>
               </Popup>
            </Marker>

            {/* Destination Port Marker */}
            <Marker 
              position={routeData.endCoords} 
              icon={createPortIcon('destination')}
            >
               <Popup>
                 <div className="text-slate-900 min-w-[150px]">
                   <strong className="text-red-600">🔴 Destination Port</strong><br/>
                   <span className="font-medium">{routeData.end}</span><br/>
                   <span className="text-xs text-gray-500">
                     Lat: {routeData.endCoords[0].toFixed(4)}, Lon: {routeData.endCoords[1].toFixed(4)}
                   </span>
                 </div>
               </Popup>
            </Marker>

            {/* Animated Route Line */}
            <AnimatedRoute positions={routePositions} />
            
            {/* Distance Markers */}
            <DistanceMarkers positions={routePositions} />

            {/* Ship Marker - Moving along route */}
            {shipPosition && (
              <Marker 
                position={shipPosition} 
                icon={createShipIcon(animationStarted)}
              >
                  <Popup>
                      <div className="text-slate-900">
                          <strong>🚢 MV NaviPath Titan</strong><br/>
                          <span className="text-xs">Speed: {routeData.speed || 14} knots</span><br/>
                          <span className="text-xs text-green-600">Status: En Route</span>
                      </div>
                  </Popup>
              </Marker>
            )}
          </>
        )}

      </MapContainer>
      
      {/* Map Legend Overlay */}
      {routeData && (
        <div className="absolute bottom-4 left-4 bg-slate-900/90 backdrop-blur-sm rounded-lg p-3 z-[1000] border border-white/10 shadow-xl">
          <div className="text-xs font-bold text-white mb-2">Route Legend</div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-xs text-gray-300">Origin</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-xs text-gray-300">Destination</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-0.5 bg-blue-500"></div>
              <span className="text-xs text-gray-300">Route Path</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse"></div>
              <span className="text-xs text-gray-300">Vessel</span>
            </div>
          </div>
        </div>
      )}
      
      {/* Route Info Overlay */}
      {routeData && (
        <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-sm rounded-lg p-3 z-[1000] border border-white/10 shadow-xl">
          <div className="text-xs font-bold text-white mb-1">{routeData.start} → {routeData.end}</div>
          <div className="text-xs text-gray-400">
            {routeData.distance_km?.toLocaleString()} km • {routeData.days} days
          </div>
        </div>
      )}
      
      {/* Weather overlay indicator */}
      {showWeather && (
        <div className="absolute top-4 right-4 bg-cyan-500/90 backdrop-blur-sm rounded-lg px-3 py-1.5 z-[1000]">
          <span className="text-xs font-bold text-white flex items-center gap-1">
            🌤️ Weather Layer Active
          </span>
        </div>
      )}
      
      {/* CSS Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }
        
        .leaflet-popup-content-wrapper {
          background: white;
          border-radius: 8px;
        }
        
        .leaflet-popup-tip {
          background: white;
        }
        
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.5);
          border-radius: 3px;
        }
      `}</style>
    </div>
  );
});

ShipMap.displayName = 'ShipMap';

export default ShipMap;
