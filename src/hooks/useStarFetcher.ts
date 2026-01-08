// src/hooks/useStarFetcher.ts
import { useState } from 'react';

// You need to get a FREE API key from https://api-ninjas.com/api/stars
const API_NINJAS_KEY = 'YOUR_API_KEY_HERE'; 

export interface StarAPIData {
  name: string;
  constellation: string;
  spectral_class: string;
  mass: string;      // Solar masses
  radius: string;    // Solar radii
  temperature: string;
  distance_light_year: string;
  description: string;
}

export const useStarFetcher = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStarData = async (starName: string): Promise<StarAPIData | null> => {
    // 1. Skip if it's a generated sci-fi name (e.g., "Xylos-9")
    // Real stars usually don't have dashes or numbers unless it's a catalog name
    if (starName.includes("-") && !starName.startsWith("HD")) {
        return null;
    }

    setLoading(true);
    setError(null);

    try {
      // --- A. FETCH PHYSICS DATA (API Ninjas) ---
      const physicsResponse = await fetch(`https://api.api-ninjas.com/v1/stars?name=${starName}`, {
        headers: { 'X-Api-Key': API_NINJAS_KEY }
      });
      const physicsJson = await physicsResponse.json();
      const physics = physicsJson[0]; // Get first result

      // --- B. FETCH DESCRIPTION (Wikipedia) ---
      // We use the 'extract' feature to get the first paragraph
      const wikiResponse = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${starName}` 
      );
      const wikiJson = await wikiResponse.json();

      if (!physics && !wikiJson.extract) {
        throw new Error("Star not found in databases");
      }

      // --- C. COMBINE DATA ---
      return {
        name: physics?.name || wikiJson.title || starName,
        constellation: physics?.constellation || "Unknown",
        spectral_class: physics?.spectral_class || "Unknown",
        mass: physics?.mass ? `${physics.mass} M☉` : "Unknown",
        radius: physics?.radius ? `${physics.radius} R☉` : "Unknown",
        temperature: physics?.temperature ? `${physics.temperature} K` : "Unknown",
        distance_light_year: physics?.distance_light_year || "Unknown",
        description: wikiJson.extract || "No astronomical records found for this system."
      };

    } catch (err) {
      console.error("Failed to fetch star data:", err);
      setError("Data transmission failed.");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { fetchStarData, loading, error };
};
