import { useMemo } from 'react';
import * as THREE from 'three';

interface StarClusterProps {
  position: THREE.Vector3;
  starCount?: number;
  radius?: number;
}

export const StarCluster = ({ 
  position, 
  starCount = 50, 
  radius = 5 
}: StarClusterProps) => {
  const [positions, colors, sizes] = useMemo(() => {
    const pos = new Float32Array(starCount * 3);
    const col = new Float32Array(starCount * 3);
    const sz = new Float32Array(starCount);
    const color = new THREE.Color();

    for (let i = 0; i < starCount; i++) {
      // Tight clustering
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.random() * radius;

      pos[i * 3] = position.x + r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = position.y + r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = position.z + r * Math.cos(phi);

      // Clusters are often young, blue stars
      color.setHSL(0.6, 0.8, 0.9);
      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;

      sz[i] = 1 + Math.random() * 2;
    }
    return [pos, col, sz];
  }, [position, starCount, radius]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        size={2}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
