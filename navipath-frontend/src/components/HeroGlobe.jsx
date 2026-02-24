import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';

export default function HeroGlobe() {
  const meshRef = useRef();

  // Rotate the globe every frame
  useFrame((state, delta) => {
    meshRef.current.rotation.y += delta * 0.15; // Speed of rotation
  });

  return (
    <group rotation={[0, 0, Math.PI / 6]}>
      {/* Background Stars */}
      <Stars radius={300} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      {/* The Core Globe (Blue Ocean) */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[2.5, 64, 64]} />
        <meshStandardMaterial 
          color="#1e3a8a" // Tailwind blue-900
          emissive="#0c4a6e"
          emissiveIntensity={0.5}
          roughness={0.7}
          metalness={0.8}
          wireframe={true} // Gives it that "Tech/Blueprint" look
        />
      </mesh>

      {/* Inner Glow Sphere */}
      <mesh scale={[0.98, 0.98, 0.98]}>
         <sphereGeometry args={[2.5, 64, 64]} />
         <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Ambient Light for the scene */}
      <ambientLight intensity={1.5} />
      <pointLight position={[10, 10, 10]} intensity={2} color="#60a5fa" />
    </group>
  );
}