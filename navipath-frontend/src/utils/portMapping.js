// This maps the 5-letter UN/LOCODE to readable details with coordinates
export const PORT_DATABASE = {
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

// Helper to get country code from ID (First 2 letters)
export const getCountryFromID = (portId) => {
    if (!portId) return "Unknown";
    const code = portId.substring(0, 2);
    const countryMap = {
        "IN": "India",
        "CN": "China",
        "SG": "Singapore",
        "US": "USA",
        "AE": "UAE",
        "NL": "Netherlands",
        "BR": "Brazil",
        "IT": "Italy",
        "GB": "UK",
        "JP": "Japan",
        "AU": "Australia",
        "ZA": "South Africa"
    };
    // Return mapped name or just the code if not found
    return countryMap[code] || code;
};
