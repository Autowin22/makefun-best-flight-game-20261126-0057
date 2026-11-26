import { SORTIE_LEgs, MISSION_TYPES } from './config.js';
import { createRNG } from './random.js';

export class MissionManager {
  constructor(seed) {
    this.seed = seed;
    this.currentLegIndex = 0;
    this.score = 0;
    this.timer = 180; // 3 minutes total timer
    this.rings = [];
    this.activeRingIndex = 0;
    this.loadLeg(0);
  }

  loadLeg(index) {
    this.currentLegIndex = index;
    const legConfig = SORTIE_LEgs[index] || SORTIE_LEgs[SORTIE_LEgs.length - 1];
    this.currentLeg = legConfig;
    this.rings = [];
    this.activeRingIndex = 0;

    if (legConfig.type === MISSION_TYPES.RING_RUN || legConfig.type === MISSION_TYPES.STORM_MAIL) {
      const rng = createRNG(this.seed + index * 100);
      let currX = 0;
      let currZ = 500;
      let currY = 800;

      for (let i = 0; i < legConfig.ringsCount; i++) {
        currX += rng.range(-300, 300);
        currZ += rng.range(800, 1500);
        currY += rng.range(-100, 100);
        this.rings.push({
          x: currX,
          y: Math.max(300, currY),
          z: currZ,
          radius: 120,
          passed: false
        });
      }
    }
  }

  update(player, dt, audio) {
    if (this.timer > 0) {
      this.timer -= dt;
      if (this.timer < 0) this.timer = 0;
    }

    // Check ring collection
    if (this.rings.length > 0 && this.activeRingIndex < this.rings.length) {
      const ring = this.rings[this.activeRingIndex];
      const dist = Math.sqrt(
        Math.pow(player.x - ring.x, 2) +
        Math.pow(player.y - ring.y, 2) +
        Math.pow(player.z - ring.z, 2)
      );

      if (dist < ring.radius + 100) {
        ring.passed = true;
        this.activeRingIndex++;
        this.score += 100;
        player.fuel = Math.min(100, player.fuel + 15); // refuel slightly on ring
        audio.playRingChime();

        // Check if leg completed
        if (this.activeRingIndex >= this.rings.length) {
          this.score += 500;
          if (this.currentLegIndex < SORTIE_LEgs.length - 1) {
            this.loadLeg(this.currentLegIndex + 1);
          }
        }
      }
    }

    // Check landing leg completion
    if (this.currentLeg.type === MISSION_TYPES.ISLAND_HOP && player.landed) {
      this.score += 500 + (player.landingQuality || 100);
      if (this.currentLegIndex < SORTIE_LEgs.length - 1) {
        player.landed = false; // next leg
        this.loadLeg(this.currentLegIndex + 1);
      }
    }
  }
}
