import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SendAnimationProps {
  startPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  onComplete: () => void;
  messageType: string;
}

const PARTICLE_COUNT = 50;
const ANIMATION_DURATION = 2; // seconds

const MESSAGE_COLORS = {
  star: '#ffffff',
  comet: '#fb923c',
  silent: '#9ca3af',
  capsule: '#93c5fd',
  hole: '#c084fc'
};

export const SendAnimation = ({ startPos, targetPos, onComplete, messageType }: SendAnimationProps) => {
  const particlesRef = useRef<THREE.Points>(null);
  const startTime = useRef(Date.now());

  // Generate particles in a sphere around start position
  const [positions, colors, sizes] = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const col = new Float32Array(PARTICLE_COUNT * 3);
    const sz = new Float32Array(PARTICLE_COUNT);
    const color = new THREE.Color(MESSAGE_COLORS[messageType as keyof typeof MESSAGE_COLORS] || '#ffffff');

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Random position in small sphere around start
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = Math.random() * 2;

      pos[i * 3] = startPos.x + radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = startPos.y + radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = startPos.z + radius * Math.cos(phi);

      // Color
      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;
      
      // Size
      sz[i] = Math.random() * 2 + 1;
    }

    return [pos, col, sz];
  }, [startPos, targetPos, messageType]);

  useFrame(() => {
    if (!particlesRef.current) return;

    const elapsed = (Date.now() - startTime.current) / 1000;
    const progress = Math.min(elapsed / ANIMATION_DURATION, 1);

    if (progress >= 1) {
      onComplete();
      return;
    }

    const positions = particlesRef.current.geometry.attributes.position as THREE.BufferAttribute;

    // Easing function for smooth acceleration
    const easeProgress = 1 - Math.pow(1 - progress, 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const currentPos = new THREE.Vector3(
        positions.array[i * 3],
        positions.array[i * 3 + 1],
        positions.array[i * 3 + 2]
      );

      // Move particle towards target
      const newPos = startPos.clone().lerp(targetPos, easeProgress);
      const offset = currentPos.clone().sub(startPos).multiplyScalar(1 - easeProgress * 0.8);
      
      positions.array[i * 3] = newPos.x + offset.x + Math.sin(elapsed * 10 + i) * 0.1;
      positions.array[i * 3 + 1] = newPos.y + offset.y + Math.cos(elapsed * 10 + i) * 0.1;
      positions.array[i * 3 + 2] = newPos.z + offset.z;
    }

    positions.needsUpdate = true;
  });

  const particleShader = {
    vertexShader: `
      attribute float size;
      varying vec3 vColor;
      
      void main() {
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        
        float fade = 1.0 - length(position) / 50.0;
        gl_PointSize = size * fade * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      
      void main() {
        float distanceToCenter = length(gl_PointCoord - vec2(0.5));
        if (distanceToCenter > 0.5) discard;
        
        float alpha = 1.0 - (distanceToCenter * 2.0);
        alpha = pow(alpha, 2.0);
        
        gl_FragColor = vec4(vColor, alpha);
      }
    `
  };

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
        <bufferAttribute
          attach="attributes-size"
          args={[sizes, 1]}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={particleShader.vertexShader}
        fragmentShader={particleShader.fragmentShader}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexColors={true}
      />
    </points>
  );
};
