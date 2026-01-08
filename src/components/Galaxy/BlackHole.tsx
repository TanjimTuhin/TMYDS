import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface BlackHoleProps {
  position: THREE.Vector3;
  size?: number;
}

export const BlackHole = ({ position, size = 2 }: BlackHoleProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const diskRef = useRef<THREE.Mesh>(null);

  // Create black hole geometry
  const blackHoleMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.9
    });
  }, []);

  // Accretion disk material
  const diskMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: 0xFF6B35,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide
    });
  }, []);

  // Animate the accretion disk
  useFrame((state) => {
    if (diskRef.current) {
      const time = state.clock.getElapsedTime();
      diskRef.current.rotation.z = time * 0.5;
      
      // Pulsing effect
      const scale = 1 + Math.sin(time * 2) * 0.1;
      diskRef.current.scale.set(scale, scale, 1);
    }
  });

  return (
    <group position={[position.x, position.y, position.z]}>
      {/* Black hole core */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[size, 32, 32]} />
        <primitive object={blackHoleMaterial} />
      </mesh>
      
      {/* Accretion disk */}
      <mesh ref={diskRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[size * 2, size * 4, 32]} />
        <primitive object={diskMaterial} />
      </mesh>
      
      {/* Event horizon glow */}
      <mesh>
        <sphereGeometry args={[size * 1.2, 32, 32]} />
        <meshBasicMaterial 
          color={0x4B0082} 
          transparent 
          opacity={0.3} 
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
};
