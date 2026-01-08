import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const GalaxyCore = () => {
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (coreRef.current) {
      const pulse = 1 + Math.sin(state.clock.getElapsedTime() * 0.5) * 0.1;
      coreRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Bright core */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[8, 32, 32]} />
        <meshBasicMaterial 
          color="#FFE5B4" 
          transparent 
          opacity={0.8}
        />
      </mesh>
      
      {/* Multiple glow layers */}
      <mesh>
        <sphereGeometry args={[12, 32, 32]} />
        <meshBasicMaterial 
          color="#FFA500" 
          transparent 
          opacity={0.3}
          side={THREE.BackSide}
        />
      </mesh>
      
      <mesh>
        <sphereGeometry args={[16, 32, 32]} />
        <meshBasicMaterial 
          color="#FF6347" 
          transparent 
          opacity={0.15}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
};
