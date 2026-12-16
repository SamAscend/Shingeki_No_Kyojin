type AmbientMusic = {
  setVolume: (volume: number) => void;
  start: () => void;
  stop: () => void;
};

const melody = [293.66, 349.23, 440, 523.25, 440, 349.23, 293.66, 261.63];
const chords = [
  [146.83, 174.61, 220],
  [116.54, 146.83, 174.61],
  [174.61, 220, 261.63],
  [130.81, 164.81, 196],
];

let music: AmbientMusic | null = null;
let volume = 0.35;

function createAmbientMusic(): AmbientMusic | null {
  if (typeof window === "undefined" || !window.AudioContext) {
    console.warn("Background music is unavailable because Web Audio is unsupported.");
    return null;
  }

  const context = new window.AudioContext();
  const master = context.createGain();
  const filter = context.createBiquadFilter();
  const delay = context.createDelay(3);
  const feedback = context.createGain();
  const wet = context.createGain();
  const pads: OscillatorNode[] = [];
  const padGains: GainNode[] = [];
  let melodyTimer: number | null = null;
  let chordTimer: number | null = null;
  let melodyIndex = 0;
  let chordIndex = 0;
  let isPlaying = false;
  let suspendTimer: number | null = null;

  master.gain.value = 0;
  filter.type = "lowpass";
  filter.frequency.value = 1500;
  delay.delayTime.value = 1.35;
  feedback.gain.value = 0.22;
  wet.gain.value = 0.2;

  filter.connect(master);
  filter.connect(delay);
  delay.connect(wet);
  wet.connect(master);
  delay.connect(feedback);
  feedback.connect(delay);
  master.connect(context.destination);

  chords[0].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = index === 1 ? "sine" : "triangle";
    oscillator.frequency.value = frequency;
    gain.gain.value = index === 0 ? 0.035 : 0.022;
    oscillator.connect(gain);
    gain.connect(filter);
    oscillator.start();
    pads.push(oscillator);
    padGains.push(gain);
  });

  function playNote() {
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = melody[melodyIndex % melody.length];
    melodyIndex += 1;
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(0.055, now + 0.5);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 3.1);
    oscillator.connect(envelope);
    envelope.connect(filter);
    oscillator.start(now);
    oscillator.stop(now + 3.2);
  }

  function updateChord() {
    chordIndex = (chordIndex + 1) % chords.length;
    const now = context.currentTime;
    chords[chordIndex].forEach((frequency, index) => {
      pads[index].frequency.setTargetAtTime(frequency, now, 1.4);
      padGains[index].gain.setTargetAtTime(
        index === 0 ? 0.035 : 0.022,
        now,
        1.4,
      );
    });
  }

  return {
    setVolume(nextVolume) {
      volume = Math.max(0, Math.min(1, nextVolume));
      master.gain.setTargetAtTime(volume * 0.4, context.currentTime, 0.18);
    },
    start() {
      if (suspendTimer !== null) {
        window.clearTimeout(suspendTimer);
        suspendTimer = null;
      }
      this.setVolume(volume);
      void context.resume().catch((error: unknown) => {
        console.error("Could not resume background music audio.", error);
      });
      if (isPlaying) return;
      isPlaying = true;
      playNote();
      melodyTimer = window.setInterval(playNote, 3200);
      chordTimer = window.setInterval(updateChord, 12800);
    },
    stop() {
      if (!isPlaying) return;
      isPlaying = false;
      if (melodyTimer !== null) window.clearInterval(melodyTimer);
      if (chordTimer !== null) window.clearInterval(chordTimer);
      melodyTimer = null;
      chordTimer = null;
      master.gain.setTargetAtTime(0, context.currentTime, 0.35);
      suspendTimer = window.setTimeout(() => {
        void context.suspend().catch((error: unknown) => {
          console.error("Could not suspend background music audio.", error);
        });
        suspendTimer = null;
      }, 1600);
    },
  };
}

export function setBackgroundMusicVolume(nextVolume: number) {
  volume = Math.max(0, Math.min(1, nextVolume));
  music?.setVolume(volume);
}

export function startBackgroundMusic(initialVolume: number) {
  setBackgroundMusicVolume(initialVolume);
  music ??= createAmbientMusic();
  music?.start();
}

export function stopBackgroundMusic() {
  music?.stop();
}
