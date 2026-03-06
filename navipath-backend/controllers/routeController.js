// Import the JSON data
// ensure the 'data' folder exists next to 'controllers' folder
let routeData;
try {
    routeData = require('../predefined_routes/Routes.json');
    console.log(`✅ Loaded ${routeData.routes.length} routes from Routes.json`);
} catch (error) {
    console.error('❌ Failed to load Routes.json:', error.message);
    routeData = { routes: [] }; // Fallback to empty routes
}

const searoute = require('searoute-js');

// Port database - in production, this should be in a database
const PORT_DATABASE = {
    "INMAA": { country: "India", name: "Chennai Port", lat: 13.0827, lon: 80.2707 },
    "INBOM": { country: "India", name: "Mumbai Port", lat: 18.9388, lon: 72.8354 },
    "CNSHA": { country: "China", name: "Shanghai Port", lat: 31.2304, lon: 121.4737 },
    "CNHKG": { country: "China", name: "Hong Kong", lat: 22.3193, lon: 114.1694 },
    "SGSIN": { country: "Singapore", name: "Singapore Port", lat: 1.2644, lon: 103.8222 },
    "USLAX": { country: "USA", name: "Los Angeles", lat: 33.7405, lon: -118.2726 },
    "USNYC": { country: "USA", name: "New York", lat: 40.6892, lon: -74.0445 },
    "AEJEA": { country: "UAE", name: "Jebel Ali", lat: 25.0147, lon: 55.0601 },
    "NLRTM": { country: "Netherlands", name: "Rotterdam", lat: 51.9225, lon: 4.4792 },
    "BRRIO": { country: "Brazil", name: "Rio de Janeiro", lat: -22.9104, lon: -43.2045 },
    "ITNAP": { country: "Italy", name: "Naples", lat: 40.8518, lon: 14.2681 },
    "GBLND": { country: "UK", name: "London", lat: 51.5074, lon: -0.1278 },
    "JPTOK": { country: "Japan", name: "Tokyo", lat: 35.6762, lon: 139.6503 },
    "AUSYD": { country: "Australia", name: "Sydney", lat: -33.8688, lon: 151.2093 },
    "ZADUR": { country: "South Africa", name: "Durban", lat: -29.8587, lon: 31.0218 },
};

// @desc    Get List of Available Ports (for Dropdowns)
// @route   GET /api/routes/ports
exports.getAvailablePorts = (req, res) => {
    try {
        const ports = Object.keys(PORT_DATABASE).sort();
        console.log("request received for ports, found:", ports.length);
        // Return JSON explicitly
        res.status(200).json(ports);

    } catch (error) {
        console.error("Error fetching ports:", error);
        res.status(500).json({ error: "Failed to load ports data" });
    }
};

// @desc    Calculate/Get Specific Route Geometry
// @route   POST /api/routes/calculate
exports.calculateRoute = (req, res) => {
    try {
        const { source, destination, speed_knots } = req.body;

        // Validate input
        if (!source || !destination) {
            return res.status(400).json({ error: "Source and destination are required" });
        }

        if (!PORT_DATABASE[source] || !PORT_DATABASE[destination]) {
            return res.status(404).json({ error: "Port coordinates not found" });
        }

        const speed = speed_knots || 14; // default 14 knots

        console.log(`Searching route: ${source} -> ${destination} at ${speed} knots`);

        // Get coordinates
        const originCoords = [PORT_DATABASE[source].lon, PORT_DATABASE[source].lat];
        const destCoords = [PORT_DATABASE[destination].lon, PORT_DATABASE[destination].lat];

        // Create GeoJSON points
        const originPoint = {
            type: "Feature",
            geometry: {
                type: "Point",
                coordinates: originCoords
            }
        };

        const destPoint = {
            type: "Feature",
            geometry: {
                type: "Point",
                coordinates: destCoords
            }
        };

        // Calculate route using searoute-js
        const route = searoute(originPoint, destPoint);

        if (!route || !route.geometry || !route.geometry.coordinates) {
            console.log(`Route not found: ${source} -> ${destination}`);
            return res.status(404).json({ msg: "Route not found", source, destination });
        }

        // Distance in nautical miles
        const distance_nm = route.properties.length;
        const distance_km = distance_nm * 1.852; // convert to km

        // ETA in hours
        const eta_hours = distance_nm / speed;

        // Path: swap to [lat, lng] for Leaflet
        const leafletPath = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);
        
        // Construct the response
        res.json({
            source,
            destination,
            path: leafletPath,
            distance: `${distance_km.toFixed(0)} km`, 
            duration: `${eta_hours.toFixed(0)} Hours`,
            days: `${(eta_hours / 24).toFixed(1)} Days`
        });

    } catch (error) {
        console.error("Error calculating route:", error);
        res.status(500).json({ error: "Server error processing route" });
    }
};
