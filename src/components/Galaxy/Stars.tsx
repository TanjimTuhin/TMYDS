import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getNameForStar } from '../../lib/nameGenerator';

const COUNT = 3000; // Even more stars for rich galaxy
const RADIUS = 150; // Much larger galaxy for better spacing
const CLUSTER_CENTERS = 12; // Fewer, more spread out clusters
const CLUSTER_STRENGTH = 0.6; // Weaker clustering for more natural distribution

// Add this function before the component
const getSpiralArmPosition = (index: number, totalStars: number) => {
    const armCount = 4; // 4 spiral arms
    const armIndex = index % armCount;
    const positionInArm = Math.floor(index / armCount) / Math.floor(totalStars / armCount);

    const angle = (armIndex * Math.PI * 2 / armCount) + (positionInArm * Math.PI * 4);
    const radius = positionInArm * RADIUS * 0.8;
    const armWidth = 15;

    const x = Math.cos(angle) * radius + (Math.random() - 0.5) * armWidth;
    const y = (Math.random() - 0.5) * 10; // Thin disk
    const z = Math.sin(angle) * radius + (Math.random() - 0.5) * armWidth;

    return new THREE.Vector3(x, y, z);
};

// Solar system data (scaled for our galaxy)
/*
const SOLAR_SYSTEM = {
    sun: { distance: 0, size: 3, color: [1.0, 0.9, 0.3] }, // Golden sun
    mercury: { distance: 8, size: 0.4, color: [0.7, 0.7, 0.7] },
    venus: { distance: 12, size: 0.8, color: [0.9, 0.8, 0.5] },
    earth: { distance: 16, size: 0.8, color: [0.2, 0.5, 0.8] },
    mars: { distance: 20, size: 0.6, color: [0.8, 0.3, 0.2] },
    jupiter: { distance: 35, size: 2.0, color: [0.8, 0.7, 0.5] },
    saturn: { distance: 50, size: 1.8, color: [0.9, 0.8, 0.6] },
    uranus: { distance: 65, size: 1.2, color: [0.5, 0.8, 0.9] },
    neptune: { distance: 75, size: 1.1, color: [0.3, 0.5, 0.9] }
};
*/

const BG_STAR_VERTEX_SHADER = `
  attribute float size;
  // attribute vec3 color; // Handled by Three.js
  varying vec3 vColor;
  
  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_VERTEX_SHADER = `
  attribute float size;
  attribute float aSeed;
  attribute float aStarIndex;
  // attribute vec3 color; // Handled by Three.js when vertexColors={true}
  varying vec3 vColor;
  uniform float uTime;
  uniform float uHoveredIndex;
  uniform vec3 uBrightenedStar;
  uniform bool uIsBrightened;
  
  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    
    // Twinkle effect (using aSeed and uTime)
    float twinkle = 0.85 + 0.15 * sin(uTime * (1.5 + aSeed * 2.0));
    
    // Heartbeat effect (1 beat per 3 seconds = 0.333 Hz)
    float heartbeat = 1.0 + 0.1 * sin(uTime * 0.333 * 2.0 * 3.14159);
    
    // Hover intensification
    float hoverBoost = 1.0;
    if (abs(aStarIndex - uHoveredIndex) < 0.1) {
      hoverBoost = 3.0;
    }
    
    // Brightening effect
    float brightnessBoost = 1.0;
    if (uIsBrightened) {
      float distToBright = distance(position, uBrightenedStar);
      if (distToBright < 2.0) {
        brightnessBoost = 4.0;
      }
    }
    
    float totalScale = heartbeat * hoverBoost * brightnessBoost * twinkle;
    
    gl_PointSize = size * totalScale * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_FRAGMENT_SHADER = `
  varying vec3 vColor;
  
  void main() {
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;
    
    // Realistic star falloff: hot core, soft halo
    float core = smoothstep(0.5, 0.2, r);
    float glow = exp(-5.0 * r);
    
    gl_FragColor = vec4(vColor, core * 0.8 + glow * 0.5);
  }
`;

interface StarsProps {
    onStarClick?: (position: THREE.Vector3, name: string) => void;
    onHoverDistance?: (distance: string) => void;
    brightenedStar?: THREE.Vector3 | null;
    starsWithReplies?: Set<string>;
}

