// Turkey Run: Escape the Feast — keyboard and mouse input.
// One job: turn raw key presses and pointer taps into the few actions the
// game understands, and remember a held direction for steering the turkey.
export const ACTION_JUMP = 1;
export const ACTION_DUCK = 2;
export const ACTION_DASH = 4;
export const ACTION_CONFIRM = 8;
export const ACTION_PAUSE = 16;
export const ACTION_MUTE = 32;

export function createInput(canvas) {
  let actions = 0;
  let duckHeld = false;
  let jumpQueued = false;
  let dashQueued = false;
  let confirmQueued = false;
  let pauseQueued = false;
  let muteQueued = false;

  function queueJump() {
    jumpQueued = true;
  }
  function onKeyDown(event) {
    if (event.repeat) return;
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        event.preventDefault();
        queueJump();
        break;
      case 'ArrowDown':
      case 'KeyS':
        event.preventDefault();
        duckHeld = true;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
      case 'KeyX':
        dashQueued = true;
        break;
      case 'Enter':
        confirmQueued = true;
        break;
      case 'KeyP':
      case 'Escape':
        pauseQueued = true;
        break;
      case 'KeyM':
        muteQueued = true;
        break;
      default:
        break;
    }
  }
  function onKeyUp(event) {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') duckHeld = false;
  }
  function onPointerDown(event) {
    event.preventDefault();
    queueJump();
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  function takeActions() {
    actions = 0;
    if (jumpQueued) actions |= ACTION_JUMP;
    if (dashQueued) actions |= ACTION_DASH;
    if (confirmQueued) actions |= ACTION_CONFIRM;
    if (pauseQueued) actions |= ACTION_PAUSE;
    if (muteQueued) actions |= ACTION_MUTE;
    if (duckHeld) actions |= ACTION_DUCK;
    jumpQueued = false;
    dashQueued = false;
    confirmQueued = false;
    pauseQueued = false;
    muteQueued = false;
    return actions;
  }
  function ducking() {
    return duckHeld;
  }
  return { takeActions, ducking };
}
