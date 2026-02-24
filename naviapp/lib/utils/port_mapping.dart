class PortUtils {
  static final Map<String, Map<String, String>> portDatabase = {
    "INMAA": {"country": "India", "name": "Chennai Port"},
    "INBOM": {"country": "India", "name": "Mumbai Port"},
    "CNSHA": {"country": "China", "name": "Shanghai Port"},
    "CNHKG": {"country": "China", "name": "Hong Kong"},
    "SGSIN": {"country": "Singapore", "name": "Singapore Port"},
    "USLAX": {"country": "USA", "name": "Los Angeles"},
    "USNYC": {"country": "USA", "name": "New York"},
    "AEJEA": {"country": "UAE", "name": "Jebel Ali"},
    "NLRTM": {"country": "Netherlands", "name": "Rotterdam"},
    "BRRIO": { "country": "Brazil", "name": "Rio de Janeiro" },
      "ITNAP": { "country": "Italy", "name": "Naples" }
  };

  static String getCountry(String portId) {
    if (portDatabase.containsKey(portId)) return portDatabase[portId]!['country']!;
    
    // Fallback logic
    String prefix = portId.substring(0, 2);
    const map = {
      "IN": "India", "CN": "China", "SG": "Singapore", 
      "US": "USA", "AE": "UAE", "NL": "Netherlands",

    };
    return map[prefix] ?? "Unknown";
  }

  static String getPortName(String portId) {
    return portDatabase[portId]?['name'] ?? portId;
  }
}