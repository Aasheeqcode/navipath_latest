import React from 'react';
import LandingPage from './pages/LandingPage';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import GlassNavbar from './components/GlassNavbar';
import RegisterPage from './pages/RegisterPage'; // Import
import LoginPage from './pages/LoginPage';       // Import
// Placeholder Components (We will build these out individually next)
import RoutePlanner from './pages/RoutePlanner';
import FleetManagement from './pages/FleetManagement';
import WeatherView from './pages/WeatherView';
import MaritimeDigitalTwin from './pages/MaritimeDigitalTwin';

function App() {
  return (
    <Router>
      {/* Navbar is outside Routes so it stays visible on app pages. 
          Ideally, you might want to hide it on Login/Register pages later. */}
      <GlassNavbar />
      
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<LandingPage />} />
        {/* Protected App Routes */}
       <Route path="/app/planner" element={<RoutePlanner />} />
<Route path="/app/map" element={<RoutePlanner />} />
        <Route path="/app/fleet" element={<FleetManagement />} />
        <Route path="/app/weather" element={<WeatherView />} />
       <Route path="/app/digital-twin" element={< MaritimeDigitalTwin/>} />
      </Routes>
    </Router>
  );
}

export default App;