import { PHYSICS } from './config.js';
import { getTerrainHeight, getRunwayInfo } from './terrain.js';

export function updatePhysics(player, input, dt, seed) {
  if (player.crashed || player.landed) return;

  const isDown = (code) => (input.keys && input.keys[code]) || (input.isPressed && input.isPressed(code));

  // Throttle control (W/S or Up/Down)
  let throttleChange = 0;
  if (isDown('KeyW') || isDown('ArrowUp')) throttleChange += 1;
  if (isDown('KeyS') || isDown('ArrowDown')) throttleChange -= 1;
  
  // Mouse throttle / steering support
  if (input.mouseThrottleDelta && input.mouseThrottleDelta !== 0) {
    player.throttle = Math.max(0, Math.min(1, player.throttle + input.mouseThrottleDelta * 0.01));
    input.mouseThrottleDelta = 0;
  }

  player.throttle = Math.max(0, Math.min(1, player.throttle + throttleChange * dt * 0.5));

  // Target speed based on throttle
  const targetSpeed = PHYSICS.minSpeed + player.throttle * (PHYSICS.maxSpeed - PHYSICS.minSpeed);
  const speedDiff = targetSpeed - player.speed;
  player.speed += speedDiff * dt * 1.5;

  // Bank & Turn (A/D or Left/Right or mouse X)
  let bankInput = 0;
  if (isDown('KeyA') || isDown('ArrowLeft')) bankInput -= 1;
  if (isDown('KeyD') || isDown('ArrowRight')) bankInput += 1;
  if (input.mouseX !== undefined && input.mouseSteer) {
    bankInput += input.mouseX * 0.002;
  }

  const targetRoll = bankInput * 45; // max 45 deg bank
  player.roll += (targetRoll - player.roll) * dt * PHYSICS.rollRate;

  // Turn rate proportional to bank angle and speed
  const turnRate = (player.roll / 45) * (player.speed / PHYSICS.cruisingSpeed) * 0.8;
  player.heading += turnRate * dt;

  // Pitch control (mouse Y or automatic stability)
  let pitchInput = 0;
  if (isDown('KeyW') || isDown('ArrowUp')) pitchInput += 0.5; // if configured, but W is throttle so let's use separate pitch or mouse Y
  if (input.mouseY !== undefined && input.mouseSteer) {
    pitchInput -= input.mouseY * 0.002;
  }
  
  // Also elevator keys if desired, e.g. Shift/Ctrl or I/K
  if (isDown('KeyI')) pitchInput += 1;
  if (isDown('KeyK')) pitchInput -= 1;

  const targetPitch = pitchInput * 25 - (player.speed < PHYSICS.stallSpeed ? 15 : 0);
  player.pitch += (targetPitch - player.pitch) * dt * PHYSICS.pitchRate;

  // Climb rate based on pitch and speed
  const pitchRad = (player.pitch * Math.PI) / 180;
  const climbRate = Math.sin(pitchRad) * player.speed * 15; // feet per minute roughly
  player.verticalSpeed = climbRate;
  player.y += (climbRate / 60) * dt * 10; // altitude in meters/world units
  if (player.y < 0) player.y = 0;

  // Forward velocity vector update
  const headRad = player.heading;
  const forwardX = Math.sin(headRad);
  const forwardZ = Math.cos(headRad);

  player.x += forwardX * player.speed * dt * 10;
  player.z += forwardZ * player.speed * dt * 10;

  // Fuel consumption
  if (player.fuel > 0) {
    player.fuel -= PHYSICS.fuelBurnRate * player.throttle * dt;
    if (player.fuel < 0) player.fuel = 0;
  } else {
    // Engine out! Loss of power
    player.throttle = 0;
  }

  // Terrain collision & crash check
  const terrainH = getTerrainHeight(player.x, player.z, seed);
  const runway = getRunwayInfo(seed);

  // Check if over runway
  const distToRunwayX = Math.abs(player.x - runway.x);
  const distToRunwayZ = player.z - (runway.z - runway.length / 2);
  const overRunway = distToRunwayX < runway.width / 2 && distToRunwayZ >= 0 && distToRunwayZ <= runway.length;

  const groundLevel = overRunway ? runway.elevation : terrainH;

  if (player.y <= groundLevel + 2) {
    // Touchdown or crash
    const sinkRate = Math.abs(player.verticalSpeed);
    const alignedWithRunway = overRunway && Math.abs(player.heading % (Math.PI * 2)) < 0.3;
    const lowSpeedForLanding = player.speed < 90;

    if (overRunway && sinkRate < 400 && lowSpeedForLanding && alignedWithRunway) {
      // Successful landing!
      player.landed = true;
      player.landingQuality = Math.max(50, Math.floor(300 - sinkRate * 0.5 - Math.abs(player.speed - 65)));
    } else {
      // Crash!
      player.damage += sinkRate > 500 ? 100 : 50;
      if (player.damage >= PHYSICS.crashDamageThreshold || player.y <= groundLevel) {
        player.crashed = true;
      }
    }
  }

  // Out of fuel crash in air
  if (player.fuel <= 0 && player.y <= groundLevel + 5 && player.speed < PHYSICS.stallSpeed) {
    player.crashed = true;
  }
}
