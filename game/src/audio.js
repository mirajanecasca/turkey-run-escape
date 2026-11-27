// Turkey Run: Escape the Feast — tiny synthesised sound effects.
// One job: every sound the game makes, built with the Web Audio API only.
// No audio files are loaded, so the game stays fully offline and static.
export function createSound() {
  let context = null;
  let muted = false;
  function ensureContext() {
    if (!context) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = null;
      }
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }
  function tone(freqStart, freqEnd, duration, type, volume, delay = 0) {
    if (muted) return;
    const audio = ensureContext();
    if (!audio) return;
    const startAt = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freqStart, startAt);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startAt + duration);
    gain.gain.setValueAtTime(volume, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);
  }
  function jump() {
    tone(280, 620, 0.16, 'sine', 0.12);
  }
  function dash() {
    tone(900, 300, 0.14, 'sawtooth', 0.06);
  }
  function collect() {
    tone(660, 660, 0.07, 'triangle', 0.12);
    tone(990, 990, 0.1, 'triangle', 0.12, 0.07);
  }
  function hit() {
    tone(220, 70, 0.25, 'square', 0.14);
  }
  function gobble() {
    tone(180, 120, 0.09, 'square', 0.08);
    tone(150, 100, 0.09, 'square', 0.08, 0.1);
  }
  function caught() {
    tone(320, 60, 0.7, 'sawtooth', 0.14);
    tone(160, 50, 0.7, 'square', 0.08, 0.15);
  }
  function escaped() {
    [523, 659, 784, 1047].forEach((freq, i) => tone(freq, freq, 0.18, 'triangle', 0.12, i * 0.13));
  }
  function toggleMute() {
    muted = !muted;
    return muted;
  }
  function isMuted() {
    return muted;
  }
  return { jump, dash, collect, hit, gobble, caught, escaped, toggleMute, isMuted };
}
