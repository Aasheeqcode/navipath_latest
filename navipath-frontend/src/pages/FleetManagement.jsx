import React, { useState, useEffect } from 'react';
import ShipCard from '../components/ShipCard';
import { Search, Filter, Plus, X, Loader2, Ship } from 'lucide-react';

const FleetManagement = () => {
  const [fleetData, setFleetData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State for new ship
  const [newShip, setNewShip] = useState({
    name: '', imo: '', destination: '', eta: '', status: 'Docked'
  });

  // 1. Fetch User's Fleet on Load
  const fetchFleet = async () => {
  // 1. Get the token from storage (saved during Login)
  const token = localStorage.getItem('token'); 

  // If no token, force them to login (optional safety)
  if (!token) return;

  try {
    const response = await fetch('http://localhost:5000/api/fleet', {
      method: 'GET',
      headers: {
        // 👇 THIS HEADER IS REQUIRED
        // It tells the backend: "It's me, User 123"
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const data = await response.json();
      setFleetData(data);
    }
  } catch (error) {
    console.error("Error loading fleet:", error);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => { fetchFleet(); }, []);

  // 2. Handle Add Ship Submit
  const handleAddShip = async (e) => {
  e.preventDefault();
  const token = localStorage.getItem('token'); // <--- Grab Token

  const payload = { ...newShip, image: "..." };

  try {
    const response = await fetch('http://localhost:5000/api/fleet', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` // <--- Send Token
      },
      body: JSON.stringify(payload)
    });

      if (response.ok) {
        setShowAddForm(false);
        fetchFleet(); // Refresh the list
        setNewShip({ name: '', imo: '', destination: '', eta: '', status: 'Docked' }); // Reset form
      }
    } catch (error) {
      console.error("Error adding ship:", error);
    }
  };

  // Filter Logic
  const filteredFleet = fleetData.filter(ship => 
    ship.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ship.imo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen w-full bg-[#0f172a] pt-28 px-8 pb-10">
      
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Fleet Management</h1>
          <p className="text-gray-400 mt-1">
             Manage your company's active vessels.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-3 text-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="Search fleet..." 
              className="w-full bg-slate-800/50 border border-white/10 rounded-xl py-2.5 pl-10 text-white focus:outline-none focus:border-blue-500"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition-all"
          >
            {showAddForm ? <X size={20}/> : <Plus size={20} />}
            <span className="hidden sm:inline">{showAddForm ? 'Cancel' : 'Add Vessel'}</span>
          </button>
        </div>
      </div>

      {/* Add Ship Form (Collapsible) */}
      {showAddForm && (
        <div className="mb-8 bg-slate-800/50 border border-white/10 p-6 rounded-2xl animate-fade-in-down">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Ship size={20}/> Register New Vessel</h3>
          <form onSubmit={handleAddShip} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
             <input required placeholder="Ship Name" className="p-3 rounded-lg bg-slate-900 border border-white/10 text-white" 
                value={newShip.name} onChange={e => setNewShip({...newShip, name: e.target.value})} />
             <input required placeholder="IMO Number" className="p-3 rounded-lg bg-slate-900 border border-white/10 text-white" 
                value={newShip.imo} onChange={e => setNewShip({...newShip, imo: e.target.value})} />
             <input placeholder="Destination" className="p-3 rounded-lg bg-slate-900 border border-white/10 text-white" 
                value={newShip.destination} onChange={e => setNewShip({...newShip, destination: e.target.value})} />
             <select className="p-3 rounded-lg bg-slate-900 border border-white/10 text-white"
                value={newShip.status} onChange={e => setNewShip({...newShip, status: e.target.value})}>
                <option value="Docked">Docked</option>
                <option value="En Route">En Route</option>
                <option value="Maintenance">Maintenance</option>
             </select>
             <button type="submit" className="bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg transition-colors">
               Save Ship
             </button>
          </form>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center pt-20">
          <Loader2 className="animate-spin text-blue-500" size={48} />
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredFleet.length > 0 ? (
            filteredFleet.map((ship) => (
              <ShipCard key={ship._id} ship={ship} />
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-gray-500 bg-white/5 rounded-2xl border border-dashed border-white/10">
              <Ship size={48} className="mx-auto mb-4 opacity-50" />
              <p>No ships found in your fleet.</p>
              <button onClick={() => setShowAddForm(true)} className="text-blue-400 hover:underline mt-2">Add your first vessel</button>
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default FleetManagement;