export const Stars = ({ onStarClick, onHoverDistance, brightenedStar }: StarsProps) => {
    const pointsRef = useRef<THREE.Points>(null);
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    // Uniforms
    const uniforms = useMemo(() => ({
        uTime: { value: 0 },
        uHoveredIndex: { value: -1 },
        uBrightenedStar: { value: new THREE.Vector3(0, 0, 0) },
        uIsBrightened: { value: false },
    }), []);

    // Generate star data with clustering
    const [positions, colors, sizes, distances, seeds, starNames, indices] = useMemo(() => {
        const pos = new Float32Array(COUNT * 3);
        const col = new Float32Array(COUNT * 3);
        const sz = new Float32Array(COUNT);
        const dist = new Float32Array(COUNT);
        const seeds = new Float32Array(COUNT);
        const indices = new Float32Array(COUNT);
        const names: string[] = [];
        const color = new THREE.Color();

        // Generate cluster centers with better spacing
        const clusterCenters: THREE.Vector3[] = [];
        for (let i = 0; i < CLUSTER_CENTERS; i++) {
            const angle = (i / CLUSTER_CENTERS) * Math.PI * 2;
            const radius = RADIUS * 0.8; // Spread clusters out more
            const heightVariation = (Math.random() - 0.5) * RADIUS * 0.3; // More height variation
            clusterCenters.push(new THREE.Vector3(
                Math.cos(angle) * radius,
                heightVariation,
                Math.sin(angle) * radius
            ));
        }

        // Add some random scattered stars between clusters
        const scatteredStars = Math.floor(COUNT * 0.3); // 30% scattered stars

        for (let i = 0; i < COUNT; i++) {
            let finalPos: THREE.Vector3;

            // 70% in spiral arms, 30% scattered
            if (Math.random() < 0.7) {
                finalPos = getSpiralArmPosition(i, COUNT);
            } else {
                // Determine if this should be a scattered star (between clusters)
                const isScattered = i < scatteredStars;

                if (isScattered) {
                    // Random position in the galaxy sphere (between clusters)
                    const theta = Math.random() * Math.PI * 2;
                    const phi = Math.acos(2 * Math.random() - 1);
                    const r = RADIUS * (0.3 + Math.random() * 0.7); // Middle to outer regions

                    finalPos = new THREE.Vector3(
                        r * Math.sin(phi) * Math.cos(theta),
                        r * Math.sin(phi) * Math.sin(theta),
                        r * Math.cos(phi)
                    );
                } else {
                    // Clustered star
                    const clusterCenter = clusterCenters[Math.floor(Math.random() * clusterCenters.length)];

                    // Generate position with clustering
                    const clusterInfluence = Math.random() < CLUSTER_STRENGTH;

                    if (clusterInfluence) {
                        // Position near cluster center
                        const angle = Math.random() * Math.PI * 2;
                        const distance = Math.random() * 15; // Smaller cluster radius
                        const height = (Math.random() - 0.5) * 5;

                        finalPos = new THREE.Vector3(
                            clusterCenter.x + Math.cos(angle) * distance,
                            clusterCenter.y + height,
                            clusterCenter.z + Math.sin(angle) * distance
                        );
                    } else {
                        // Random position but still in galaxy bounds
                        const theta = Math.random() * Math.PI * 2;
                        const phi = Math.acos(2 * Math.random() - 1);
                        const r = RADIUS * (0.5 + Math.random() * 0.5);

                        finalPos = new THREE.Vector3(
                            r * Math.sin(phi) * Math.cos(theta),
                            r * Math.sin(phi) * Math.sin(theta),
                            r * Math.cos(phi)
                        );
                    }
                }
            }

            pos[i * 3] = finalPos.x;
            pos[i * 3 + 1] = finalPos.y;
            pos[i * 3 + 2] = finalPos.z;

            // Colors - more variety for authentic galaxy look
            const starType = Math.random();
            if (starType > 0.95) color.setHSL(0.6, 0.9, 0.9); // Bright blue
            else if (starType > 0.85) color.setHSL(0.1, 0.8, 0.9); // Bright gold
            else if (starType > 0.75) color.setHSL(0.0, 0.7, 0.8); // Red giants
            else if (starType > 0.65) color.setHSL(0.15, 0.6, 0.85); // Orange
            else if (starType > 0.55) color.setHSL(0.55, 0.7, 0.9); // Light blue
            else if (starType > 0.45) color.setHSL(0.3, 0.5, 0.8); // Green tint
            else color.setHSL(0.6, 0.1, 0.95); // White/blue-white

            col[i * 3] = color.r;
            col[i * 3 + 1] = color.g;
            col[i * 3 + 2] = color.b;

            // Base size - increased for visibility
            sz[i] = Math.random() * 3.0 + 1.0;

            // Random seed for twinkles
            seeds[i] = Math.random();

            // Distance in light-years (20-200)
            dist[i] = 20 + Math.random() * 180;

            // Generate a consistent name for this star ID
            names.push(getNameForStar(i));

            // Generate index for shader
            indices[i] = i;
        }
        return [pos, col, sz, dist, seeds, names, indices];
    }, []);

    // Also generate a static background "dust" starfield for depth
    const [bgPositions, bgColors, bgSizes] = useMemo(() => {
        const bgCount = 5000;
        const pos = new Float32Array(bgCount * 3);
        const col = new Float32Array(bgCount * 3);
        const sz = new Float32Array(bgCount);
        const color = new THREE.Color();

        for (let i = 0; i < bgCount; i++) {
            const r = RADIUS * (1.1 + Math.random() * 0.5); // Way out there
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            pos[i * 3 + 2] = r * Math.cos(phi);

            color.setHSL(0.6, 0.2, Math.random() * 0.4 + 0.2); // Dim blue-ish
            col[i * 3] = color.r;
            col[i * 3 + 1] = color.g;
            col[i * 3 + 2] = color.b;

            sz[i] = Math.random() * 0.5 + 0.1;
        }
        return [pos, col, sz];
    }, []);

    // Handle Hover Effect and update uniforms
    useFrame((state) => {
        if (pointsRef.current && pointsRef.current.geometry.attributes.size) {
            uniforms.uTime.value = state.clock.getElapsedTime();
            uniforms.uHoveredIndex.value = hoveredIndex !== null ? hoveredIndex : -1;

            // Update brightening uniforms
            if (brightenedStar) {
                uniforms.uBrightenedStar.value.copy(brightenedStar);
                uniforms.uIsBrightened.value = true;
            } else {
                uniforms.uIsBrightened.value = false;
            }
        }
    });

    const handlePointerMove = (e: any) => {
        e.stopPropagation();
        // Index is available in e.index
        if (e.index !== undefined && e.index !== hoveredIndex) {
            setHoveredIndex(e.index);

            // Calculate and display distance
            if (distances[e.index] !== undefined && onHoverDistance) {
                const distance = distances[e.index];
                onHoverDistance(`${Math.round(distance)} light-years`);
            }

            document.body.style.cursor = 'pointer';
        }
    };

    const handlePointerOut = () => {
        setHoveredIndex(null);
        if (onHoverDistance) {
            onHoverDistance("");
        }
        document.body.style.cursor = 'auto';
    };

    const handleClick = (e: any) => {
        e.stopPropagation();
        if (e.index !== undefined && onStarClick && pointsRef.current) {
            const pos = new THREE.Vector3();
            pos.fromBufferAttribute(pointsRef.current.geometry.attributes.position as THREE.BufferAttribute, e.index);

            // Get the star name from our names array
            const starName = starNames[e.index];

            onStarClick(pos, starName);
        }
    };

    return (
        <>
            {/* Background deep stars */}
            {/* Background deep stars */}
            <points>
                <bufferGeometry>
                    <bufferAttribute attach="attributes-position" args={[bgPositions, 3]} />
                    <bufferAttribute attach="attributes-color" args={[bgColors, 3]} />
                    <bufferAttribute attach="attributes-size" args={[bgSizes, 1]} />
                </bufferGeometry>
                <shaderMaterial
                    vertexShader={BG_STAR_VERTEX_SHADER}
                    fragmentShader={STAR_FRAGMENT_SHADER}
                    uniforms={uniforms}
                    transparent={true}
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                    vertexColors={true}
                />
            </points>

            {/* Main interactive stars */}
            <points
                ref={pointsRef}
                onPointerMove={handlePointerMove}
                onPointerOut={handlePointerOut}
                onClick={handleClick}
            >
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
                    <bufferAttribute
                        attach="attributes-aSeed"
                        args={[seeds, 1]}
                    />
                    <bufferAttribute
                        attach="attributes-aStarIndex"
                        args={[indices, 1]}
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
        </>
    );
};
