import { SHOT_NAMES } from './config.js';

export { SHOT_NAMES };

export function applyShot(game, name, seed) {
  game.seed = seed;
  switch (name) {
    case 'start':
      game.state = 'TITLE';
      game.storm = false;
      game.player = {
        x: 0,
        y: 1500 / 3.28084,
        z: 0,
        speed: 90,
        throttle: 0.5,
        heading: 0,
        pitch: 2,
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
      game.mission.loadLeg(0);
      game.mission.score = 0;
      game.mission.timer = 180;
      break;
    case 'play':
      game.state = 'PLAYING';
      game.storm = false;
      game.player = {
        x: -300,
        y: 500 / 3.28084,
        z: 2000,
        speed: 142,
        throttle: 0.8,
        heading: -0.3,
        pitch: 3,
        roll: 5,
        fuel: 72,
        damage: 0,
        verticalSpeed: 120,
        gearDown: false,
        flaps: false,
        crashed: false,
        landed: false,
        landingQuality: 0
      };
      game.mission.loadLeg(0);
      game.mission.score = 480;
      game.mission.timer = 107;
      game.mission.activeRingIndex = 2;
      break;
    case 'land':
      game.state = 'PLAYING';
      game.storm = false;
      game.player = {
        x: 0,
        y: 180 / 3.28084,
        z: 3200,
        speed: 78,
        throttle: 0.2,
        heading: 0,
        pitch: -2,
        roll: 0,
        fuel: 54,
        damage: 5,
        verticalSpeed: -180,
        gearDown: true,
        flaps: true,
        crashed: false,
        landed: false,
        landingQuality: 0
      };
      game.mission.loadLeg(1);
      game.mission.score = 1150;
      game.mission.timer = 65;
      break;
    case 'storm':
      game.state = 'PLAYING';
      game.storm = true;
      game.player = {
        x: 400,
        y: 640 / 3.28084,
        z: 2400,
        speed: 130,
        throttle: 0.9,
        heading: 0.1,
        pitch: 2,
        roll: -12,
        fuel: 18,
        damage: 25,
        verticalSpeed: 80,
        gearDown: false,
        flaps: false,
        crashed: false,
        landed: false,
        landingQuality: 0
      };
      game.mission.loadLeg(2);
      game.mission.score = 1860;
      game.mission.timer = 41;
      game.mission.activeRingIndex = 4;
      break;
    default:
      break;
  }
}
