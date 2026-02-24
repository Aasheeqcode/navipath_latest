import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

// ⚠️ CHANGE THIS IP to your computer's IP (same as in Register Screen)
const String BASE_URL = "http://10.214.241.159:5000/api";
//10.214.241.159
//10.231.148.159

class ApiService {
  // --- AUTHENTICATION ---

  static Future<void> login(String email, String password) async {
    print("Attempting login to: $BASE_URL/auth/login");

    final response = await http.post(
      Uri.parse('$BASE_URL/auth/login'),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({"email": email, "password": password}),
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      String token = data['token']; // Ensure your backend sends 'token'

      // Save Token Locally
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('x-auth-token', token);
      print("Login Success! Token saved.");
    } else {
      print("Login Failed: ${response.body}");
      throw Exception("Login Failed: ${response.body}");
    }
  }

  // --- FLEET MANAGEMENT ---

  static Future<List<dynamic>> getFleet() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('x-auth-token') ?? "";

    print("Fetching fleet from: $BASE_URL/ships");

    final response = await http.get(
      Uri.parse(
        '$BASE_URL/ships',
      ), // Check if your backend route is '/ships' or '/fleet'
      headers: {
        "Content-Type": "application/json",
        "x-auth-token": token, // Sending the token
      },
    );

    if (response.statusCode == 200) {
      print("Fleet fetched successfully.");
      return jsonDecode(response.body);
    } else {
      print("Get Fleet Error: ${response.body}");
      throw Exception("Failed to load fleet");
    }
  }

  static Future<void> addShip(Map<String, dynamic> shipData) async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('x-auth-token') ?? "";

    print("Adding ship to: $BASE_URL/ships");
    print("Data sending: $shipData");

    final response = await http.post(
      Uri.parse('$BASE_URL/ships'),
      headers: {"Content-Type": "application/json", "x-auth-token": token},
      body: jsonEncode(shipData),
    );

    if (response.statusCode == 200 || response.statusCode == 201) {
      print("Ship added successfully!");
    } else {
      print("Add Ship Error: ${response.body}");
      throw Exception("Failed to add ship: ${response.body}");
    }
  }

  static Future<List<String>> getPorts() async {
    final response = await http.get(Uri.parse('$BASE_URL/routes/ports'));
    if (response.statusCode == 200) {
      return List<String>.from(jsonDecode(response.body));
    }
    throw Exception('Failed to load ports');
  }

  static Future<Map<String, dynamic>> calculateRoute(
    String source,
    String dest,
  ) async {
    final response = await http.post(
      Uri.parse('$BASE_URL/routes/calculate'),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({"source": source, "destination": dest}),
    );

    if (response.statusCode == 200) return jsonDecode(response.body);
    throw Exception('Route not found');
  }
}
