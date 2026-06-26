export const COLORS = {
  // Paper & Ink
  paper: '#F5F0E8',
  paperDark: '#E8DDD0',
  paperShadow: '#D4C5B0',
  ink: '#1E1E1E',
  inkLight: '#4A4A4A',
  pencil: '#8B8680',

  // Ocean
  ocean: '#5A8A9A',
  oceanDark: '#3D5A66',
  oceanDeep: '#2A3D45',
  foam: '#F5F0E8',

  // Sky
  skyDay: '#E8DDD0',
  skySunset: '#D4A843',
  skyStorm: '#6B6B7B',
  skyNight: '#3A3A45',

  // Environment
  sand: '#D4C5A9',
  wood: '#8B6F47',
  woodDark: '#5C4033',

  // Character
  skin: '#F5D5C0',
  skinDark: '#E8C4A8',
  shirt: '#F0E6D2',
  shirtAccent: '#D4846A',
  hat: '#D4A843',
  hatBand: '#8B6F47',
  blush: '#E8A090',

  // Accents
  coral: '#D4846A',
  mustard: '#D4A843',
  leaf: '#7A9E7E',
  danger: '#C45B5B',
} as const;

export const TIMING = {
  stopMotionFps: 12,
  framesPerHold: 5, // 60fps / 12fps
  jitterIntensity: 1.5,
  wobbleSegments: 3,
  lineWidth: {
    thick: 3,
    medium: 2,
    thin: 1.5,
    sketch: 0.8,
  },
  speechBubbleDuration: 4000,
} as const;

export const FONTS = {
  headline: "'Caveat', cursive",
  body: "'Patrick Hand', cursive",
  fallback: "'Comic Neue', cursive",
} as const;
