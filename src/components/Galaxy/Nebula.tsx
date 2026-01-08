import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const NEBULA_COUNT = 20;
const RADIUS = 150;

const NEBULA_VERTEX_SHADER = `
  attribute float size;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vOpacity;
  uniform float uTime;
  
  void main() {
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    
    float movement = sin(uTime * 0.2 + position.x * 0.1) * 2.0;
    mvPosition.x += movement;
    
    vOpacity = 0.3 + 0.2 * sin(uTime * 0.1 + position.y * 0.05);
    
    gl_PointSize = size * (500.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const NEBULA_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vOpacity;
  
  void main() {
    // Distance from center of point
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center) * 2.0; // Scale to 0-1 range
    
    // Discard pixels outside circle (removes squares!)
    if (dist > 1.0) discard;
    
    // Soft radial falloff
    float falloff = 1.0 - dist;
    falloff = pow(falloff, 3.0); // Cubic for smoother edges
    
    // Additional gaussian-like blur
    float gaussian = exp(-dist * dist * 4.0);
    
    // Combine falloffs
    float strength = mix(falloff, gaussian, 0.5);
    
    gl_FragColor = vec4(vColor, strength * vOpacity * 0.4);
  }
`;

export const Nebula = () => {
    const meshRef = useRef<THREE.Points>(null);

    const [positions, colors, sizes] = useMemo(() => {
        const pos = new Float32Array(NEBULA_COUNT * 3);
        const col = new Float32Array(NEBULA_COUNT * 3);
        const sz = new Float32Array(NEBULA_COUNT);
        const color = new THREE.Color();

        for (let i = 0; i < NEBULA_COUNT; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = RADIUS * (0.2 + Math.random() * 0.6);

            pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            pos[i * 3 + 2] = r * Math.cos(phi);

            const type = Math.random();
            if (type > 0.7) color.setHSL(0.8, 0.4, 0.2);
            else if (type > 0.4) color.setHSL(0.9, 0.5, 0.2);
            else color.setHSL(0.6, 0.5, 0.2);

            col[i * 3] = color.r;
            col[i * 3 + 1] = color.g;
            col[i * 3 + 2] = color.b;

            sz[i] = 80 + Math.random() * 120; // Larger sizes
        }
        return [pos, col, sz];
    }, []);

    const uniforms = useMemo(() => ({
        uTime: { value: 0 }
    }), []);

    useFrame((state) => {
        if (meshRef.current) {
            uniforms.uTime.value = state.clock.getElapsedTime();
        }
    });

    return (
        <points ref={meshRef}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
                <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
                <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
            </bufferGeometry>
            <shaderMaterial
                vertexShader={NEBULA_VERTEX_SHADER}
                fragmentShader={NEBULA_FRAGMENT_SHADER}
                uniforms={uniforms}
                transparent={true}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
};
