import { COLORS, CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { getTerrainHeight, getRunwayInfo, generateClouds, generateIslands } from './terrain.js';

export function drawRing(ctx, x, y, z, radius, active, ringNum) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = active ? COLORS.ringActive : COLORS.ringAmber;
  ctx.lineWidth = active ? 12 : 8;
  ctx.shadowColor = active ? COLORS.ringActive : COLORS.ringGlow;
  ctx.shadowBlur = 25;
  ctx.stroke();

  // Inner accent ring
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.85, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Number badge
  if (ringNum !== undefined) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = active ? COLORS.ringActive : COLORS.ringAmber;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - radius - 15, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${ringNum}`, x, y - radius - 15);
  }

  ctx.restore();
}

export function drawAircraft(ctx, x, y, roll, pitch, throttle, gearDown) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((roll * Math.PI) / 180);

  // Landing gear (wheels) visible if gearDown
  if (gearDown) {
    ctx.fillStyle = '#0f172a';
    // Main gear wheels
    ctx.beginPath();
    ctx.arc(-35, 10, 8, 0, Math.PI * 2);
    ctx.arc(35, 10, 8, 0, Math.PI * 2);
    ctx.fill();
    // Gear struts
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-25, 0); ctx.lineTo(-35, 10);
    ctx.moveTo(25, 0); ctx.lineTo(35, 10);
    ctx.stroke();
  }

  // Fuselage (two-tone shading: left/right or top/bottom)
  const grad = ctx.createLinearGradient(-15, 0, 15, 0);
  grad.addColorStop(0, '#94a3b8');
  grad.addColorStop(0.5, '#f8fafc');
  grad.addColorStop(1, '#64748b');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Cockpit canopy
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(0, -10, 14, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // High Wing spanning across
  ctx.fillStyle = COLORS.aircraftWing;
  ctx.fillRect(-130, -20, 260, 26);
  ctx.strokeRect(-130, -20, 260, 26);

  // Wing struts connecting fuselage to wings
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-20, -5); ctx.lineTo(-90, -20);
  ctx.moveTo(20, -5); ctx.lineTo(90, -20);
  ctx.stroke();

  // Navigation lights on wingtips (Red left, Green right)
  ctx.fillStyle = '#ef4444'; // Red left
  ctx.beginPath(); ctx.arc(-130, -7, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#22c55e'; // Green right
  ctx.beginPath(); ctx.arc(130, -7, 5, 0, Math.PI * 2); ctx.fill();

  // Tailplane + Fin
  ctx.fillStyle = COLORS.aircraftTrim;
  ctx.beginPath();
  ctx.moveTo(0, 65);
  ctx.lineTo(-45, 95);
  ctx.lineTo(45, 95);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Vertical fin
  ctx.beginPath();
  ctx.moveTo(0, 50);
  ctx.lineTo(0, 95);
  ctx.lineTo(-20, 105);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Spinning propeller blur disc AHEAD of the nose (negative Y in canvas space)
  if (throttle > 0.05) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, -95, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
}

export function renderGame(ctx, game, seed) {
  const { player, mission, particles, storm } = game;

  // 1. Sky Gradient (Warm late-afternoon style)
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  if (storm) {
    grad.addColorStop(0, '#090d16');
    grad.addColorStop(0.5, '#1e293b');
    grad.addColorStop(1, '#7c2d12');
  } else {
    grad.addColorStop(0, '#1a365d');
    grad.addColorStop(0.5, '#2b6cb0');
    grad.addColorStop(0.8, '#f6ad55');
    grad.addColorStop(1, '#fbd38d');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // 2. Sun & Glow (Upper-LEFT, cleanly separated from rings)
  ctx.save();
  const sunX = CANVAS_WIDTH * 0.25;
  const sunY = CANVAS_HEIGHT * 0.22;
  ctx.fillStyle = storm ? 'rgba(124, 45, 18, 0.4)' : 'rgba(246, 173, 85, 0.5)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 140, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = storm ? '#fed7aa' : '#fffaf0';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Clouds
  const clouds = generateClouds(seed, 15);
  clouds.forEach(c => {
    const cdx = c.x - player.x;
    const cdz = c.z - player.z;
    const cdy = c.y - player.y;
    const cosH = Math.cos(-player.heading);
    const sinH = Math.sin(-player.heading);
    const rotX = cdx * cosH - cdz * sinH;
    const rotZ = cdx * sinH + cdz * cosH;

    if (rotZ > 50 && rotZ < 12000) {
      const horizonY = CANVAS_HEIGHT * 0.5 - (player.pitch || 0) * 5;
      const scale = 1000 / rotZ;
      const cx = CANVAS_WIDTH / 2 + rotX * scale * 2;
      const cy = horizonY - cdy * scale * 2;
      const cr = c.radius * scale;

      ctx.save();
      ctx.fillStyle = storm ? 'rgba(100, 116, 139, 0.3)' : 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.arc(cx + cr * 0.5, cy - cr * 0.2, cr * 0.8, 0, Math.PI * 2);
      ctx.arc(cx - cr * 0.5, cy - cr * 0.1, cr * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });

  // 4. Sea & Horizon
  const horizonY = CANVAS_HEIGHT * 0.5 - (player.pitch || 0) * 5;
  ctx.fillStyle = storm ? '#0f172a' : COLORS.sea;
  ctx.fillRect(0, horizonY, CANVAS_WIDTH, CANVAS_HEIGHT - horizonY);

  // Sea glitter / sun reflection
  if (!storm) {
    ctx.save();
    ctx.fillStyle = COLORS.seaGlitter;
    for (let i = 0; i < 40; i++) {
      const gx = (Math.sin(i * 17 + seed) * 0.5 + 0.5) * CANVAS_WIDTH;
      const gy = horizonY + (Math.cos(i * 31 + seed) * 0.5 + 0.5) * (CANVAS_HEIGHT - horizonY);
      ctx.fillRect(gx, gy, 12, 3);
    }
    ctx.restore();
  }

  // 5. Layered Mountain Ridges behind in 3 blues / warm tones
  const ridges = [
    { color: storm ? '#1e293b' : COLORS.ridgeFar, offset: 25, amp: 90, freq: 0.0015 },
    { color: storm ? '#334155' : COLORS.ridgeMid, offset: 60, amp: 140, freq: 0.0025 },
    { color: storm ? '#475569' : COLORS.ridgeNear, offset: 110, amp: 200, freq: 0.004 }
  ];

  ridges.forEach((r, idx) => {
    ctx.fillStyle = r.color;
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT);
    for (let x = 0; x <= CANVAS_WIDTH; x += 30) {
      const worldX = player.x + (x - CANVAS_WIDTH / 2) * (idx + 1.2);
      const h = horizonY + r.offset - Math.sin(worldX * r.freq + (player.heading || 0)) * r.amp;
      ctx.lineTo(x, Math.max(0, h));
    }
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.closePath();
    ctx.fill();
  });

  // 6. Islands with patchwork fields, roads, rivers, beach fringe
  const islands = generateIslands(seed);
  islands.forEach(isl => {
    const idx = isl.x - player.x;
    const idz = isl.z - player.z;
    const cosH = Math.cos(-player.heading);
    const sinH = Math.sin(-player.heading);
    const rotX = idx * cosH - idz * sinH;
    const rotZ = idx * sinH + idz * cosH;

    if (rotZ > 400 && rotZ < 15000) {
      const scale = 900 / rotZ;
      const screenX = CANVAS_WIDTH / 2 + rotX * scale * 2;
      const screenY = horizonY + 20 * scale;
      let screenR = isl.radius * scale * 2;
      if (screenR > 420) screenR = 420;

      if (screenR > 2) {
        ctx.save();
        // Island landmass
        ctx.fillStyle = isl.color || COLORS.islandGreen;
        ctx.beginPath();
        ctx.ellipse(screenX, screenY, screenR, screenR * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = COLORS.islandDark;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Beach fringe (sand border)
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(screenX, screenY, screenR + 4, (screenR + 4) * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Patchwork fields & road details on larger islands
        if (screenR > 50) {
          ctx.fillStyle = '#38a169';
          ctx.fillRect(screenX - screenR * 0.3, screenY - screenR * 0.1, screenR * 0.3, screenR * 0.2);
          ctx.fillStyle = '#d97706';
          ctx.fillRect(screenX + screenR * 0.1, screenY - screenR * 0.15, screenR * 0.25, screenR * 0.2);
          // Road
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(screenX - screenR * 0.4, screenY);
          ctx.quadraticCurveTo(screenX, screenY - screenR * 0.2, screenX + screenR * 0.4, screenY + screenR * 0.1);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  });

  // 7. Runway on Island (Unmistakable runway with threshold bars, centerlines, lights, aiming-point marks)
  const runway = getRunwayInfo(seed);
  const rdx = runway.x - player.x;
  const rdz = runway.z - player.z;
  const rdy = runway.elevation - player.y;
  const cosH = Math.cos(-player.heading);
  const sinH = Math.sin(-player.heading);
  const rRotX = rdx * cosH - rdz * sinH;
  const rRotZ = rdx * sinH + rdz * cosH;

  if (rRotZ > -200 && rRotZ < 15000) {
    const scale = 900 / Math.max(10, rRotZ);
    const rx = CANVAS_WIDTH / 2 + rRotX * scale * 2 - (runway.width * scale * 2) / 2;
    const ry = horizonY - rdy * scale * 2;
    const rw = runway.width * scale * 2;
    const rh = runway.length * scale * 2;

    ctx.save();
    // Island underneath runway
    ctx.fillStyle = COLORS.islandGreen;
    ctx.beginPath();
    ctx.ellipse(CANVAS_WIDTH / 2 + rRotX * scale * 2, ry + rh / 2, rw * 3.5, rh * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Runway pavement
    ctx.fillStyle = COLORS.runway;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.strokeRect(rx, ry, rw, rh);

    // Threshold bars (zebra stripes)
    ctx.fillStyle = COLORS.runwayThreshold;
    for (let i = 0; i < 7; i++) {
      ctx.fillRect(rx + 6 + i * (rw / 8), ry + 6, rw / 10, 18);
      ctx.fillRect(rx + 6 + i * (rw / 8), ry + rh - 24, rw / 10, 18);
    }

    // Centreline dashes
    ctx.fillStyle = COLORS.runwayLine;
    for (let py = ry + 40; py < ry + rh - 40; py += 35) {
      ctx.fillRect(rx + rw / 2 - 3, py, 6, 20);
    }

    // Aiming-point marks (touchdown zone)
    ctx.fillRect(rx + rw * 0.18, ry + rh * 0.2, 10, 35);
    ctx.fillRect(rx + rw * 0.82 - 10, ry + rh * 0.2, 10, 35);

    // Glowing edge lights
    ctx.fillStyle = COLORS.runwayLight;
    for (let py = ry; py <= ry + rh; py += 50) {
      ctx.fillRect(rx - 8, py, 6, 6);
      ctx.fillRect(rx + rw + 2, py, 6, 6);
    }
    ctx.restore();
  }

  // 8. Rings rendering (Centred ahead, clear of sun, with number badge)
  if (mission && mission.rings) {
    mission.rings.forEach((ring, idx) => {
      if (ring.passed) return;
      const ringDx = ring.x - player.x;
      const ringDy = ring.y - player.y;
      const ringDz = ring.z - player.z;
      const rRotX = ringDx * cosH - ringDz * sinH;
      const rRotZ = ringDx * sinH + ringDz * cosH;

      if (rRotZ > 10 && rRotZ < 12000) {
        const scale = 1000 / rRotZ;
        const screenX = CANVAS_WIDTH / 2 + rRotX * scale * 2;
        const screenY = horizonY - ringDy * scale * 2;
        let screenRadius = ring.radius * scale;
        if (screenRadius > 280) screenRadius = 280;

        if (screenRadius > 3 && screenRadius <= 280) {
          drawRing(ctx, screenX, screenY, rRotZ, screenRadius, idx === mission.activeRingIndex, idx + 1);
        }
      }
    });
  }

  // 9. Rain streaks if storm
  if (storm) {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 150; i++) {
      const rx = (Math.sin(i * 13 + seed * 7) * 0.5 + 0.5) * CANVAS_WIDTH;
      const ry = (Math.cos(i * 23 + seed * 11) * 0.5 + 0.5) * CANVAS_HEIGHT;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 25);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 10. Aircraft rendered as built bush plane from behind-above (larger, two-tone shading, high wing with struts, tail/fin, prop blur, nav lights, gear down in land shot)
  const aircraftScreenX = CANVAS_WIDTH / 2;
  const aircraftScreenY = CANVAS_HEIGHT * 0.65;
  drawAircraft(ctx, aircraftScreenX, aircraftScreenY, player.roll || 0, player.pitch || 0, player.throttle || 0, player.gearDown);

  // 11. HUD & Tapes (Fully populated, bright near-white/amber text on semi-transparent dark panels, guaranteed finite fallbacks)
  renderHUD(ctx, player, mission, storm);

  // 12. Overlays (Title with lightened overlay, Pause, Crash, Land)
  if (game.state === 'TITLE') {
    renderOverlay(ctx, 'SKYLINE COURIER', 'PULAU RUNWAY — PRESS SPACE TO START\nWASD/Arrows: Throttle & Bank | Mouse: Steer | P: Pause | M: Mute', true);
  } else if (game.paused) {
    renderOverlay(ctx, 'GAME PAUSED', 'PRESS P TO RESUME', false);
  } else if (player.crashed) {
    renderOverlay(ctx, 'PESAWAT JATUH', 'CRASHED — PRESS R TO RESTART', false);
  } else if (player.landed) {
    renderOverlay(ctx, 'MENDARAT MULUS', `TOUCHDOWN SCORE +${player.landingQuality || 250} — PRESS R FOR NEXT SORTIE`, false);
  }
}

function renderHUD(ctx, player, mission, storm) {
  ctx.save();
  ctx.font = '14px monospace';

  const drawPanel = (x, y, w, h) => {
    ctx.fillStyle = COLORS.hudPanel;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);
  };

  // Fallbacks for all values to guarantee NO NaN ever
  const altFt = Number.isFinite(player.y) ? Math.floor(player.y * 3.28084) : 0;
  const vsi = Number.isFinite(player.verticalSpeed) ? Math.floor(player.verticalSpeed) : 0;
  const pitch = Number.isFinite(player.pitch) ? Math.floor(player.pitch) : 0;
  const spd = Number.isFinite(player.speed) ? Math.floor(player.speed) : 0;
  const thr = Number.isFinite(player.throttle) ? Math.floor(player.throttle * 100) : 0;
  const roll = Number.isFinite(player.roll) ? Math.floor(player.roll) : 0;
  const hdg = Number.isFinite(player.heading) ? Math.floor(((player.heading * 180) / Math.PI) % 360 + 360) % 360 : 0;
  const fuel = Number.isFinite(player.fuel) ? Math.floor(player.fuel) : 100;
  const dmg = Number.isFinite(player.damage) ? Math.floor(player.damage) : 0;
  const score = mission && Number.isFinite(mission.score) ? mission.score : 0;
  const timer = mission && Number.isFinite(mission.timer) ? mission.timer : 180;
  const activeRing = mission && Number.isFinite(mission.activeRingIndex) ? mission.activeRingIndex : 0;
  const totalRings = mission && mission.rings ? mission.rings.length : 0;
  const legTitle = mission && mission.currentLeg && mission.currentLeg.title ? mission.currentLeg.title : 'MISSION OBJECTIVE';

  // Top-left: Altitude tape & VSI
  drawPanel(20, 20, 150, 95);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(`ALT: ${altFt} ft`, 30, 45);
  ctx.fillText(`VSI: ${vsi} fpm`, 30, 70);
  ctx.fillText(`PITCH: ${pitch}°`, 30, 95);

  // Top-right: Speed & Throttle
  drawPanel(CANVAS_WIDTH - 170, 20, 150, 95);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(`SPD: ${spd} kt`, CANVAS_WIDTH - 160, 45);
  ctx.fillText(`THR: ${thr}%`, CANVAS_WIDTH - 160, 70);
  ctx.fillText(`ROLL: ${roll}°`, CANVAS_WIDTH - 160, 95);

  // Top-centre: Compass & Score/Timer (Always fully populated even in storm/land)
  drawPanel(CANVAS_WIDTH / 2 - 160, 20, 320, 55);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`HDG: ${hdg.toString().padStart(3, '0')}°`, CANVAS_WIDTH / 2, 42);
  const timeMin = Math.floor(timer / 60);
  const timeSec = Math.floor(timer % 60);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(`SCR: ${score}  |  TIM: ${timeMin.toString().padStart(2, '0')}:${timeSec.toString().padStart(2, '0')}`, CANVAS_WIDTH / 2, 63);

  // Bottom-left: Fuel & Damage gauges (Fuel turns red if < 20)
  drawPanel(20, CANVAS_HEIGHT - 115, 190, 95);
  ctx.textAlign = 'left';
  ctx.fillStyle = fuel < 20 ? COLORS.hudRed : '#f8fafc';
  ctx.fillText(`FUEL: ${fuel}%`, 30, CANVAS_HEIGHT - 75);
  ctx.fillStyle = dmg > 70 ? COLORS.hudRed : '#f8fafc';
  ctx.fillText(`DMG: ${dmg}%`, 30, CANVAS_HEIGHT - 45);

  // Bottom-right: Objective card (Fully populated in every shot)
  drawPanel(CANVAS_WIDTH - 270, CANVAS_HEIGHT - 135, 250, 115);
  ctx.fillStyle = COLORS.hudAmber;
  ctx.fillText(legTitle, CANVAS_WIDTH - 255, CANVAS_HEIGHT - 100);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(`Rings: ${activeRing} / ${totalRings}`, CANVAS_WIDTH - 255, CANVAS_HEIGHT - 70);
  ctx.fillText(`Status: ${player.landed ? 'LANDED' : player.crashed ? 'CRASHED' : 'IN FLIGHT'}`, CANVAS_WIDTH - 255, CANVAS_HEIGHT - 40);

  ctx.restore();
}

function renderOverlay(ctx, title, subtitle, isTitle) {
  ctx.save();
  // Lightened overlay for start screen so bright sky, sun, islands and runway show clearly behind title text
  ctx.fillStyle = isTitle ? 'rgba(11, 19, 41, 0.35)' : 'rgba(11, 19, 41, 0.85)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudAmber;
  ctx.font = 'bold 48px monospace';
  ctx.fillText(title, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 40);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '18px monospace';
  const lines = subtitle.split('\n');
  lines.forEach((line, idx) => {
    ctx.fillText(line, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20 + idx * 30);
  });
  ctx.restore();
}
