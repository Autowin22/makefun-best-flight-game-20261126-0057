export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

export const SHOT_NAMES = ['start', 'play', 'land', 'storm'];

export const COLORS = {
  skyTop: '#1a365d',
  skyHorizon: '#f6ad55',
  sun: '#fffaf0',
  sunGlow: 'rgba(246, 173, 85, 0.4)',
  sea: '#1e3a8a',
  seaDeep: '#172554',
  seaGlitter: '#60a5fa',
  ridgeFar: '#2c5282',
  ridgeMid: '#2b6cb0',
  ridgeNear: '#3182ce',
  islandGreen: '#276749',
  islandHighlight: '#38a169',
  islandDark: '#1c4532',
  runway: '#334155',
  runwayLine: '#f8fafc',
  runwayThreshold: '#e2e8f0',
  runwayLight: '#f59e0b',
  ringAmber: '#f59e0b',
  ringGlow: 'rgba(245, 158, 11, 0.6)',
  ringActive: '#38bdf8',
  aircraftFuselage: '#e2e8f0',
  aircraftWing: '#cbd5e1',
  aircraftTrim: '#dc2626',
  hudText: '#38bdf8',
  hudAmber: '#fbbf24',
  hudRed: '#ef4444',
  hudDim: 'rgba(56, 189, 248, 0.25)',
  hudPanel: 'rgba(15, 23, 42, 0.85)'
};

export const PHYSICS = {
  stallSpeed: 45, // knots
  cruisingSpeed: 120, // knots
  maxSpeed: 190, // knots
  minSpeed: 30, // knots
  acceleration: 25, // kt/s per throttle unit
  drag: 0.03,
  liftCoef: 0.12,
  pitchRate: 1.2, // rad/s
  rollRate: 2.0, // rad/s
  gravity: 32.0,
  fuelBurnRate: 0.08, // % per second at full throttle
  crashDamageThreshold: 100
};

export const MISSION_TYPES = {
  RING_RUN: 'RING_RUN',
  ISLAND_HOP: 'ISLAND_HOP',
  STORM_MAIL: 'STORM_MAIL'
};

export const SORTIE_LEgs = [
  { legNum: 1, type: MISSION_TYPES.RING_RUN, title: 'LEG 1: ARCHIPELAGO RINGS', ringsCount: 6, targetAlt: 1000 },
  { legNum: 2, type: MISSION_TYPES.ISLAND_HOP, title: 'LEG 2: PULAU RUNWAY LANDING', ringsCount: 0, targetAlt: 800 },
  { legNum: 3, type: MISSION_TYPES.STORM_MAIL, title: 'LEG 3: DUSK SQUALL MAIL', ringsCount: 5, targetAlt: 700, storm: true }
];
