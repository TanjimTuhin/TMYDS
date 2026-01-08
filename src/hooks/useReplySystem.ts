import { useState, useEffect, useCallback } from 'react';
import * as THREE from 'three';
// import { getUserMessages, saveMessage } from '../lib/database';
import { getRandomReply, shouldReply } from '../lib/replies';
import { generateConstellations, type StarWithEmotions, type ConstellationConnection } from '../lib/constellations';

interface ReplySystemProps {
  onReplyGenerated: (starId: string, reply: string) => void;
  onConstellationsUpdated: (connections: ConstellationConnection[]) => void;
}

export const useReplySystem = ({ onReplyGenerated, onConstellationsUpdated }: ReplySystemProps) => {
  const [, setProcessedMessages] = useState<Set<string>>(new Set());
  const [stars, setStars] = useState<StarWithEmotions[]>([]);

  // Check for messages that need replies (without database for now)
  const checkForReplies = useCallback(async () => {
    try {
      // Simulate reply generation without database calls
      const mockMessages = [
        { id: '1', star_id: 'star-1', content: 'Hello universe', sent_at: new Date(Date.now() - 86400000 * 3).toISOString() },
        { id: '2', star_id: 'star-2', content: 'Beautiful cosmos', sent_at: new Date(Date.now() - 86400000 * 2).toISOString() }
      ];

      setProcessedMessages(prev => {
        const next = new Set(prev);
        let changed = false;

        for (const message of mockMessages) {
          if (next.has(message.id)) continue;

          if (shouldReply(message.sent_at)) {
            changed = true;
            const reply = getRandomReply();
            onReplyGenerated(message.star_id, reply);
            next.add(message.id);
          }
        }

        return changed ? next : prev;
      });

    } catch (error) {
      console.error('Error checking for replies:', error);
    }
  }, [onReplyGenerated]);

  // Generate constellations based on mock data
  const generateConstellationsFromMessages = useCallback(async () => {
    try {
      // Mock data for constellation generation
      const mockStars: StarWithEmotions[] = [
        { starId: 'star-1', position: new THREE.Vector3(10, 5, 10), emotions: ['hope', 'wonder'], messageCount: 2 },
        { starId: 'star-2', position: new THREE.Vector3(-10, -5, -10), emotions: ['love', 'peace'], messageCount: 1 },
        { starId: 'star-3', position: new THREE.Vector3(15, 0, -5), emotions: ['joy', 'dreams'], messageCount: 3 },
        { starId: 'star-4', position: new THREE.Vector3(-5, 10, 5), emotions: ['sadness', 'connection'], messageCount: 1 },
        { starId: 'star-5', position: new THREE.Vector3(0, -10, 15), emotions: ['gratitude', 'love'], messageCount: 2 }
      ];

      setStars(mockStars);

      // Generate constellation connections
      const connections = generateConstellations(mockStars);
      onConstellationsUpdated(connections);
    } catch (error) {
      console.error('Error generating constellations:', error);
    }
  }, [onConstellationsUpdated]);

  // Check for replies every 30 seconds (faster for testing)
  useEffect(() => {
    const interval = setInterval(checkForReplies, 30000); // Check every 30 seconds

    // Initial check
    checkForReplies();

    // Generate constellations on mount
    generateConstellationsFromMessages();

    return () => clearInterval(interval);
  }, [checkForReplies, generateConstellationsFromMessages]);

  return {
    checkForReplies,
    generateConstellationsFromMessages,
    stars // Export the stars so we can render them
  };
};
