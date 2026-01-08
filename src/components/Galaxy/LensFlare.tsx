import { useMemo } from 'react';
import * as THREE from 'three';

export const LensFlare = ({ position }: { position: THREE.Vector3 }) => {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(5, 5);
    return geo;
  }, []);

  return (
    <mesh position={[position.x, position.y, position.z]}>
      <primitive object={geometry} />
      <meshBasicMaterial
        color="#ffffff"
        transparent
        opacity={0.3}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
};
