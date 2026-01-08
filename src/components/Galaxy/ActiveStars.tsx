import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { type StarWithEmotions } from '../../lib/constellations';

interface ActiveStarsProps {
    stars: StarWithEmotions[];
}

const STAR_VERTEX_SHADER = `
  attribute float size;
  attribute float size;
  // attribute vec3 color; // Handled by Three.js
  varying vec3 vColor;
  uniform float uTime;
  
  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    
    // Pulse effect
    float pulse = 1.0 + 0.3 * sin(uTime * 2.0);
    
    gl_PointSize = size * pulse * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_FRAGMENT_SHADER = `
  varying vec3 vColor;
  
  void main() {
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;
    
    // Hot core, soft halo
    float core = smoothstep(0.5, 0.1, r);
    float glow = exp(-3.0 * r);
    
    gl_FragColor = vec4(vColor, core * 1.0 + glow * 0.8);
  }
`;

export const ActiveStars = ({ stars }: ActiveStarsProps) => {
    const pointsRef = useRef<THREE.Points>(null);

    const uniforms = useMemo(() => ({
        uTime: { value: 0 }
    }), []);

    const { positions, colors, sizes } = useMemo(() => {
        if (stars.length === 0) {
            return {
                positions: new Float32Array(0),
                colors: new Float32Array(0),
                sizes: new Float32Array(0)
            };
        }

        const pos = new Float32Array(stars.length * 3);
        const col = new Float32Array(stars.length * 3);
        const sz = new Float32Array(stars.length);
        const color = new THREE.Color();

        stars.forEach((star, i) => {
            // Position
            pos[i * 3] = star.position.x;
            pos[i * 3 + 1] = star.position.y;
            pos[i * 3 + 2] = star.position.z;

            // Color based on primary emotion (simplified mapping)
            // defaulting to gold/white if unknown
            color.setHSL(0.1, 0.8, 0.9); // Default gold

            const emotions = star.emotions;
            if (emotions.includes('love')) color.setHSL(0.95, 0.9, 0.6); // Red/Pink
            else if (emotions.includes('sadness')) color.setHSL(0.6, 0.9, 0.7); // Blue
            else if (emotions.includes('joy')) color.setHSL(0.15, 0.9, 0.7); // Yellow
            else if (emotions.includes('hope')) color.setHSL(0.35, 0.9, 0.7); // Green

            col[i * 3] = color.r;
            col[i * 3 + 1] = color.g;
            col[i * 3 + 2] = color.b;

            // Size - these are important stars, so make them slightly larger
            sz[i] = 4.0 + Math.random() * 2.0;
        });

        return { positions: pos, colors: col, sizes: sz };
    }, [stars]);

    useFrame((state) => {
        if (pointsRef.current) {
            uniforms.uTime.value = state.clock.getElapsedTime();
        }
    });

    if (stars.length === 0) return null;

    return (
        <points ref={pointsRef}>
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
                vertexShader={STAR_VERTEX_SHADER}
                fragmentShader={STAR_FRAGMENT_SHADER}
                uniforms={uniforms}
                transparent={true}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                vertexColors={true}
            />
        </points>
    );
};
