// Turkey Run: Escape the Feast — the renderer: every pixel the game shows.
// One job: paint the world state onto the canvas, from the autumn sky down
// to the HUD, the title screen and the two end screens. It never changes
// the world; it only reads it.
import { GROUND_Y, TURKEY_X, VIEW_HEIGHT, VIEW_WIDTH, WIN_DISTANCE_M, stageFor } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

const AUTUMN = {
  skyTop: ['#f7b733', '#f7b733', '#e8833a', '#7fb069'],
  skyBottom: ['#fde6a8', '#ffe9b0', '#ffd9a0', '#cfe8a8'],
  ground: ['#8a5a2b', '#7a4f24', '#b06a3b', '#5d7a3a'],
};

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
    canvas.width = Math.floor(VIEW_WIDTH * scale);
    canvas.height = Math.floor(VIEW_HEIGHT * scale);
    canvas.style.width = `${canvas.width}px`;
    canvas.style.height = `${canvas.height}px`;
  }
  window.addEventListener('resize', resize);
  resize();

  function stageIndex(state) {
    return state.distanceM < 300 ? 0 : state.distanceM < 700 ? 1 : state.distanceM < 1000 ? 2 : 3;
  }
  function drawSky(state) {
    const i = stageIndex(state);
    const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    gradient.addColorStop(0, AUTUMN.skyTop[i]);
    gradient.addColorStop(0.7, AUTUMN.skyBottom[i]);
    gradient.addColorStop(1, '#fff3c4');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.fillStyle = '#fff2b0';
    ctx.beginPath();
    ctx.arc(1080, 110, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let c = 0; c < 4; c++) {
      const cx = ((c * 340 - state.distanceM * 0.4) % 1500 + 1500) % 1500 - 100;
      ctx.beginPath();
      ctx.ellipse(cx, 90 + c * 36, 70, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function drawBackdrop(state) {
    const i = stageIndex(state);
    const offset = state.distanceM * 3;
    ctx.fillStyle = i === 3 ? '#4c7a3f' : '#a86f3c';
    for (let h = 0; h < 5; h++) {
      const hx = ((h * 420 - offset * 0.4) % 1600 + 1600) % 1600 - 160;
      ctx.beginPath();
      ctx.ellipse(hx, GROUND_Y, 260, 90, 0, Math.PI, 0);
      ctx.fill();
    }
    // Stage scenery: farmhouse, barn, kitchen windows, then forest trees.
    ctx.save();
    if (i === 0) {
      ctx.fillStyle = '#b8452c';
      ctx.fillRect(880, 420, 220, 180);
      ctx.fillStyle = '#7a2d1d';
      ctx.beginPath();
      ctx.moveTo(860, 420);
      ctx.lineTo(990, 330);
      ctx.lineTo(1120, 420);
      ctx.fill();
      ctx.fillStyle = '#ffd97a';
      ctx.fillRect(930, 470, 44, 44);
      ctx.fillRect(1010, 470, 44, 44);
    } else if (i === 1) {
      ctx.fillStyle = '#8c2f22';
      ctx.fillRect(840, 400, 260, 200);
      ctx.fillStyle = '#5d1f16';
      ctx.beginPath();
      ctx.moveTo(820, 400);
      ctx.lineTo(970, 300);
      ctx.lineTo(1120, 400);
      ctx.fill();
      ctx.strokeStyle = '#ffd97a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(970, 400);
      ctx.lineTo(970, 600);
      ctx.moveTo(840, 500);
      ctx.lineTo(1100, 500);
      ctx.stroke();
    } else if (i === 2) {
      ctx.fillStyle = '#6b4a2f';
      ctx.fillRect(820, 380, 300, 220);
      ctx.fillStyle = '#ffd97a';
      for (let w = 0; w < 3; w++) ctx.fillRect(860 + w * 90, 430, 54, 70);
      ctx.fillStyle = '#3d2b1a';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('KITCHEN', 880, 350);
    } else {
      ctx.fillStyle = '#2f5d2a';
      for (let t = 0; t < 6; t++) {
        const tx = 820 + t * 70;
        ctx.beginPath();
        ctx.moveTo(tx, 600);
        ctx.lineTo(tx + 35, 380);
        ctx.lineTo(tx + 70, 600);
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.fillStyle = AUTUMN.ground[i];
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 10);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 3;
    for (let p = 0; p < 14; p++) {
      const px = ((p * 110 - offset) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.moveTo(px, GROUND_Y + 46);
      ctx.lineTo(px + 40, GROUND_Y + 46);
      ctx.stroke();
    }
  }
  function drawTurkey(state, x, y, scale = 1) {
    const ducking = state.ducking;
    const legSwing = Math.sin(state.runCycle * 6) * 10;
    const onGround = state.turkeyY <= 0.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (state.invulnerable > 0 && Math.floor(state.time * 10) % 2 === 0) ctx.globalAlpha = 0.45;
    // Tail feathers, fanned behind the body.
    ctx.fillStyle = '#8d4b1f';
    for (let f = -2; f <= 2; f++) {
      ctx.save();
      ctx.rotate(f * 0.42 - Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(0, -34, 13, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c97b2d';
      ctx.beginPath();
      ctx.ellipse(0, -48, 6, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8d4b1f';
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#6b3a14';
    ctx.beginPath();
    ctx.ellipse(0, ducking ? -18 : -30, 34, ducking ? 22 : 30, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#4e2a0e';
    ctx.beginPath();
    ctx.ellipse(-6, ducking ? -16 : -28, 18, 12, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Head and neck.
    ctx.fillStyle = '#8d4b1f';
    ctx.fillRect(14, ducking ? -34 : -62, 12, ducking ? 18 : 36);
    ctx.fillStyle = '#c97b2d';
    ctx.beginPath();
    ctx.arc(22, ducking ? -40 : -68, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(34, ducking ? -42 : -70);
    ctx.lineTo(52, ducking ? -36 : -64);
    ctx.lineTo(34, ducking ? -34 : -58);
    ctx.fill();
    ctx.fillStyle = '#d23b2e';
    ctx.beginPath();
    ctx.ellipse(30, ducking ? -30 : -54, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(26, ducking ? -44 : -72, 3, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(-8 + (onGround ? legSwing : 6), 0);
    ctx.moveTo(8, -6);
    ctx.lineTo(8 + (onGround ? -legSwing : -6), 0);
    ctx.stroke();
    ctx.restore();
  }
  function drawFarmer(state) {
    const farmerX = TURKEY_X - state.gap - 84;
    if (farmerX < -140) return;
    const bob = Math.sin(state.farmerCycle * 6) * 4;
    ctx.save();
    ctx.translate(farmerX, GROUND_Y + bob);
    ctx.fillStyle = '#2b4a7a';
    ctx.fillRect(-18, -78, 36, 78);
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(0, -96, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(-26, -118, 52, 10);
    ctx.fillRect(-14, -140, 28, 24);
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-7, -98, 2.5, 0, Math.PI * 2);
    ctx.arc(7, -98, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-8, -84);
    ctx.lineTo(8, -84);
    ctx.stroke();
    ctx.strokeStyle = '#2b4a7a';
    ctx.lineWidth = 6;
    const swing = Math.sin(state.farmerCycle * 6) * 8;
    ctx.beginPath();
    ctx.moveTo(-14, -72);
    ctx.lineTo(-14 + swing, 0);
    ctx.moveTo(14, -72);
    ctx.lineTo(14 - swing, 0);
    ctx.stroke();
    // The carving knife in his raised hand.
    ctx.save();
    ctx.translate(26, -84);
    ctx.rotate(-0.6);
    ctx.fillStyle = '#c0c8d0';
    ctx.fillRect(-4, -52, 8, 44);
    ctx.fillStyle = '#3d2b1a';
    ctx.fillRect(-5, -10, 10, 16);
    ctx.restore();
    ctx.restore();
    ctx.fillStyle = '#7a1f16';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FARMER', Math.max(44, farmerX), GROUND_Y - 152);
    ctx.textAlign = 'left';
  }
  function drawObstacles(state) {
    for (const obstacle of state.obstacles) {
      if (obstacle.kind === 'fence') {
        ctx.fillStyle = '#8a5a2b';
        ctx.fillRect(obstacle.x, GROUND_Y - obstacle.h, 8, obstacle.h);
        ctx.fillRect(obstacle.x + 18, GROUND_Y - obstacle.h, 8, obstacle.h);
        ctx.fillRect(obstacle.x - 6, GROUND_Y - 66, 38, 10);
        ctx.fillRect(obstacle.x - 6, GROUND_Y - 40, 38, 10);
      } else if (obstacle.kind === 'hay') {
        ctx.fillStyle = '#d9a441';
        ctx.beginPath();
        ctx.arc(obstacle.x + 37, GROUND_Y - 44, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#a87c1e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(obstacle.x + 37, GROUND_Y - 44, 30, 0, Math.PI * 2);
        ctx.stroke();
      } else if (obstacle.kind === 'oven') {
        ctx.fillStyle = '#5d3a24';
        ctx.fillRect(obstacle.x, GROUND_Y - 112, 96, 112);
        ctx.fillStyle = '#2b1a10';
        ctx.fillRect(obstacle.x + 18, GROUND_Y - 78, 60, 78);
        const flame = Math.sin(state.time * 9 + obstacle.phase) * 8;
        ctx.fillStyle = '#ff7b1c';
        ctx.beginPath();
        ctx.moveTo(obstacle.x + 28, GROUND_Y - 78);
        ctx.quadraticCurveTo(obstacle.x + 48, GROUND_Y - 118 - flame, obstacle.x + 68, GROUND_Y - 78);
        ctx.fill();
        ctx.fillStyle = '#ffd23d';
        ctx.beginPath();
        ctx.moveTo(obstacle.x + 38, GROUND_Y - 78);
        ctx.quadraticCurveTo(obstacle.x + 48, GROUND_Y - 100 - flame, obstacle.x + 58, GROUND_Y - 78);
        ctx.fill();
        ctx.fillStyle = '#ff5a1c';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('OVEN', obstacle.x + 22, GROUND_Y - 122);
      } else if (obstacle.kind === 'knife') {
        const swing = Math.sin(state.time * 3 + obstacle.phase) * 26;
        ctx.save();
        ctx.translate(obstacle.x + 11, GROUND_Y - 190 + swing);
        ctx.rotate(Math.sin(state.time * 3 + obstacle.phase) * 0.35);
        ctx.fillStyle = '#c0c8d0';
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(10, 0);
        ctx.lineTo(0, 62);
        ctx.fill();
        ctx.fillStyle = '#d23b2e';
        ctx.fillRect(-9, 62, 18, 10);
        ctx.fillStyle = '#3d2b1a';
        ctx.fillRect(-6, 62, 12, 26);
        ctx.restore();
        ctx.strokeStyle = '#8a8f96';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(obstacle.x + 11, GROUND_Y - 260);
        ctx.lineTo(obstacle.x + 11, GROUND_Y - 190 + swing);
        ctx.stroke();
      } else if (obstacle.kind === 'puddle') {
        ctx.fillStyle = '#4a90c2';
        ctx.beginPath();
        ctx.ellipse(obstacle.x + 60, GROUND_Y - 7, 60, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7ab8e0';
        ctx.beginPath();
        ctx.ellipse(obstacle.x + 40, GROUND_Y - 8, 22, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  function drawPickups(state) {
    for (const pickup of state.pickups) {
      if (pickup.kind === 'corn') {
        ctx.fillStyle = '#f2c230';
        ctx.beginPath();
        ctx.ellipse(pickup.x, pickup.y, 13, 20, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4c7a3f';
        ctx.beginPath();
        ctx.ellipse(pickup.x - 10, pickup.y + 12, 8, 14, -0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (pickup.kind === 'pumpkin') {
        ctx.fillStyle = '#e8721c';
        ctx.beginPath();
        ctx.ellipse(pickup.x, pickup.y, 20, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4c7a3f';
        ctx.fillRect(pickup.x - 2, pickup.y - 24, 5, 10);
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(pickup.x, pickup.y, 8, 18, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd23d';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('DASH', pickup.x - 18, pickup.y - 24);
      }
    }
  }
  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(20,16,10,0.55)';
    ctx.fillRect(0, 0, VIEW_WIDTH, 64);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`SCORE ${state.score}`, 24, 42);
    ctx.fillText(`DISTANCE ${Math.floor(state.distanceM)} / ${WIN_DISTANCE_M} m`, 300, 42);
    ctx.fillText(`BEST ${Math.max(best, state.score)}`, 700, 42);
    ctx.fillStyle = '#ff5a5a';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, 3 - state.lives)), 920, 42);
    const stage = stageFor(state.distanceM);
    ctx.fillStyle = '#ffd23d';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(stage.name.toUpperCase(), 1120, 42);
    // Farmer gap meter.
    ctx.fillStyle = 'rgba(20,16,10,0.55)';
    ctx.fillRect(24, 76, 260, 26);
    ctx.fillStyle = '#ff5a5a';
    ctx.fillRect(28, 80, Math.max(0, 252 * (1 - state.gap / 170)), 18);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('FARMER CLOSING IN', 300, 96);
  }
  function panel(title, lines, accent) {
    ctx.fillStyle = 'rgba(20,14,8,0.72)';
    ctx.fillRect(290, 150, 700, 420);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.strokeRect(290, 150, 700, 420);
    ctx.fillStyle = accent;
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 640, 240);
    ctx.fillStyle = '#ffffff';
    ctx.font = '26px sans-serif';
    lines.forEach((line, i) => ctx.fillText(line, 640, 300 + i * 40));
    ctx.textAlign = 'left';
  }
  function draw(state, screen, best) {
    const scale = Math.min(canvas.width / VIEW_WIDTH, canvas.height / VIEW_HEIGHT);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawSky(state);
    drawBackdrop(state);
    drawObstacles(state);
    drawPickups(state);
    drawFarmer(state);
    drawTurkey(state, TURKEY_X, GROUND_Y - state.turkeyY);
    if (screen === SCREEN_TITLE) {
      drawHud(state, best);
      panel('TURKEY RUN', ['Escape the Feast!', 'A turkey flees Thanksgiving dinner,', 'chased by the farmer past ovens', 'and carving knives.', 'SPACE / CLICK jump · ↓ duck · SHIFT dash', 'Press SPACE or CLICK to start'], '#ffd23d');
    } else if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      drawHud(state, best);
      if (screen === SCREEN_PAUSED) {
        panel('PAUSED', ['Take a breath, turkey.', 'Press P or SPACE to keep running'], '#ffffff');
      }
    } else if (screen === SCREEN_CAUGHT) {
      drawHud(state, best);
      panel('CAUGHT!', [`The farmer got you at ${Math.floor(state.distanceM)} m.`, `Score ${state.score} · Best ${Math.max(best, state.score)}`, 'Press ENTER or CLICK to run again'], '#ff5a5a');
    } else if (screen === SCREEN_ESCAPED) {
      drawHud(state, best);
      panel('ESCAPED!', ['You outran the farmer and reached', 'the forest. Thanksgiving is cancelled!', `Score ${state.score} · Best ${Math.max(best, state.score)}`, 'Press ENTER or CLICK to run again'], '#7ee081');
    }
  }
  return { draw, resize };
}
