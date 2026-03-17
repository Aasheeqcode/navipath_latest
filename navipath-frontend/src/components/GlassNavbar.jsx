import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ship, Map, CloudSun, Box, LogOut, Menu, X,Waves } from 'lucide-react';

const GlassNavbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    // We will add logic here later to clear tokens
    console.log("Logging out...");
    navigate('/login');
  };

  const navLinks = [
    { name: 'Route Planner', path: '/app/planner', icon: Map },
    { name: 'Fleet Management', path: '/app/fleet', icon: Ship },
    { name: 'Weather', path: '/app/weather', icon: CloudSun },
   { name: 'Digital Twin', path: '/app/digital-twin', icon: Ship },
  ];

  return (
    <nav className="fixed top-0 left-0 w-full z-50 transition-all duration-300">
      {/* Glassmorphism Container */}
      <div className="mx-4 my-4 rounded-xl border border-white/10 bg-white/10 backdrop-blur-md shadow-lg">
        <div className="flex items-center justify-between px-6 py-4">
          
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-2 text-2xl font-bold tracking-wider text-white">
            <Ship className="text-blue-400" size={32} />
            <span>NAVI<span className="text-blue-400">PATH</span></span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path} 
                className="flex items-center gap-2 text-gray-300 hover:text-blue-400 transition-colors text-sm font-medium"
              >
                <link.icon size={18} />
                {link.name}
              </Link>
            ))}
          </div>

          {/* Logout & Mobile Toggle */}
          <div className="flex items-center gap-4">
            <button 
              onClick={handleLogout}
              className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-red-500/20 hover:bg-red-500/40 border border-red-500/50 rounded-lg transition-all"
            >
              <LogOut size={16} />
              Logout
            </button>

            {/* Mobile Menu Button */}
            <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-white">
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isOpen && (
          <div className="md:hidden border-t border-white/10 p-4 flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 text-gray-300 hover:text-blue-400"
              >
                <link.icon size={20} />
                {link.name}
              </Link>
            ))}
            <button 
              onClick={handleLogout}
              className="flex items-center gap-3 text-red-400 hover:text-red-300 mt-2"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default GlassNavbar;