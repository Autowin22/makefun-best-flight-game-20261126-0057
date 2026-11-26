import { MissionManager } from './missions.js';
import { ParticleSystem } from './particles.js';
import { updatePhysics } from './physics.js';
import { createRNG } from './random.js';

export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.rng = createRNG(seed);
    this.state = 'TITLE'; // TITLE, PLAYING, GAMEOVER
    this.paused = false;
    this.storm = false;
    this.player = {
      x: 0,
      y: 1000 / 3.28084, // altitude
      z: 0,
      speed: 100, // knots
      throttle: 0.5,
      heading: 0,
      pitch: 0,
      roll: 0,
      fuel: 100,
      damage: 0,
      verticalSpeed: 0,
      gearDown: true,
      flaps: false,
      crashed: false,
      landed: false,
      landingQuality: 0
    };
    this.mission = new MissionManager(seed);
    this.particles = new ParticleSystem(this.rng);
  }

  step(dt, input, audio) {
    if (this.state === 'TITLE') {
      if (input.isPressed('Space') || input.isPressed('Enter')) {
        this.state = 'PLAYING';
        audio.init();
      }
      return;
    }

    if (input.isPressed('KeyP')) {
      this.paused = !this.paused;
    }

    if (input.isPressed('KeyM')) {
      audio.toggleMute();
    }

    if (this.paused || this.player.crashed || this.player.landed) {
      if (input.isPressed('KeyR')) {
        this.reset();
      }
      return;
    }

    updatePhysics(this.player, input, dt, this.seed);
    this.mission.update(this.player, dt, audio);
    this.particles.update(dt);

    if (this.player.throttle > 0.1) {
      this.particles.addExhaust(this.player.x, this.player.y, this.player.z, this.player.speed);
    }

    audio.updateEngine(this.player.throttle, this.player.speed);

    if (this.player.fuel < 20 && this.rng.chance(0.02)) {
      audio.playWarningBeep();
    }
  }

  reset() {
    this.rng = createRNG(this.seed);
    this.player = {
      x: 0,
      y: 1000 / 3.28084,
      z: 0,
      speed: 100,
      throttle: 0.5,
      heading: 0,
      pitch: 0,
      roll: 0,
      fuel: 100,
      damage: 0,
      verticalSpeed: 0,
      gearDown: true,
      flaps: false,
      crashed: false,
      landed: false,
      landingQuality: 0
    };
    this.mission = new MissionManager(this.seed);
    this.particles = new ParticleSystem(this.rng);
    this.state = 'PLAYING';
    this.paused = false;
  }
}
