import { createRNG } from './random.js';

export class ParticleSystem {
  constructor(rng) {
    if (!rng) {
      throw new Error('ParticleSystem requires a seeded rng');
    }
    this.particles = [];
    this.rng = rng;
  }

  addExhaust(x, y, z, velocity) {
    const rx = this.rng.range(-2.5, 2.5);
    const ry = this.rng.range(-2.5, 2.5);
    this.particles.push({
      x, y, z,
      vx: rx,
      vy: ry,
      vz: -velocity * 0.5,
      life: 1.0,
      decay: 2.0,
      size: 15,
      color: '#cbd5e1'
    });
  }

  addDust(x, y, z) {
    for (let i = 0; i < 5; i++) {
      const dx = this.rng.range(-10, 10);
      const dy = this.rng.range(0, 10);
      const dz = this.rng.range(-10, 10);
      this.particles.push({
        x: x + this.rng.range(-10, 10),
        y,
        z: z + this.rng.range(-10, 10),
        vx: dx,
        vy: dy,
        vz: dz,
        life: 1.0,
        decay: 1.5,
        size: 25,
        color: '#94a3b8'
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }
}
