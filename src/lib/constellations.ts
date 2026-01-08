import * as THREE from 'three';

export interface ConstellationConnection {
  star1Id: string;
  star2Id: string;
  strength: number; // 0-1, based on emotional similarity
  emotion: string;
  createdAt: Date;
}

export interface StarWithEmotions {
  starId: string;
  position: THREE.Vector3;
  emotions: string[];
  messageCount: number;
}

// Calculate emotional similarity between two sets of emotions
export const calculateEmotionalSimilarity = (emotions1: string[], emotions2: string[]): number => {
  if (emotions1.length === 0 || emotions2.length === 0) return 0;
  
  const commonEmotions = emotions1.filter(emotion => emotions2.includes(emotion));
  const totalUniqueEmotions = new Set([...emotions1, ...emotions2]).size;
  
  // Similarity based on shared emotions
  return commonEmotions.length / totalUniqueEmotions;
};

// Generate constellation connections between stars
export const generateConstellations = (stars: StarWithEmotions[]): ConstellationConnection[] => {
  const connections: ConstellationConnection[] = [];
  const processedPairs = new Set<string>();
  const maxDistance = 30; // Maximum distance for connections
  
  for (let i = 0; i < stars.length; i++) {
    const star1 = stars[i];
    
    // Only check nearby stars (spatial optimization)
    for (let j = i + 1; j < stars.length; j++) {
      const star2 = stars[j];
      
      // Quick distance check first (spatial partitioning)
      const dx = Math.abs(star1.position.x - star2.position.x);
      const dy = Math.abs(star1.position.y - star2.position.y);
      const dz = Math.abs(star1.position.z - star2.position.z);
      
      // Skip if stars are too far apart (Manhattan distance approximation)
      if (dx > maxDistance || dy > maxDistance || dz > maxDistance) continue;
      
      // Create unique pair identifier
      const pairId = [star1.starId, star2.starId].sort().join('-');
      if (processedPairs.has(pairId)) continue;
      processedPairs.add(pairId);
      
      // Calculate emotional similarity
      const similarity = calculateEmotionalSimilarity(star1.emotions, star2.emotions);
      
      // Only connect stars with emotional similarity > 0.3
      if (similarity > 0.3) {
        // Find the primary emotion they share
        const commonEmotions = star1.emotions.filter(emotion => star2.emotions.includes(emotion));
        const primaryEmotion = commonEmotions[0] || 'connection';
        
        // Calculate actual distance for strength reduction
        const distance = star1.position.distanceTo(star2.position);
        const distanceFactor = Math.max(0, 1 - (distance / maxDistance));
        
        // Final strength combines emotional and distance factors
        const finalStrength = similarity * distanceFactor;
        
        if (finalStrength > 0.2) { // Minimum strength threshold
          connections.push({
            star1Id: star1.starId,
            star2Id: star2.starId,
            strength: finalStrength,
            emotion: primaryEmotion,
            createdAt: new Date()
          });
        }
      }
    }
  }
  
  return connections;
};

// Convert constellation connections to 3D lines for rendering
export const constellationToLines = (connections: ConstellationConnection[], starPositions: Map<string, THREE.Vector3>) => {
  const lines: Array<{ start: THREE.Vector3; end: THREE.Vector3; strength: number; emotion: string }> = [];
  
  for (const connection of connections) {
    const startPos = starPositions.get(connection.star1Id);
    const endPos = starPositions.get(connection.star2Id);
    
    if (startPos && endPos) {
      lines.push({
        start: startPos.clone(),
        end: endPos.clone(),
        strength: connection.strength,
        emotion: connection.emotion
      });
    }
  }
  
  return lines;
};

// Get constellation color based on emotion
export const getConstellationColor = (emotion: string): string => {
  const colors: Record<string, string> = {
    love: '#ff69b4',     // Pink
    sadness: '#4682b4',  // Steel blue
    joy: '#ffd700',      // Gold
    fear: '#9370db',     // Medium purple
    anger: '#ff6347',    // Tomato
    hope: '#90ee90',     // Light green
    loneliness: '#708090', // Slate gray
    peace: '#87ceeb',    // Sky blue
    confusion: '#dda0dd', // Plum
    gratitude: '#f0e68c', // Khaki
    connection: '#ffffff' // White (default)
  };
  
  return colors[emotion] || colors.connection;
};

// Check if constellations should be visible based on camera distance
export const shouldShowConstellations = (cameraDistance: number): boolean => {
  // Only show constellations when zoomed out (far from stars)
  return cameraDistance > 25;
};
