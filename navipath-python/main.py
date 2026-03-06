"""
NaviPath Python Service
FastAPI service for maritime route calculation using searoute and folium
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import folium
import searoute as sr
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut, GeocoderUnavailable
import json
import os

app = FastAPI(title="NaviPath Route Service")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Port database with coordinates
PORT_DATABASE = {
    "INMAA": {"name": "Chennai Port", "country": "India", "lat": 13.0827, "lon": 80.2707},
    "INBOM": {"name": "Mumbai Port", "country": "India", "lat": 18.9388, "lon": 72.8354},
    "CNSHA": {"name": "Shanghai Port", "country": "China", "lat": 31.2304, "lon": 121.4737},
    "CNHKG": {"name": "Hong Kong", "country": "China", "lat": 22.3193, "lon": 114.1694},
    "SGSIN": {"name": "Singapore Port", "country": "Singapore", "lat": 1.2644, "lon": 103.8222},
    "USLAX": {"name": "Los Angeles", "country": "USA", "lat": 33.7405, "lon": -118.2726},
    "USNYC": {"name": "New York", "country": "USA", "lat": 40.6892, "lon": -74.0445},
    "AEJEA": {"name": "Jebel Ali", "country": "UAE", "lat": 25.0147, "lon": 55.0601},
    "NLRTM": {"name": "Rotterdam", "country": "Netherlands", "lat": 51.9225, "lon": 4.4792},
    "BRRIO": {"name": "Rio de Janeiro", "country": "Brazil", "lat": -22.9104, "lon": -43.2045},
    "ITNAP": {"name": "Naples", "country": "Italy", "lat": 40.8518, "lon": 14.2681},
    "GBLND": {"name": "London", "country": "UK", "lat": 51.5074, "lon": -0.1278},
    "JPTOK": {"name": "Tokyo", "country": "Japan", "lat": 35.6762, "lon": 139.6503},
    "AUSYD": {"name": "Sydney", "country": "Australia", "lat": -33.8688, "lon": 151.2093},
    "ZADUR": {"name": "Durban", "country": "South Africa", "lat": -29.8587, "lon": 31.0218},
}

# Geocoder instance
geolocator = Nominatim(user_agent="navipath_route_service")


class RouteRequest(BaseModel):
    source: str
    destination: str
    speed_knots: Optional[float] = 14.0


class GeocodeRequest(BaseModel):
    address: str


@app.get("/")
async def root():
    return {"message": "NaviPath Route Service is running", "version": "1.0.0"}


@app.get("/api/ports")
async def get_ports():
    """Get all available ports"""
    return PORT_DATABASE


@app.get("/api/ports/{port_code}")
async def get_port(port_code: str):
    """Get details of a specific port"""
    if port_code not in PORT_DATABASE:
        raise HTTPException(status_code=404, detail="Port not found")
    return PORT_DATABASE[port_code]


@app.post("/api/geocode")
async def geocode_address(request: GeocodeRequest):
    """Geocode an address to coordinates"""
    try:
        location = geolocator.geocode(request.address, timeout=10)
        if location:
            return {
                "lat": location.latitude,
                "lon": location.longitude,
                "address": location.address
            }
        raise HTTPException(status_code=404, detail="Address not found")
    except (GeocoderTimedOut, GeocoderUnavailable) as e:
        raise HTTPException(status_code=503, detail=f"Geocoding service unavailable: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/routes/calculate")
async def calculate_route(request: RouteRequest):
    """Calculate maritime route using searoute"""
    try:
        source = request.source.upper()
        dest = request.destination.upper()
        
        # Get port coordinates
        if source not in PORT_DATABASE:
            raise HTTPException(status_code=404, detail=f"Source port '{source}' not found")
        if dest not in PORT_DATABASE:
            raise HTTPException(status_code=404, detail=f"Destination port '{dest}' not found")
        
        source_coords = [PORT_DATABASE[source]["lon"], PORT_DATABASE[source]["lat"]]
        dest_coords = [PORT_DATABASE[dest]["lon"], PORT_DATABASE[dest]["lat"]]
        
        # Calculate route using searoute
        route = sr.get_route(source_coords, dest_coords)
        
        # Extract route geometry
        route_geometry = route.geometry.coordinates
        route_length_km = route.properties["distance"]["value"]
        
        # Calculate ETA based on speed
        speed_knots = request.speed_knots
        speed_kmh = speed_knots * 1.852  # Convert knots to km/h
        eta_hours = route_length_km / speed_kmh
        eta_days = eta_hours / 24
        
        # Calculate fuel consumption (rough estimate: 0.0002 liters per ton-km)
        # Assuming average vessel of 50,000 tons
        fuel_consumption_liters = route_length_km * 50000 * 0.0002
        
        # Prepare waypoints for frontend (convert to [lat, lon] for Leaflet)
        waypoints = [[coord[1], coord[0]] for coord in route_geometry]
        
        return {
            "source": source,
            "destination": dest,
            "sourceName": PORT_DATABASE[source]["name"],
            "destName": PORT_DATABASE[dest]["name"],
            "path": waypoints,
            "distance_km": round(route_length_km, 2),
            "distance_nm": round(route_length_km / 1.852, 2),
            "eta_hours": round(eta_hours, 2),
            "eta_days": round(eta_days, 2),
            "speed_knots": speed_knots,
            "fuel_consumption_liters": round(fuel_consumption_liters, 2),
            "fuel_consumption_tonnes": round(fuel_consumption_liters / 1000, 2),
            "geometry": route_geometry
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/routes/map")
async def generate_map(request: RouteRequest):
    """Generate an interactive Folium map for the route"""
    try:
        source = request.source.upper()
        dest = request.destination.upper()
        
        # Get port coordinates
        if source not in PORT_DATABASE:
            raise HTTPException(status_code=404, detail=f"Source port '{source}' not found")
        if dest not in PORT_DATABASE:
            raise HTTPException(status_code=404, detail=f"Destination port '{dest}' not found")
        
        source_coords = [PORT_DATABASE[source]["lon"], PORT_DATABASE[source]["lat"]]
        dest_coords = [PORT_DATABASE[dest]["lon"], PORT_DATABASE[dest]["lat"]]
        
        # Calculate route
        route = sr.get_route(source_coords, dest_coords)
        route_geometry = route.geometry.coordinates
        route_length_km = route.properties["distance"]["value"]
        
        # Create Folium map centered on the route
        center_lat = (source_coords[1] + dest_coords[1]) / 2
        center_lon = (source_coords[0] + dest_coords[0]) / 2
        
        m = folium.Map(
            location=[center_lat, center_lon],
            zoom_start=3,
            tiles='CartoDB dark_matter'
        )
        
        # Add source marker
        folium.Marker(
            [source_coords[1], source_coords[0]],
            popup=f"<b>{PORT_DATABASE[source]['name']}</b><br>Origin",
            icon=folium.Icon(color='green', icon='play', prefix='fa')
        ).add_to(m)
        
        # Add destination marker
        folium.Marker(
            [dest_coords[1], dest_coords[0]],
            popup=f"<b>{PORT_DATABASE[dest]['name']}</b><br>Destination",
            icon=folium.Icon(color='red', icon='stop', prefix='fa')
        ).add_to(m)
        
        # Add route line
        folium.PolyLine(
            [[coord[1], coord[0]] for coord in route_geometry],
            weight=3,
            color='#3b82f6',
            opacity=0.8
        ).add_to(m)
        
        # Add start/end labels
        folium.Marker(
            [source_coords[1], source_coords[0]],
            icon=folium.DivIcon(
                html=f'<div style="font-size: 10pt; color: #10b981; font-weight: bold;">{PORT_DATABASE[source]["name"]}</div>'
            )
        ).add_to(m)
        
        folium.Marker(
            [dest_coords[1], dest_coords[0]],
            icon=folium.DivIcon(
                html=f'<div style="font-size: 10pt; color: #ef4444; font-weight: bold;">{PORT_DATABASE[dest]["name"]}</div>'
            )
        ).add_to(m)
        
        # Fit bounds to show entire route
        m.fit_bounds(m.get_bounds())
        
        # Return map as HTML
        return {
            "map_html": m._repr_html_(),
            "distance_km": round(route_length_km, 2)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5001)
