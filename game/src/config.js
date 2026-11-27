// Turkey Run: Escape the Feast — shared tuning numbers.
// One job: every magic number the world and the renderer agree on lives here,
// so difficulty, speed and the win distance can be tuned in a single place.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 230;
export const TURKEY_RADIUS = 34;
export const GRAVITY = 2600;
export const JUMP_SPEED = 980;
export const DOUBLE_JUMP_SPEED = 860;
export const DASH_SPEED = 620;
export const DASH_TIME = 0.28;
export const BASE_SPEED = 300;
export const MAX_SPEED = 560;
export const WIN_DISTANCE_M = 1000;
export const START_LIVES = 3;
export const START_GAP = 120;
export const MIN_GAP = 0;
export const MAX_GAP = 170;
export const CORN_SCORE = 50;
export const PUMPKIN_SCORE = 120;
export const DISTANCE_SCORE_PER_M = 2;
export const BEST_KEY = 'turkey-run-escape-best';
export const STEP = 1 / 60;
export const STAGE_FARM = { from: 0, to: 300, name: 'Farmyard' };
export const STAGE_BARN = { from: 300, to: 700, name: 'Barn Lane' };
export const STAGE_KITCHEN = { from: 700, to: 1000, name: 'The Kitchen' };
export const STAGE_FOREST = { from: 1000, to: Infinity, name: 'The Forest' };
export function stageFor(distanceM) {
  if (distanceM < STAGE_FARM.to) return STAGE_FARM;
  if (distanceM < STAGE_BARN.to) return STAGE_BARN;
  if (distanceM < STAGE_KITCHEN.to) return STAGE_KITCHEN;
  return STAGE_FOREST;
}
