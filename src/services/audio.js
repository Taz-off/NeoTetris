class ArcadeAudio {
  constructor() {
    this.context = null;
  }

  getContext() {
    if (typeof window === 'undefined') {
      return null;
    }

    if (!this.context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) {
        return null;
      }

      this.context = new AudioContextClass();
    }

    if (this.context.state === 'suspended') {
      this.context.resume().catch(() => {});
    }

    return this.context;
  }

  playTone(frequency, duration, type = 'square', volume = 0.03, delay = 0) {
    const context = this.getContext();

    if (!context) {
      return;
    }

    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    const startAt = context.currentTime + delay;
    const stopAt = startAt + duration;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startAt);

    gainNode.gain.setValueAtTime(0.0001, startAt);
    gainNode.gain.linearRampToValueAtTime(volume, startAt + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, stopAt);

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);

    oscillator.start(startAt);
    oscillator.stop(stopAt);
  }

  play(eventName, enabled) {
    if (!enabled) {
      return;
    }

    const patterns = {
      start: [
        [392, 0.08, 'triangle', 0.028, 0],
        [523, 0.1, 'triangle', 0.03, 0.08],
      ],
      rotate: [[660, 0.05, 'square', 0.018, 0]],
      lineClear: [
        [440, 0.07, 'triangle', 0.026, 0],
        [660, 0.07, 'triangle', 0.026, 0.05],
        [880, 0.1, 'triangle', 0.026, 0.1],
      ],
      hardDrop: [
        [220, 0.05, 'sawtooth', 0.03, 0],
        [164, 0.08, 'triangle', 0.03, 0.02],
      ],
      lock: [[330, 0.045, 'square', 0.014, 0]],
      spawn: [[550, 0.04, 'triangle', 0.014, 0]],
      pause: [[280, 0.08, 'triangle', 0.02, 0]],
      gameOver: [
        [392, 0.09, 'sawtooth', 0.03, 0],
        [293, 0.09, 'sawtooth', 0.03, 0.08],
        [196, 0.14, 'sawtooth', 0.03, 0.16],
      ],
    };

    (patterns[eventName] ?? []).forEach(([frequency, duration, type, volume, delay]) => {
      this.playTone(frequency, duration, type, volume, delay);
    });
  }
}

export const audioManager = new ArcadeAudio();
