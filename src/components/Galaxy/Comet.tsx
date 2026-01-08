import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CometProps {
  startPosition: THREE.Vector3;
  endPosition: THREE.Vector3;
  speed?: number;
}

export const Comet = ({ startPosition, endPosition, speed = 0.5 }: CometProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);

  // Comet materials
  const cometMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: 0x87CEEB,
      transparent: true,
      opacity: 0.9
    });
  }, []);

  const tailMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: 0xADD8E6,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide
    });
  }, []);

  // Animate comet movement
  useFrame((state) => {
    if (groupRef.current) {
      const time = state.clock.getElapsedTime() * speed;
      const progress = (Math.sin(time) + 1) / 2; // Oscillate between 0 and 1
      
      // Interpolate position
      const currentPos = new THREE.Vector3().lerpVectors(startPosition, endPosition, progress);
      groupRef.current.position.copy(currentPos);
      
      // Rotate comet to face direction of movement
      const direction = endPosition.clone().sub(startPosition).normalize();
      groupRef.current.lookAt(currentPos.clone().add(direction));
      
      // Tail always points away from movement direction
      if (tailRef.current) {
        tailRef.current.rotation.z = Math.atan2(direction.y, direction.x) + Math.PI;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* Comet head */}
      <mesh>
        <sphereGeometry args={[0.3, 16, 16]} />
        <primitive object={cometMaterial} />
      </mesh>
      
      {/* Comet tail */}
      <mesh ref={tailRef} position={[-1, 0, 0]}>
        <coneGeometry args={[0.8, 3, 8]} />
        <primitive object={tailMaterial} />
      </mesh>
      
      {/* Glow effect */}
      <mesh>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshBasicMaterial 
          color={0x87CEEB} 
          transparent 
          opacity={0.3} 
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
};
