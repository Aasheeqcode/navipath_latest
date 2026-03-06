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

// @desc    Get List of Available Ports (for Dropdowns)
// @route   GET /api/routes/ports
exports.getAvailablePorts = (req, res) => {
    try {
        const ports = new Set();
        
        // Loop through the JSON and collect all unique port IDs
        if (routeData && routeData.routes) {
            routeData.routes.forEach(route => {
                if (route.ports && route.ports.length >= 2) {
                    ports.add(route.ports[0]); // Source
                    ports.add(route.ports[1]); // Destination
                }
            });
        }

        // Convert Set to Array and sort alphabetically
        const portList = Array.from(ports).sort();
        console.log("request received for ports, found:", portList.length);
        // Return JSON explicitly
        res.status(200).json(portList);

    } catch (error) {
        console.error("Error fetching ports:", error);
        res.status(500).json({ error: "Failed to load ports data" });
    }
};

// @desc    Calculate/Get Specific Route Geometry
// @route   POST /api/routes/calculate
exports.calculateRoute = (req, res) => {
    try {
        const { source, destination } = req.body;

        // Validate input
        if (!source || !destination) {
            return res.status(400).json({ error: "Source and destination are required" });
        }

        console.log(`Searching route: ${source} -> ${destination}`);

        // Check if route data is loaded
        if (!routeData || !routeData.routes || routeData.routes.length === 0) {
            console.error("Route data not loaded");
            return res.status(500).json({ error: "Route database is empty or not loaded" });
        }

        // Find the route in the JSON file matching both ports
        const foundRoute = routeData.routes.find(r => 
            (r.ports[0] === source && r.ports[1] === destination) ||
            (r.ports[0] === destination && r.ports[1] === source)
        );

        if (!foundRoute) {
            console.log(`Route not found: ${source} -> ${destination}`);
            return res.status(404).json({ msg: "Route not found in database", source, destination });
        }

        // IMPORTANT: GeoJSON format is [Longitude, Latitude]
        // Leaflet Map format is [Latitude, Longitude]
        // We must swap the coordinates here before sending to frontend.
        const leafletPath = foundRoute.geometry.coordinates.map(coord => [coord[1], coord[0]]);
        console.log(foundRoute.distance_km);
        console.log(foundRoute.eta_hours);
        
        // Validate route data
        if (!foundRoute.distance_km || !foundRoute.eta_hours) {
            console.error("Route missing distance or ETA data");
            return res.status(500).json({ error: "Route data is incomplete" });
        }
        
        // Construct the response
        res.json({
        source,
        destination,
        path: leafletPath,
        
        // 👇 HERE IS THE DATA MAPPING
        // We format it nicely for the frontend here
        distance: `${foundRoute.distance_km.toFixed(0)} km`, 
        duration: `${foundRoute.eta_hours.toFixed(0)} Hours`,
        days: `${(foundRoute.eta_hours / 24).toFixed(1)} Days`
    });

    } catch (error) {
        console.error("Error calculating route:", error);
        res.status(500).json({ error: "Server error processing route" });
    }
};
