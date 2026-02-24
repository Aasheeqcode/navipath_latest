import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ship, Building2, Anchor, Mail, Lock, User, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';

const RegisterPage = () => {
  const navigate = useNavigate();
  
  // State for form inputs
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    companyName: '',
    imoNumber: '',
    fleetSize: '1-10',
    accountType: 'carrier'
  });

  // State for UI feedback
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear error when user types
    if(error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Send Data to Backend
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      // 2. Check for Errors (e.g., User already exists)
      if (!response.ok) {
        throw new Error(data.msg || data.error || 'Registration failed');
      }

      // 3. Success! Save Token & Redirect
      console.log('✅ Registration Successful:', data);
      
      // Store the JWT token in browser storage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Redirect to the Dashboard immediately
      navigate('/app/map');

    } catch (err) {
      console.error('❌ Registration Error:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0f172a] relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-cyan-500/20 rounded-full blur-[100px]" />

      <div className="relative z-10 w-full max-w-4xl grid md:grid-cols-5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden m-4">
        
        {/* Left Side: Visuals */}
        <div className="hidden md:flex md:col-span-2 bg-gradient-to-br from-blue-900 to-slate-900 p-8 flex-col justify-between relative">
          <div>
            <div className="flex items-center gap-2 text-xl font-bold text-white mb-2">
              <Ship className="text-blue-400" /> NAVIPATH
            </div>
            <p className="text-blue-200 text-sm">Enterprise Maritime Logistics</p>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-white leading-tight">Join the Global Shipping Network.</h3>
            <p className="text-sm text-gray-400">Track vessels, optimize fuel, and manage supply chains in real-time.</p>
          </div>

          <div className="absolute bottom-0 right-0 opacity-10">
            <Anchor size={200} textAnchor="middle" />
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="md:col-span-3 p-8 md:p-10">
          <h2 className="text-3xl font-bold text-white mb-6">Create Account</h2>
          
          {/* Error Message Alert */}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-red-400 text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* User Info */}
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-wider text-blue-400 font-semibold">Manager Details</p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="relative">
                  <User className="absolute left-3 top-3 text-gray-400" size={18} />
                  <input type="text" name="fullName" required placeholder="Full Name" onChange={handleChange}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 pl-10 text-white focus:outline-none focus:border-blue-500 transition-colors" />
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                  <input type="email" name="email" required placeholder="Work Email" onChange={handleChange}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 pl-10 text-white focus:outline-none focus:border-blue-500 transition-colors" />
                </div>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                <input type="password" name="password" required placeholder="Password" onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 pl-10 text-white focus:outline-none focus:border-blue-500 transition-colors" />
              </div>
            </div>

            <div className="h-px bg-white/10 my-4" />

            {/* Company Info */}
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-wider text-blue-400 font-semibold">Company Profile</p>
              
              <div className="relative">
                <Building2 className="absolute left-3 top-3 text-gray-400" size={18} />
                <input type="text" name="companyName" required placeholder="Company Legal Name" onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 pl-10 text-white focus:outline-none focus:border-blue-500 transition-colors" />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                   <input type="text" name="imoNumber" placeholder="IMO Number" onChange={handleChange}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:border-blue-500 transition-colors placeholder:text-gray-500" />
                </div>
                <div>
                  <select name="fleetSize" onChange={handleChange}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 px-4 text-gray-300 focus:outline-none focus:border-blue-500 [&>option]:bg-slate-800">
                    <option value="1-10">Fleet Size: 1-10</option>
                    <option value="11-50">Fleet Size: 11-50</option>
                    <option value="50+">Fleet Size: 50+</option>
                  </select>
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-900/50"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} /> Registering...
                </>
              ) : (
                <>
                  Complete Registration <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          <p className="text-center text-gray-400 text-sm mt-6">
            Already have an account? <Link to="/login" className="text-blue-400 hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;