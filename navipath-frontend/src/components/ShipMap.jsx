import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';

// Fix for default marker icons in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Custom Ship Icon (Using an SVG string for a custom marker)
const shipIcon = new L.DivIcon({
  className: 'custom-icon',
  html: `<div style="background-color: #3b82f6; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px #3b82f6;"></div>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6]
});

// Port Icon
const portIcon = new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png', // Simple anchor icon
    iconSize: [24, 24],
    iconAnchor: [12, 12]
});

const ShipMap = ({ routeData }) => {
  const position = [20.5937, 78.9629]; // Default Center (India/Asia region)

  return (
    <div className="h-full w-full rounded-xl overflow-hidden border border-white/10 shadow-2xl relative z-0">
        
      <MapContainer center={position} zoom={4} scrollWheelZoom={true} className="h-full w-full">
        
        {/* Dark Mode Map Tiles - The "Cool" Factor */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {/* Render the Active Route if it exists */}
        {routeData && (
          <>
            {/* Start Port */}
            <Marker position={routeData.startCoords} icon={portIcon}>
               <Popup>Start: {routeData.start}</Popup>
            </Marker>

            {/* End Port */}
            <Marker position={routeData.endCoords} icon={portIcon}>
               <Popup>Destination: {routeData.end}</Popup>
            </Marker>

            {/* The Path Line */}
            <Polyline 
              positions={[routeData.startCoords, ...routeData.waypoints, routeData.endCoords]} 
              pathOptions={{ color: '#3b82f6', weight: 3, dashArray: '10, 10', opacity: 0.8 }} 
            />
            
            {/* The Ship Moving on the Route (Simulated at a waypoint) */}
            <Marker position={routeData.waypoints[1]} icon={shipIcon}>
                <Popup>
                    <div className="text-slate-900">
                        <strong>MV Ocean Titan</strong><br/>
                        Speed: 14.5 knots<br/>
                        Status: En Route
                    </div>
                </Popup>
            </Marker>
          </>
        )}

      </MapContainer>
    </div>
  );
};

export default ShipMap;