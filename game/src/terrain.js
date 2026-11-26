import { createRNG } from './random.js';

export function getTerrainHeight(x, z, seed) {
  // Pure function of world coordinates (x, z) and seed
  const rng = createRNG(seed + Math.floor(x * 0.001) * 73 + Math.floor(z * 0.001) * 131);
  const baseNoise = Math.sin(x * 0.002 + seed) * Math.cos(z * 0.002 - seed) * 120;
  const detailNoise = Math.sin(x * 0.01) * Math.cos(z * 0.01) * 20;

  // Primary island at origin / arch
  const distFromCenter = Math.sqrt(x * x + z * z);
  const islandFalloff = Math.max(0, 1 - distFromCenter / 12000);

  // Runway island around (0, 4000)
  const distToRunwayIsland = Math.sqrt(x * x + Math.pow(z - 4000, 2));
  const runwayIslandFalloff = Math.max(0, 1 - distToRunwayIsland / 2000);

  const totalFalloff = Math.max(islandFalloff, runwayIslandFalloff);
  if (totalFalloff <= 0) return 0; // Open ocean

  const height = (baseNoise + detailNoise + 80) * totalFalloff;
  return Math.max(0, height);
}

export function getRunwayInfo(seed) {
  return {
    x: 0,
    z: 4000,
    heading: 0, // pointing north
    length: 1400,
    width: 100,
    elevation: 5
  };
}

export function generateClouds(seed, count = 20) {
  const rng = createRNG(seed + 999);
  const clouds = [];
  for (let i = 0; i < count; i++) {
    clouds.push({
      x: rng.range(-8000, 8000),
      y: rng.range(1200, 2200),
      z: rng.range(-2000, 12000),
      radius: rng.range(400, 900),
      opacity: rng.range(0.5, 0.85)
    });
  }
  return clouds;
}

export function generateIslands(seed) {
  const rng = createRNG(seed + 42);
  const islands = [];
  // Main runway island at (0, 4000)
  islands.push({
    x: 0,
    z: 4000,
    radius: 2000,
    height: 15,
    color: '#276749'
  });
  // Other archipelago islands
  for (let i = 0; i < 10; i++) {
    const angle = rng.range(0, Math.PI * 2);
    const dist = rng.range(3000, 8000);
    islands.push({
      x: Math.cos(angle) * dist,
      z: Math.sin(angle) * dist,
      radius: rng.range(1000, 3000),
      height: rng.range(100, 500),
      color: rng.chance(0.5) ? '#276749' : '#d97706' // green-gold island landmasses
    });
  }
  return islands;
}
