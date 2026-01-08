import { useMemo } from 'react';
import * as THREE from 'three';
import { constellationToLines, getConstellationColor, shouldShowConstellations, type ConstellationConnection } from '../../lib/constellations';

interface ConstellationsProps {
  connections: ConstellationConnection[];
  starPositions: Map<string, THREE.Vector3>;
  cameraDistance: number;
}

export const Constellations = ({ connections, starPositions, cameraDistance }: ConstellationsProps) => {
  // Only render constellations when zoomed out
  if (!shouldShowConstellations(cameraDistance)) {
    return null;
  }

  // Convert connections to renderable lines
  const lines = useMemo(() => {
    return constellationToLines(connections, starPositions);
  }, [connections, starPositions]);

  // Create line geometry for all constellation connections
  const { positions, colors, opacities }: {
    positions: Float32Array;
    colors: Float32Array;
    opacities: Float32Array;
  } = useMemo((): { positions: Float32Array; colors: Float32Array; opacities: Float32Array } => {
    const linePositions = new Float32Array(lines.length * 6); // 2 points per line * 3 coordinates
    const lineColors = new Float32Array(lines.length * 6);
    const lineOpacities = new Float32Array(lines.length * 2); // 1 opacity per line

    lines.forEach((line, index) => {
      const startPos = index * 6;

      // Set positions
      linePositions[startPos] = line.start.x;
      linePositions[startPos + 1] = line.start.y;
      linePositions[startPos + 2] = line.start.z;
      linePositions[startPos + 3] = line.end.x;
      linePositions[startPos + 4] = line.end.y;
      linePositions[startPos + 5] = line.end.z;

      // Set colors based on emotion
      const color = new THREE.Color(getConstellationColor(line.emotion));
      lineColors[startPos] = color.r;
      lineColors[startPos + 1] = color.g;
      lineColors[startPos + 2] = color.b;
      lineColors[startPos + 3] = color.r;
      lineColors[startPos + 4] = color.g;
      lineColors[startPos + 5] = color.b;

      // Set opacity based on strength
      const opacity = Math.min(0.6, line.strength * 0.8); // Max 0.6 opacity
      lineOpacities[index * 2] = opacity;
      lineOpacities[index * 2 + 1] = opacity;
    });

    return { positions, colors, opacities };
  }, [lines]);

  const vertexShader = `
    attribute float opacity;
    attribute float opacity;
    // attribute vec3 color; // Handled by Three.js
    varying float vOpacity;
    varying vec3 vColor;
    
    void main() {
      vColor = color;
      vOpacity = opacity;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = `
    varying float vOpacity;
    varying vec3 vColor;
    
    void main() {
      gl_FragColor = vec4(vColor, vOpacity * 0.3); // Additional transparency
    }
  `;

  return (
    <lineSegments>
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
          attach="attributes-opacity"
          args={[opacities, 1]}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexColors={true}
      />
    </lineSegments>
  );
};
