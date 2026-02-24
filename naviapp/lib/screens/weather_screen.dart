import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';

class WeatherScreen extends StatefulWidget {
  @override
  _WeatherScreenState createState() => _WeatherScreenState();
}

class _WeatherScreenState extends State<WeatherScreen> {
  String _city = "Singapore";
  Map<String, dynamic>? _weatherData;
  LatLng _mapCenter = LatLng(1.3521, 103.8198);
  final MapController _mapController = MapController();

  void _fetchWeather() async {
    try {
      final geoRes = await http.get(Uri.parse('https://geocoding-api.open-meteo.com/v1/search?name=$_city&count=1&language=en&format=json'));
      final geoData = jsonDecode(geoRes.body);
      
      if (geoData['results'] == null) return;
      
      final lat = geoData['results'][0]['latitude'];
      final lon = geoData['results'][0]['longitude'];
      final name = geoData['results'][0]['name'];

      final weatherRes = await http.get(Uri.parse('https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon&current_weather=true'));
      final wData = jsonDecode(weatherRes.body);

      setState(() {
        _weatherData = wData['current_weather'];
        _city = name; // Update display name
        _mapCenter = LatLng(lat, lon);
      });
      _mapController.move(_mapCenter, 10);
    } catch (e) {
      print(e);
    }
  }

  @override
  void initState() {
    super.initState();
    _fetchWeather(); // Load default on start
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      extendBodyBehindAppBar: true,
      body: Stack(
        children: [
          // 1. MAP BACKGROUND
          FlutterMap(
            mapController: _mapController,
            options: MapOptions(initialCenter: _mapCenter, initialZoom: 10.0),
            children: [
              TileLayer(
                urlTemplate: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
                subdomains: ['a', 'b', 'c'],
              ),
              // OpenSeaMap Overlay
              TileLayer(urlTemplate: 'https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png'),
              MarkerLayer(markers: [
                Marker(
                  point: _mapCenter, 
                  child: Container(
                    decoration: BoxDecoration(shape: BoxShape.circle, color: Colors.blueAccent.withOpacity(0.3)),
                    child: Icon(Icons.location_on, color: Colors.redAccent, size: 40)
                  )
                )
              ]),
            ],
          ),

          // 2. SEARCH BAR PILL (Top)
          Positioned(
            top: 60, left: 20, right: 20,
            child: Container(
              height: 55,
              decoration: BoxDecoration(
                color: Color(0xFF1E293B).withOpacity(0.9),
                borderRadius: BorderRadius.circular(30),
                boxShadow: [BoxShadow(color: Colors.black45, blurRadius: 10, offset: Offset(0, 5))],
              ),
              child: Row(
                children: [
                  SizedBox(width: 20),
                  Icon(Icons.search, color: Colors.white54),
                  SizedBox(width: 10),
                  Expanded(
                    child: TextField(
                      style: TextStyle(color: Colors.white),
                      decoration: InputDecoration(
                        hintText: "Search Port or City...",
                        hintStyle: TextStyle(color: Colors.white38),
                        border: InputBorder.none,
                      ),
                      onChanged: (v) => _city = v,
                      onSubmitted: (_) => _fetchWeather(),
                    ),
                  ),
                  IconButton(
                    icon: Container(
                      padding: EdgeInsets.all(8),
                      decoration: BoxDecoration(color: Colors.blueAccent, shape: BoxShape.circle),
                      child: Icon(Icons.arrow_forward, color: Colors.white, size: 18),
                    ),
                    onPressed: _fetchWeather,
                  ),
                  SizedBox(width: 8),
                ],
              ),
            ),
          ),

          // 3. WEATHER CARD (Bottom Left)
          if (_weatherData != null)
            Positioned(
              bottom: 30, left: 20, right: 20,
              child: Container(
                padding: EdgeInsets.all(24),
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topLeft, 
                    end: Alignment.bottomRight,
                    colors: [Colors.blue[900]!.withOpacity(0.9), Colors.blue[800]!.withOpacity(0.8)]
                  ),
                  borderRadius: BorderRadius.circular(24),
                  border: Border.all(color: Colors.white24),
                  boxShadow: [BoxShadow(color: Colors.black26, blurRadius: 20)],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(_city, style: TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.bold)),
                            Text("Current Condition", style: TextStyle(color: Colors.white54, fontSize: 14)),
                          ],
                        ),
                        Icon(Icons.cloud, color: Colors.white, size: 40),
                      ],
                    ),
                    SizedBox(height: 20),
                    Row(
                      children: [
                        Text("${_weatherData!['temperature']}°", style: TextStyle(color: Colors.white, fontSize: 50, fontWeight: FontWeight.w300)),
                        SizedBox(width: 20),
                        Container(width: 1, height: 50, color: Colors.white12),
                        SizedBox(width: 20),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _buildMiniStat(Icons.air, "${_weatherData!['windspeed']} km/h", "Wind"),
                            SizedBox(height: 8),
                            _buildMiniStat(Icons.compare_arrows, "${_weatherData!['winddirection']}°", "Direction"),
                          ],
                        )
                      ],
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildMiniStat(IconData icon, String value, String label) {
    return Row(
      children: [
        Icon(icon, color: Colors.cyanAccent, size: 16),
        SizedBox(width: 8),
        Text(value, style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
        SizedBox(width: 4),
        Text(label, style: TextStyle(color: Colors.white54, fontSize: 12)),
      ],
    );
  }
}