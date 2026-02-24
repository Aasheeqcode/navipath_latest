import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import '../services/api_service.dart';
import '../utils/port_mapping.dart';

class RoutePlannerScreen extends StatefulWidget {
  @override
  _RoutePlannerScreenState createState() => _RoutePlannerScreenState();
}

class _RoutePlannerScreenState extends State<RoutePlannerScreen> {
  List<String> _allPorts = [];
  String? _selectedSourceCountry;
  String? _selectedSourcePort;
  String? _selectedDestCountry;
  String? _selectedDestPort;
  
  Map<String, dynamic>? _routeData;
  final MapController _mapController = MapController();
  bool _isPanelExpanded = true; // Collapsible panel

  @override
  void initState() {
    super.initState();
    _loadPorts();
  }

  void _loadPorts() async {
    try {
      final ports = await ApiService.getPorts();
      setState(() => _allPorts = ports);
    } catch (e) {
      print(e);
    }
  }

  List<String> get _countries => _allPorts.map((id) => PortUtils.getCountry(id)).toSet().toList()..sort();
  List<String> _getPortsByCountry(String? country) => country == null ? [] : _allPorts.where((id) => PortUtils.getCountry(id) == country).toList();

  void _calculateRoute() async {
    if (_selectedSourcePort == null || _selectedDestPort == null) return;
    try {
      final data = await ApiService.calculateRoute(_selectedSourcePort!, _selectedDestPort!);
      setState(() { 
        _routeData = data; 
        _isPanelExpanded = false; // Auto collapse panel to show map
      });
      
      if (data['path'] != null && (data['path'] as List).isNotEmpty) {
        var start = (data['path'] as List)[0];
        _mapController.move(LatLng(start[0], start[1]), 4);
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text("Route not found")));
    }
  }

  @override
  Widget build(BuildContext context) {
    List<LatLng> polylinePoints = [];
    if (_routeData != null) {
      polylinePoints = (_routeData!['path'] as List).map((c) => LatLng(c[0], c[1])).toList();
    }

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: AppBar(
        title: Text("Route Calculator", style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.transparent,
        elevation: 0,
        centerTitle: true,
        leading: IconButton(icon: Icon(Icons.menu, color: Colors.white), onPressed: (){}),
      ),
      body: Stack(
        children: [
          // 1. FULL SCREEN MAP
          FlutterMap(
            mapController: _mapController,
            options: MapOptions(initialCenter: LatLng(20.0, 80.0), initialZoom: 3.0),
            children: [
              TileLayer(
                // Dark Matter Map Style
                urlTemplate: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
                subdomains: ['a', 'b', 'c'],
              ),
              PolylineLayer(
                polylines: [
                  Polyline(
                    points: polylinePoints, 
                    strokeWidth: 5.0, 
                    color: Colors.cyanAccent, // Neon Route
                    isDotted: true,
                  ),
                ],
              ),
              MarkerLayer(
                markers: [
                  if(polylinePoints.isNotEmpty) 
                    Marker(
                      point: polylinePoints.first, 
                      child: Icon(Icons.my_location, color: Colors.greenAccent, size: 30)
                    ),
                  if(polylinePoints.isNotEmpty) 
                    Marker(
                      point: polylinePoints.last, 
                      child: Icon(Icons.location_on, color: Colors.redAccent, size: 30)
                    ),
                ],
              )
            ],
          ),

          // 2. FLOATING CONTROL PANEL (Top)
          Positioned(
            top: 100, left: 16, right: 16,
            child: AnimatedContainer(
              duration: Duration(milliseconds: 300),
              padding: EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: Color(0xFF0F172A).withOpacity(0.85), // Glass Effect
                borderRadius: BorderRadius.circular(24),
                border: Border.all(color: Colors.white12),
                boxShadow: [BoxShadow(color: Colors.black45, blurRadius: 20)],
              ),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text("Plan Voyage", style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 18)),
                      IconButton(
                        icon: Icon(_isPanelExpanded ? Icons.expand_less : Icons.expand_more, color: Colors.white70),
                        onPressed: () => setState(() => _isPanelExpanded = !_isPanelExpanded),
                      )
                    ],
                  ),
                  if (_isPanelExpanded) ...[
                    SizedBox(height: 16),
                    _buildGlassDropdown("Origin Country", _countries, _selectedSourceCountry, (v) => setState(() { _selectedSourceCountry = v; _selectedSourcePort = null; })),
                    SizedBox(height: 10),
                    _buildGlassDropdown("Origin Port", _getPortsByCountry(_selectedSourceCountry), _selectedSourcePort, (v) => setState(() => _selectedSourcePort = v)),
                    SizedBox(height: 16),
                    Icon(Icons.arrow_downward, color: Colors.cyanAccent, size: 20),
                    SizedBox(height: 16),
                    _buildGlassDropdown("Dest Country", _countries, _selectedDestCountry, (v) => setState(() { _selectedDestCountry = v; _selectedDestPort = null; })),
                    SizedBox(height: 10),
                    _buildGlassDropdown("Dest Port", _getPortsByCountry(_selectedDestCountry), _selectedDestPort, (v) => setState(() => _selectedDestPort = v)),
                    SizedBox(height: 20),
                    SizedBox(
                      width: double.infinity,
                      height: 50,
                      child: ElevatedButton(
                        onPressed: _calculateRoute,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.cyanAccent,
                          foregroundColor: Colors.black,
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                        ),
                        child: Text("CALCULATE ROUTE", style: TextStyle(fontWeight: FontWeight.bold)),
                      ),
                    ),
                  ]
                ],
              ),
            ),
          ),

          // 3. STATS DASHBOARD (Bottom)
          if (_routeData != null)
            Positioned(
              bottom: 30, left: 16, right: 16,
              child: Container(
                padding: EdgeInsets.symmetric(vertical: 16, horizontal: 24),
                decoration: BoxDecoration(
                  gradient: LinearGradient(colors: [Colors.blue[900]!, Colors.blue[800]!]),
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [BoxShadow(color: Colors.blueAccent.withOpacity(0.4), blurRadius: 15)],
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceAround,
                  children: [
                    _buildStatItem(Icons.map, "Distance", "${_routeData!['distance']}"),
                    Container(width: 1, height: 40, color: Colors.white24),
                    _buildStatItem(Icons.timer, "ETA", "${_routeData!['days']}"),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildGlassDropdown(String hint, List<String> items, String? value, Function(String?) onChanged) {
    return Container(
      padding: EdgeInsets.symmetric(horizontal: 16),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.05),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.white24),
      ),
      child: DropdownButtonHideUnderline(
        child: DropdownButton<String>(
          value: value,
          hint: Text(hint, style: TextStyle(color: Colors.white38)),
          dropdownColor: Color(0xFF1E293B),
          icon: Icon(Icons.arrow_drop_down, color: Colors.cyanAccent),
          style: TextStyle(color: Colors.white),
          isExpanded: true,
          items: items.map((e) => DropdownMenuItem(value: e, child: Text(e))).toList(),
          onChanged: onChanged,
        ),
      ),
    );
  }

  Widget _buildStatItem(IconData icon, String label, String value) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Row(
          children: [
            Icon(icon, color: Colors.cyanAccent, size: 16),
            SizedBox(width: 6),
            Text(label, style: TextStyle(color: Colors.white70, fontSize: 12)),
          ],
        ),
        SizedBox(height: 4),
        Text(value, style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 18)),
      ],
    );
  }
}