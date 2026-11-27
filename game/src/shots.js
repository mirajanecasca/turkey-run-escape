// Turkey Run: Escape the Feast — staged scenes for the screenshots.
// One job: put the world into a fixed, good-looking pose for each shot
// name (?shot=start|play|end), so the screenshots are real renders of
// the game and read at a glance.
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name === 'start') {
    state.distanceM = 12;
    state.score = 0;
    state.gap = 120;
    state.obstacles = [
      { kind: 'fence', x: 900, w: 26, h: 72, phase: 0, passed: false },
      { kind: 'hay', x: 1080, w: 74, h: 88, phase: 0, passed: false },
    ];
    state.pickups = [
      { kind: 'corn', x: 620, y: 420, taken: false },
      { kind: 'corn', x: 700, y: 380, taken: false },
      { kind: 'pumpkin', x: 780, y: 460, taken: false },
    ];
    return { screen: 'title', best: 1250 };
  }
  if (name === 'end') {
    state.distanceM = 1000;
    state.score = 2840;
    state.lives = 2;
    state.gap = 150;
    state.escaped = true;
    state.obstacles = [];
    state.pickups = [];
    return { screen: 'escaped', best: 2840 };
  }
  // play: mid-run in the kitchen stage, hazards and pickups on screen.
  state.distanceM = 742;
  state.score = 1610;
  state.lives = 2;
  state.gap = 88;
  state.turkeyY = 120;
  state.turkeyVy = 0;
  state.runCycle = 1.2;
  state.obstacles = [
    { kind: 'oven', x: 760, w: 96, h: 112, phase: 0.6, passed: false },
    { kind: 'knife', x: 1020, w: 22, h: 92, phase: 1.1, passed: false },
    { kind: 'fence', x: 1180, w: 26, h: 72, phase: 0, passed: false },
  ];
  state.pickups = [
    { kind: 'corn', x: 560, y: 400, taken: false },
    { kind: 'corn', x: 640, y: 360, taken: false },
    { kind: 'feather', x: 880, y: 420, taken: false },
  ];
  return { screen: 'play', best: 2840 };
}
