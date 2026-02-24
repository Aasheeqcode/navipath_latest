// This maps the 5-letter UN/LOCODE to readable details
export const PORT_DATABASE = {
    "INMAA": { country: "India", name: "Chennai Port" },
    "INBOM": { country: "India", name: "Mumbai Port" },
    "CNSHA": { country: "China", name: "Shanghai Port" },
    "CNHKG": { country: "China", name: "Hong Kong" },
    "SGSIN": { country: "Singapore", name: "Singapore Port" },
    "USLAX": { country: "USA", name: "Los Angeles" },
    "USNYC": { country: "USA", name: "New York" },
    "AEJEA": { country: "UAE", name: "Jebel Ali" },
    "NLRTM": { country: "Netherlands", name: "Rotterdam" },
    "BRRIO": { country: "Brazil", name: "Rio de Janeiro" },
    "ITNAP": { country: "Italy", name: "Naples" }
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
        "NL": "Netherlands"
    };
    // Return mapped name or just the code if not found
    return countryMap[code] || code;
};