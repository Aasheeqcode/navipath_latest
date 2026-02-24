import 'package:flutter/material.dart';
import '../services/api_service.dart';

class FleetScreen extends StatefulWidget {
  @override
  _FleetScreenState createState() => _FleetScreenState();
}

class _FleetScreenState extends State<FleetScreen> {
  List<dynamic> _ships = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchFleet();
  }

  void _fetchFleet() async {
    try {
      final ships = await ApiService.getFleet();
      if (mounted) setState(() { _ships = ships; _isLoading = false; });
    } catch (e) {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _showAddShipDialog() {
    final nameCtrl = TextEditingController();
    final imoCtrl = TextEditingController();
    final typeCtrl = TextEditingController();

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Color(0xFF1E293B),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text("Add New Vessel", style: TextStyle(color: Colors.white)),
        content: Column(mainAxisSize: MainAxisSize.min, children: [
            _buildDialogInput(nameCtrl, "Ship Name"), SizedBox(height: 10),
            _buildDialogInput(imoCtrl, "IMO Number"), SizedBox(height: 10),
            _buildDialogInput(typeCtrl, "Type"),
        ]),
        actions: [
          TextButton(child: Text("Cancel"), onPressed: () => Navigator.pop(context)),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: Colors.blueAccent),
            child: Text("Add Ship", style: TextStyle(color: Colors.white)),
            onPressed: () async {
                try {
                  await ApiService.addShip({"name": nameCtrl.text, "imo": imoCtrl.text, "type": typeCtrl.text, "status": "Docked", "image": ""});
                  Navigator.pop(context); 
                  _fetchFleet();
                } catch(e) {
                  // handle error
                }
            },
          )
        ],
      ),
    );
  }
  
  Widget _buildDialogInput(TextEditingController ctrl, String hint) {
    return TextField(
      controller: ctrl, style: TextStyle(color: Colors.white),
      decoration: InputDecoration(
        hintText: hint, hintStyle: TextStyle(color: Colors.grey),
        filled: true, fillColor: Colors.white10,
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Color(0xFF0F172A),
      // Custom FAB with Gradient
      floatingActionButton: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(colors: [Colors.blueAccent, Colors.lightBlueAccent]),
          shape: BoxShape.circle,
          boxShadow: [BoxShadow(color: Colors.blue.withOpacity(0.4), blurRadius: 10, offset: Offset(0, 4))],
        ),
        child: FloatingActionButton(
          onPressed: _showAddShipDialog,
          backgroundColor: Colors.transparent,
          elevation: 0,
          child: Icon(Icons.add, color: Colors.white),
        ),
      ),
      body: _isLoading 
        ? Center(child: CircularProgressIndicator(color: Colors.blueAccent)) 
        : _ships.isEmpty
            ? Center(child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.directions_boat_outlined, size: 64, color: Colors.white10),
                  SizedBox(height: 16),
                  Text("No ships in fleet", style: TextStyle(color: Colors.white54))
                ],
              ))
            : ListView.builder(
                padding: EdgeInsets.fromLTRB(16, 24, 16, 80),
                itemCount: _ships.length,
                itemBuilder: (context, index) {
                  final ship = _ships[index];
                  bool isDocked = (ship['status'] ?? 'Docked') == 'Docked';

                  return Container(
                    margin: EdgeInsets.only(bottom: 16),
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.05),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: Colors.white.withOpacity(0.08)),
                    ),
                    child: Padding(
                      padding: EdgeInsets.all(16),
                      child: Row(
                        children: [
                          // Ship Icon Container
                          Container(
                            height: 60, width: 60,
                            decoration: BoxDecoration(
                              // FIX: Changed emeraldAccent to greenAccent
                              color: isDocked ? Colors.greenAccent.withOpacity(0.1) : Colors.blueAccent.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(16),
                            ),
                            child: Icon(
                              Icons.directions_boat, 
                              // FIX: Changed emeraldAccent to greenAccent
                              color: isDocked ? Colors.greenAccent : Colors.blueAccent, 
                              size: 30
                            ),
                          ),
                          SizedBox(width: 16),
                          
                          // Details
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(ship['name'] ?? 'Vessel Name', 
                                  style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)
                                ),
                                SizedBox(height: 4),
                                Row(
                                  children: [
                                    Icon(Icons.local_shipping_outlined, size: 14, color: Colors.grey),
                                    SizedBox(width: 4),
                                    Text(ship['type'] ?? 'Cargo', style: TextStyle(color: Colors.grey, fontSize: 13)),
                                  ],
                                ),
                              ],
                            ),
                          ),

                          // Status Badge
                          Container(
                            padding: EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                            decoration: BoxDecoration(
                              color: isDocked ? Colors.green.withOpacity(0.2) : Colors.blue.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(20),
                              border: Border.all(
                                color: isDocked ? Colors.green.withOpacity(0.3) : Colors.blue.withOpacity(0.3)
                              )
                            ),
                            child: Text(
                              ship['status'] ?? 'Docked',
                              style: TextStyle(
                                color: isDocked ? Colors.greenAccent : Colors.blueAccent,
                                fontSize: 12, fontWeight: FontWeight.bold
                              ),
                            ),
                          )
                        ],
                      ),
                    ),
                  );
                },
              ),
    );
  }
}