import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ship, Mail, Lock, ArrowRight, AlertCircle, Loader2, Anchor } from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();
  
  // State for inputs
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  // UI States
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if(error) setError(''); // Clear error when typing
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Send Login Request to Backend
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      // 2. Handle Errors (e.g., Wrong password)
      if (!response.ok) {
        throw new Error(data.msg || 'Login failed');
      }

      // 3. Success! Save Token & User Info
      console.log('✅ Login Successful:', data);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // 4. Redirect to Dashboard
      navigate('/app/map');

    } catch (err) {
      console.error('❌ Login Error:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0f172a] relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-purple-500/20 rounded-full blur-[100px]" />

      <div className="relative z-10 w-full max-w-4xl grid md:grid-cols-5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden m-4">
        
        {/* Left Side: Form */}
        <div className="md:col-span-3 p-8 md:p-10 flex flex-col justify-center">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
            <p className="text-gray-400">Log in to manage your fleet and routes.</p>
          </div>
          
          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400 text-sm animate-fade-in-down">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-400 ml-1">WORK EMAIL</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-3 text-gray-500 group-focus-within:text-blue-400 transition-colors" size={18} />
                <input 
                  type="email" 
                  name="email" 
                  required 
                  placeholder="name@company.com" 
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 text-white focus:outline-none focus:border-blue-500 focus:bg-white/10 transition-all" 
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center ml-1">
                <label className="text-xs font-semibold text-gray-400">PASSWORD</label>
              </div>
              <div className="relative group">
                <Lock className="absolute left-3 top-3 text-gray-500 group-focus-within:text-blue-400 transition-colors" size={18} />
                <input 
                  type="password" 
                  name="password" 
                  required 
                  placeholder="••••••••" 
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 text-white focus:outline-none focus:border-blue-500 focus:bg-white/10 transition-all" 
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full mt-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 disabled:opacity-70 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-900/30"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} /> Authenticating...
                </>
              ) : (
                <>
                  Sign In <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          <p className="text-center text-gray-400 text-sm mt-8">
            Don't have an account? <Link to="/register" className="text-blue-400 hover:text-blue-300 font-medium hover:underline">Register Fleet</Link>
          </p>
        </div>

        {/* Right Side: Visuals */}
        <div className="hidden md:flex md:col-span-2 bg-gradient-to-br from-slate-800 to-slate-900 p-8 flex-col justify-between relative border-l border-white/5">
          <div className="z-10">
            <div className="flex items-center gap-2 text-xl font-bold text-white mb-2">
              <Ship className="text-blue-400" /> NAVIPATH
            </div>
          </div>
          
          <div className="z-10 space-y-4">
            <h3 className="text-2xl font-bold text-white leading-tight">Control your logistics from one dashboard.</h3>
            <div className="flex gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                <span className="w-2 h-2 rounded-full bg-blue-500/50"></span>
                <span className="w-2 h-2 rounded-full bg-blue-500/20"></span>
            </div>
          </div>

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5">
            <Anchor size={240} />
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;