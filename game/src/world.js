// Turkey Run: Escape the Feast — the game world: physics, the farmer's
// chase, hazards, pickups and the win/lose rules. One job: advance the run
// one fixed step at a time and report what happened, drawing nothing.
import {
  BASE_SPEED, CORN_SCORE, DASH_SPEED, DASH_TIME, DOUBLE_JUMP_SPEED,
  GRAVITY, GROUND_Y, JUMP_SPEED, MAX_GAP, MAX_SPEED, MIN_GAP, PUMPKIN_SCORE,
  START_GAP, START_LIVES, STEP, TURKEY_X, VIEW_WIDTH, WIN_DISTANCE_M,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_COLLECT = 8;
export const EVENT_JUMP = 16;
export const EVENT_DASH = 32;

export function createWorld(random) {
  const state = {
    distanceM: 0,
    score: 0,
    bonus: 0,
    lives: START_LIVES,
    gap: START_GAP,
    speed: BASE_SPEED,
    turkeyY: 0,
    turkeyVy: 0,
    jumpsUsed: 0,
    ducking: false,
    dashTime: 0,
    invulnerable: 0,
    runCycle: 0,
    farmerCycle: 0,
    time: 0,
    over: false,
    escaped: false,
    obstacles: [],
    pickups: [],
    spawnIn: 1.1,
    pickupIn: 0.6,
    slowTime: 0,
  };

  function reset() {
    state.distanceM = 0;
    state.score = 0;
    state.bonus = 0;
    state.lives = START_LIVES;
    state.gap = START_GAP;
    state.speed = BASE_SPEED;
    state.turkeyY = 0;
    state.turkeyVy = 0;
    state.jumpsUsed = 0;
    state.ducking = false;
    state.dashTime = 0;
    state.invulnerable = 0;
    state.runCycle = 0;
    state.farmerCycle = 0;
    state.time = 0;
    state.over = false;
    state.escaped = false;
    state.obstacles = [];
    state.pickups = [];
    state.spawnIn = 1.1;
    state.pickupIn = 0.6;
    state.slowTime = 0;
  }

  function turkeyBox() {
    const height = state.ducking ? 34 : 62;
    const width = 56;
    return {
      x: TURKEY_X - width / 2,
      y: GROUND_Y - state.turkeyY - height,
      w: width,
      h: height,
    };
  }
  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  function obstacleBox(obstacle) {
    if (obstacle.kind === 'knife') {
      const swing = Math.sin(state.time * 3 + obstacle.phase) * 26;
      return { x: obstacle.x, y: GROUND_Y - 190 + swing, w: 22, h: 92 };
    }
    if (obstacle.kind === 'puddle') {
      return { x: obstacle.x, y: GROUND_Y - 14, w: 120, h: 14 };
    }
    return { x: obstacle.x, y: GROUND_Y - obstacle.h, w: obstacle.w, h: obstacle.h };
  }

  function spawnObstacle() {
    const stage = state.distanceM;
    const kinds = ['fence', 'hay', 'knife'];
    if (stage > 150) kinds.push('puddle');
    if (stage > 320) kinds.push('oven');
    if (stage > 550) kinds.push('oven', 'knife');
    const kind = random.pick(kinds);
    const base = { kind, x: VIEW_WIDTH + 90, phase: random.range(0, 6.28), passed: false };
    if (kind === 'fence') Object.assign(base, { w: 26, h: 72 });
    if (kind === 'hay') Object.assign(base, { w: 74, h: 88 });
    if (kind === 'oven') Object.assign(base, { w: 96, h: 112 });
    if (kind === 'knife') Object.assign(base, { w: 22, h: 92 });
    if (kind === 'puddle') Object.assign(base, { w: 120, h: 14 });
    state.obstacles.push(base);
    state.spawnIn = random.range(0.85, 1.5) * (BASE_SPEED / state.speed);
  }
  function spawnPickup() {
    const kind = random.chance(0.18) ? 'pumpkin' : random.chance(0.12) ? 'feather' : 'corn';
    const height = kind === 'corn' ? random.range(90, 210) : random.range(70, 150);
    state.pickups.push({ kind, x: VIEW_WIDTH + 60, y: GROUND_Y - height, taken: false });
    state.pickupIn = random.range(0.7, 1.6);
  }

  function step(dt, input, idle) {
    let events = 0;
    state.time += dt;
    if (idle) {
      state.runCycle += dt * 6;
      state.farmerCycle += dt * 6;
      return events;
    }
    if (state.over || state.escaped) return events;

    // Speed grows with distance; a dash adds a burst, a puddle slows the run.
    const targetSpeed = Math.min(MAX_SPEED, BASE_SPEED + state.distanceM * 0.22);
    state.speed = state.slowTime > 0 ? targetSpeed * 0.55 : targetSpeed;
    if (state.dashTime > 0) state.speed += DASH_SPEED;
    state.distanceM += (state.speed * dt) / 25;
    state.score = Math.floor(state.distanceM * 2) + state.bonus;
    state.runCycle += dt * (state.speed / 28);
    state.farmerCycle += dt * (state.speed / 24);
    if (state.invulnerable > 0) state.invulnerable -= dt;
    if (state.dashTime > 0) state.dashTime -= dt;
    if (state.slowTime > 0) state.slowTime -= dt;
    state.gap = Math.min(MAX_GAP, state.gap + dt * 2.5);

    state.ducking = Boolean(input.duck);
    if (input.jump) {
      if (state.turkeyY <= 0.5 && state.jumpsUsed === 0) {
        state.turkeyVy = JUMP_SPEED;
        state.jumpsUsed = 1;
        events |= EVENT_JUMP;
      } else if (state.turkeyY > 0.5 && state.jumpsUsed === 1) {
        state.turkeyVy = DOUBLE_JUMP_SPEED;
        state.jumpsUsed = 2;
        events |= EVENT_JUMP;
      }
    }
    if (input.dash && state.dashTime <= 0) {
      state.dashTime = DASH_TIME;
      state.gap = Math.min(MAX_GAP, state.gap + 8);
      events |= EVENT_DASH;
    }
    state.turkeyVy -= GRAVITY * dt;
    state.turkeyY += state.turkeyVy * dt;
    if (state.turkeyY <= 0) {
      state.turkeyY = 0;
      state.turkeyVy = 0;
      state.jumpsUsed = 0;
    }

    state.spawnIn -= dt;
    if (state.spawnIn <= 0) spawnObstacle();
    state.pickupIn -= dt;
    if (state.pickupIn <= 0) spawnPickup();

    const move = state.speed * dt;
    for (const obstacle of state.obstacles) obstacle.x -= move;
    for (const pickup of state.pickups) pickup.x -= move;
    state.obstacles = state.obstacles.filter((o) => o.x > -160);
    state.pickups = state.pickups.filter((p) => p.x > -60);

    const box = turkeyBox();
    for (const obstacle of state.obstacles) {
      if (obstacle.passed || obstacle.x + obstacle.w < TURKEY_X - 40) {
        if (!obstacle.passed && obstacle.x + obstacle.w < TURKEY_X - 40) obstacle.passed = true;
        continue;
      }
      if (state.invulnerable > 0 || state.dashTime > 0) continue;
      if (obstacle.kind === 'puddle') {
        if (overlaps(box, obstacleBox(obstacle))) {
          state.slowTime = 0.7;
          state.gap = Math.max(MIN_GAP, state.gap - 10);
          obstacle.passed = true;
        }
        continue;
      }
      if (overlaps(box, obstacleBox(obstacle))) {
        obstacle.passed = true;
        state.lives -= 1;
        state.invulnerable = 1.4;
        state.gap = Math.max(MIN_GAP, state.gap - 38);
        events |= EVENT_HIT;
        if (state.lives <= 0 || state.gap <= MIN_GAP) {
          state.over = true;
          events |= EVENT_OVER;
        }
      }
    }
    for (const pickup of state.pickups) {
      if (pickup.taken) continue;
      const pickupBox = { x: pickup.x - 18, y: pickup.y - 18, w: 36, h: 36 };
      if (overlaps(box, pickupBox)) {
        pickup.taken = true;
        events |= EVENT_COLLECT;
        if (pickup.kind === 'corn') {
          state.bonus += CORN_SCORE;
          state.gap = Math.min(MAX_GAP, state.gap + 6);
        } else if (pickup.kind === 'pumpkin') {
          state.bonus += PUMPKIN_SCORE;
          state.lives = Math.min(START_LIVES, state.lives + 1);
        } else {
          state.dashTime = DASH_TIME;
          state.gap = Math.min(MAX_GAP, state.gap + 10);
        }
      }
    }
    state.pickups = state.pickups.filter((p) => !p.taken);

    if (state.distanceM >= WIN_DISTANCE_M && !state.escaped) {
      state.escaped = true;
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  return { state, reset, step, turkeyBox };
}
