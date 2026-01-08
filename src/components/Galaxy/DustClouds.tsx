import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Reduced from 1000 to 150 for a cleaner look
const DUST_COUNT = 9;

export const DustClouds = () => {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions] = useMemo(() => {
    const pos = new Float32Array(DUST_COUNT * 3);

    for (let i = 0; i < DUST_COUNT; i++) {
      // Spread throughout galaxy
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 50 + Math.random() * 100;

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return [pos];
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      // Very slow drift
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.005;
    }
  });

  const shader = useMemo(() => ({
    vertexShader: `
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        
        // INCREASED SIZE: Changed 40.0 to 150.0
        // This makes them look like actual clouds/puffs rather than dots
        gl_PointSize = 150.0 * (300.0 / -mvPosition.z); 
        
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      void main() {
        vec2 center = gl_PointCoord - vec2(0.5);
        float dist = length(center);
        if (dist > 0.5) discard;
        
        float alpha = 1.0 - (dist * 2.0);
        alpha = pow(alpha, 2.0);
        
        // Lowered opacity slightly (0.15 -> 0.12) since they are larger now
        // so they don't block the view too much
        gl_FragColor = vec4(0.6, 0.6, 0.6, alpha * 0.12);
      }
    `
  }), []);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      {/* Replaced pointsMaterial with shaderMaterial for soft circles */}
      <shaderMaterial
        vertexShader={shader.vertexShader}
        fragmentShader={shader.fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
