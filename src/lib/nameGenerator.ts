// src/lib/nameGenerator.ts

// Top 50 real star names for the "Hero Stars"
const REAL_STAR_NAMES = [
  "Sirius", "Canopus", "Arcturus", "Vega", "Capella", "Rigel", "Procyon", 
  "Betelgeuse", "Achernar", "Altair", "Aldebaran", "Spica", "Antares", 
  "Pollux", "Fomalhaut", "Deneb", "Regulus", "Adhara", "Castor", "Bellatrix",
  "Elnath", "Alnilam", "Alioth", "Dubhe", "Mirfak", "Wezen", "Sargas",
  "Avior", "Alkaid", "Menkalinan", "Atria", "Alhena", "Peacock", "Alphard",
  "Hamal", "Algieba", "Diphda", "Nunki", "Menkent", "Kaus Australis",
  "Alkaid", "Mirach", "Alpheratz", "Markab", "Algenib", "Caph", "Scheat",
  "Enif", "Alnair", "Alsephina"
];

// Sci-fi name generators for the rest
const sciFiPrefixes = ['Andara', 'Celestia', 'Lumina', 'Etherea', 'Seraphina', 'Nebula', 'Stellar', 'Cosmic', 'Xylos', 'Zentaur', 'Quantar', 'Novus'];
const sciFiSuffixes = ['-7', '-Prime', '-Major', '-Minor', '', ' Alpha', ' Beta', ' Gamma', ' Delta'];
const sciFiPoetic = ['The Weeping Star', 'Forgotten Light', 'Silent Watcher', 'Eternal Flame', 'Dream Catcher', 'Void Walker', 'Star Dancer'];

/**
 * Generates a consistent name for a star based on its index
 * @param index - The star's index in the array
 * @returns A star name (real for first 50, generated for the rest)
 */
export const getNameForStar = (index: number): string => {
  // First 50 stars get real names
  if (index < REAL_STAR_NAMES.length) {
    return REAL_STAR_NAMES[index];
  }
  
  // Rest get generated sci-fi names
  const remainingIndex = index - REAL_STAR_NAMES.length;
  
  // 30% chance for poetic names
  if (remainingIndex % 10 < 3) {
    return sciFiPoetic[remainingIndex % sciFiPoetic.length];
  }
  
  // 70% chance for prefix+suffix combinations
  const prefix = sciFiPrefixes[remainingIndex % sciFiPrefixes.length];
  const suffix = sciFiSuffixes[remainingIndex % sciFiSuffixes.length];
  
  return prefix + suffix;
};
