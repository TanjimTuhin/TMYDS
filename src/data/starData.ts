// src/data/starData.ts

export interface StarData {
  id: string; // HIP or HD number from catalog
  name: string; // Proper name (e.g., "Sirius")
  constellation: string;
  flamsteed: string; // e.g., "9 Canis Majoris"
  spectralType: string;
  mass: string; // Solar masses
  radius: string; // Solar radii
  temperature: string; // Kelvin
  distance: string; // Light years
  description: string; // The "Etymology" or lore
  chineseName?: string; // Optional
}

// Example Data (You can expand this list)
export const STARS_DATA: Record<string, StarData> = {
  "Sirius": {
    id: "32349",
    name: "Sirius",
    chineseName: "天狼",
    constellation: "Canis Major",
    flamsteed: "9 CMa",
    spectralType: "A1V",
    mass: "2.02 M☉",
    radius: "1.71 R☉",
    temperature: "9,940 K",
    distance: "8.6 ly",
    description: "Derived from the Greek word 'Seirios', meaning 'glowing' or 'scorcher'. It is the brightest star in the night sky and part of the Winter Hexagon."
  },
  "Betelgeuse": {
    id: "27989",
    name: "Betelgeuse",
    chineseName: "参宿四",
    constellation: "Orion",
    flamsteed: "58 Ori",
    spectralType: "M1-M2",
    mass: "11 M☉",
    radius: "887 R☉",
    temperature: "3,600 K",
    distance: "642.5 ly",
    description: "From the Arabic 'Ibt al-Jauza', meaning 'the armpit of Orion'. It is a red supergiant expected to explode as a supernova."
  },
  "Rigel": {
    id: "24436",
    name: "Rigel",
    chineseName: "参宿七",
    constellation: "Orion",
    flamsteed: "19 Ori",
    spectralType: "B8Ia",
    mass: "21 M☉",
    radius: "78.9 R☉",
    temperature: "12,130 K",
    distance: "860.3 ly",
    description: "From the Arabic 'Rijl Jauzah al-Yusra', meaning 'the left leg of the Jauza'. It is the brightest star in Orion."
  },
  "Vega": {
    id: "91262",
    name: "Vega",
    chineseName: "织女",
    constellation: "Lyra",
    flamsteed: "3 Lyr",
    spectralType: "A0V",
    mass: "2.135 M☉",
    radius: "2.362 R☉",
    temperature: "9,602 K",
    distance: "25.04 ly",
    description: "From the Arabic 'al-Nasr al-Wāqi', meaning 'the swooping eagle'. It was the northern pole star around 12,000 BCE."
  },
  "Capella": {
    id: "24608",
    name: "Capella",
    chineseName: "五车二",
    constellation: "Auriga",
    flamsteed: "13 Aur",
    spectralType: "G5III",
    mass: "2.69 M☉",
    radius: "12.01 R☉",
    temperature: "5,164 K",
    distance: "42.9 ly",
    description: "From the Latin for 'little she-goat'. It is actually a quadruple star system consisting of two binary pairs."
  },
  "Arcturus": {
    id: "69673",
    name: "Arcturus",
    chineseName: "大角",
    constellation: "Boötes",
    flamsteed: "16 Boo",
    spectralType: "K1.5III",
    mass: "1.08 M☉",
    radius: "25.4 R☉",
    temperature: "4,286 K",
    distance: "36.7 ly",
    description: "From the Greek 'Arktouros', meaning 'guardian of the bear'. It is the brightest star in the northern celestial hemisphere."
  },
  "Aldebaran": {
    id: "29139",
    name: "Aldebaran",
    chineseName: "毕宿五",
    constellation: "Taurus",
    flamsteed: "87 Tau",
    spectralType: "K5III",
    mass: "1.16 M☉",
    radius: "44.13 R☉",
    temperature: "3,910 K",
    distance: "65.3 ly",
    description: "From the Arabic 'al-Dabarān', meaning 'the follower'. It appears to follow the Pleiades star cluster across the sky."
  },
  "Spica": {
    id: "65474",
    name: "Spica",
    chineseName: "角宿一",
    constellation: "Virgo",
    flamsteed: "67 Vir",
    spectralType: "B1III",
    mass: "11.43 M☉",
    radius: "7.47 R☉",
    temperature: "22,400 K",
    distance: "250 ly",
    description: "From the Latin 'spīca virginis', meaning 'Virgo's ear of wheat'. It is actually a close binary star system."
  },
  "Antares": {
    id: "59332",
    name: "Antares",
    chineseName: "心宿二",
    constellation: "Scorpius",
    flamsteed: "21 Sco",
    spectralType: "M1.5Iab-b",
    mass: "12 M☉",
    radius: "680 R☉",
    temperature: "3,660 K",
    distance: "600 ly",
    description: "From the Greek 'Ant-Ares', meaning 'rival to Mars' due to its similar red color. It is one of the largest known stars."
  },
  "Pollux": {
    id: "37826",
    name: "Pollux",
    chineseName: "北河三",
    constellation: "Gemini",
    flamsteed: "78 Gem",
    spectralType: "K0III",
    mass: "1.91 M☉",
    radius: "8.8 R☉",
    temperature: "4,666 K",
    distance: "33.78 ly",
    description: "Named after one of the Dioscuri twins from Greek mythology. It is the brightest star in the constellation Gemini."
  }
};

export const getStarData = (starName: string): StarData | null => {
  return STARS_DATA[starName] || null;
};
