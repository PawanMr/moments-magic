"use client";

export type MusicTrackId =
  | "champagne-waltz"
  | "ivory-serenade"
  | "candlelight-nocturne"
  | "starlight-lullaby"
  | "none";

const TRACK_NOTES: Record<Exclude<MusicTrackId, "none">, number[]> = {
  "champagne-waltz": [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46],
  "ivory-serenade": [440.0, 554.37, 659.25, 880.0, 659.25, 554.37, 493.88, 659.25],
  "candlelight-nocturne": [392.0, 493.88, 587.33, 739.99, 587.33, 493.88, 440.0, 523.25],
  "starlight-lullaby": [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0],
};

class AmbientMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private playing = false;
  private volume = 0.7;
  private muted = false;

  private syncMasterGain() {
    if (!this.masterGain || !this.ctx) return;
    const target = this.muted ? 0 : this.volume;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.syncMasterGain();
  }

  getVolume() {
    return this.volume;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.syncMasterGain();
  }

  isMuted() {
    return this.muted;
  }

  isPlaying() {
    return this.playing;
  }

  start(track: MusicTrackId) {
    if (track === "none") return;
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
    }
    this.syncMasterGain();
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    this.stopTimer();
    this.playing = true;
    const notes = TRACK_NOTES[track] || TRACK_NOTES["ivory-serenade"];

    const playNext = () => {
      if (!this.playing || !this.ctx || !this.masterGain) return;
      const freq = notes[this.step % notes.length];
      this.step += 1;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.06, this.ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.35);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 1.4);
    };

    playNext();
    this.timer = window.setInterval(playNext, 850);
  }

  private stopTimer() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  stop() {
    this.playing = false;
    this.stopTimer();
  }
}

export const ambientPlayer = new AmbientMusicPlayer();
