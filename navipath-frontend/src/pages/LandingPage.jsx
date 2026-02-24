import React, { useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import gsap from 'gsap';
import { Link } from 'react-router-dom';
import HeroGlobe from '../components/HeroGlobe';
import { ArrowRight } from 'lucide-react';

const LandingPage = () => {
  // Refs for GSAP animation targets
  const headlineRef = useRef(null);
  const subtextRef = useRef(null);
  const ctaRef = useRef(null);
  const statsRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    // Animation Sequence
    tl.fromTo(headlineRef.current, 
      { y: 50, opacity: 0 }, 
      { y: 0, opacity: 1, duration: 1, delay: 0.2 }
    )
    .fromTo(subtextRef.current, 
      { y: 30, opacity: 0 }, 
      { y: 0, opacity: 1, duration: 0.8 }, 
      "-=0.6" // Start before previous ends
    )
    .fromTo(ctaRef.current, 
      { scale: 0.9, opacity: 0 }, 
      { scale: 1, opacity: 1, duration: 0.5 }, 
      "-=0.4"
    )
    .fromTo(statsRef.current.children, 
      { y: 20, opacity: 0 }, 
      { y: 0, opacity: 1, stagger: 0.2, duration: 0.6 },
      "-=0.2"
    );
  }, []);

  return (
    <div className="relative w-full h-screen bg-slate-900 overflow-hidden text-white">
      
      {/* 1. The 3D Background Layer */}
      <div className="absolute inset-0 z-0 opacity-80">
        <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
          {/* Controls: Disable zoom to keep UI clean, allow rotate */}
          <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
          <HeroGlobe />
        </Canvas>
      </div>

      {/* 2. The Content Layer (Glassmorphism Overlay) */}
      <div className="relative z-10 container mx-auto px-6 h-full flex flex-col justify-center">
        <div className="max-w-3xl">
          
          {/* Badge */}
          <div className="inline-block px-4 py-1 mb-6 rounded-full bg-blue-500/10 border border-blue-400/30 text-blue-300 text-sm font-semibold tracking-wide backdrop-blur-sm">
            NEXT-GEN MARITIME LOGISTICS
          </div>

          {/* Headline */}
          <h1 ref={headlineRef} className="text-6xl md:text-7xl font-bold leading-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-blue-400">
            Navigate the Ocean <br /> With Precision.
          </h1>

          {/* Subtext */}
          <p ref={subtextRef} className="text-xl text-gray-400 mb-10 max-w-xl leading-relaxed">
            Advanced route optimization, real-time weather tracking, and fleet management for the modern shipping industry. Powered by AI and Satellite telemetry.
          </p>

          {/* Buttons */}
          <div ref={ctaRef} className="flex flex-wrap gap-4">
            <Link to="/register" className="group flex items-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold transition-all shadow-lg shadow-blue-900/50 hover:shadow-blue-500/40">
              Start Free Trial
              <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
            
            <Link to="/login" className="px-8 py-4 border border-white/20 hover:bg-white/10 rounded-lg font-bold transition-all text-white backdrop-blur-md">
              Live Demo
            </Link>
          </div>

          {/* Stats Bar */}
          <div ref={statsRef} className="mt-20 flex gap-12 border-t border-white/10 pt-8">
            <div>
              <h3 className="text-3xl font-bold text-white">12k+</h3>
              <p className="text-gray-400 text-sm">Vessels Tracked</p>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-white">99.9%</h3>
              <p className="text-gray-400 text-sm">Uptime Reliability</p>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-white">50+</h3>
              <p className="text-gray-400 text-sm">Global Ports</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LandingPage;