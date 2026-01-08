import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Much smaller solar system for hidden discovery
const PLANETS = [
  { name: 'sun', distance: 0, size: 1.5, color: '#FFD700', glow: true },
  { name: 'mercury', distance: 3, size: 0.2, color: '#B0B0B0', orbitSpeed: 4.15 },
  { name: 'venus', distance: 4.5, size: 0.4, color: '#FFC649', orbitSpeed: 1.62 },
  { name: 'earth', distance: 6, size: 0.4, color: '#4169E1', orbitSpeed: 1.0 },
  { name: 'mars', distance: 7.5, size: 0.3, color: '#CD5C5C', orbitSpeed: 0.53 },
  { name: 'jupiter', distance: 12, size: 1.0, color: '#DAA520', orbitSpeed: 0.084 },
  { name: 'saturn', distance: 15, size: 0.9, color: '#F4E4C1', orbitSpeed: 0.034, hasRings: true },
  { name: 'uranus', distance: 18, size: 0.6, color: '#4FD0E0', orbitSpeed: 0.012 },
  { name: 'neptune', distance: 20, size: 0.5, color: '#4169E1', orbitSpeed: 0.006 }
];

interface SolarSystemProps {
  position: THREE.Vector3;
  onPlanetClick?: (planetName: string) => void;
  visible?: boolean; // Only visible when zoomed in close
}

export const SolarSystem = ({ position, onPlanetClick, visible = false }: SolarSystemProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const planetRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Create planet meshes
  const planets = useMemo(() => {
    return PLANETS.map((planet) => {
      const geometry = new THREE.SphereGeometry(planet.size, 16, 16);
      const material = new THREE.MeshBasicMaterial({
        color: planet.color,
        transparent: true,
        opacity: visible ? (planet.glow ? 0.9 : 0.8) : 0.1 // Almost invisible when far
      });

      return {
        mesh: new THREE.Mesh(geometry, material),
        ...planet
      };
    });
  }, [visible]);

  // Animate planets orbiting
  useFrame((state) => {
    if (groupRef.current && visible) {
      const time = state.clock.getElapsedTime();

      planets.forEach((planet, index) => {
        if (planet.orbitSpeed && planetRefs.current[index]) {
          const angle = time * planet.orbitSpeed * 0.1;
          const x = Math.cos(angle) * planet.distance;
          const z = Math.sin(angle) * planet.distance;

          planetRefs.current[index]!.position.set(x, 0, z);
        }
      });
    }
  });

  if (!visible) return null; // Don't render when not zoomed in

  return (
    <group ref={groupRef} position={[position.x, position.y, position.z]}>
      {/* Sun with glow effect */}
      <mesh ref={(el) => (planetRefs.current[0] = el)}>
        <sphereGeometry args={[PLANETS[0].size, 16, 16]} />
        <meshBasicMaterial color={PLANETS[0].color} transparent opacity={0.9} />
      </mesh>

      {/* Orbit paths */}
      {PLANETS.slice(1).map((planet) => (
        <mesh key={`orbit-${planet.name}`} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[planet.distance - 0.1, planet.distance + 0.1, 32]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.05} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Planets */}
      {planets.slice(1).map((planet, index) => (
        <mesh
          key={planet.name}
          ref={(el) => (planetRefs.current[index + 1] = el)}
          onClick={() => onPlanetClick?.(planet.name)}
        >
          <sphereGeometry args={[planet.size, 16, 16]} />
          <meshBasicMaterial color={planet.color} transparent opacity={0.8} />

          {/* Saturn's rings */}
          {planet.hasRings && (
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[planet.size * 1.5, planet.size * 2, 16]} />
              <meshBasicMaterial color="#D2B48C" transparent opacity={0.4} side={THREE.DoubleSide} />
            </mesh>
          )}
        </mesh>
      ))}
    </group>
  );
};
