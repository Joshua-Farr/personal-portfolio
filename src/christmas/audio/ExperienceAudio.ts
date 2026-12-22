export type SfxName =
  | "rattle"
  | "bow"
  | "ribbon"
  | "lid"
  | "reveal"
  | "celebrate";

const RATTLE_SOURCES = [
  "/christmas/audio/rattle-1.wav",
  "/christmas/audio/rattle-2.wav",
  "/christmas/audio/rattle-3.wav",
];

const SFX_SOURCES: Record<Exclude<SfxName, "rattle">, string> = {
  bow: "/christmas/audio/bow.wav",
  ribbon: "/christmas/audio/ribbon.wav",
  lid: "/christmas/audio/lid.wav",
  reveal: "/christmas/audio/reveal.wav",
  celebrate: "/christmas/audio/celebrate.wav",
};

const MUSIC_SRC = "/christmas/audio/sugar-plum-fairy.mp3";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export class ExperienceAudio {
  private music: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private musicVolume = 0.42;
  private sfxVolume = 0.7;
  private fadeFrame = 0;
  private lastRattleAt = 0;
  private rattleIndex = 0;

  get isMuted() {
    return this.muted;
  }

  get volume() {
    return this.musicVolume;
  }

  unlock() {
    this.unlocked = true;
    if (!this.music) {
      this.music = new Audio(MUSIC_SRC);
      this.music.loop = true;
      this.music.preload = "auto";
      this.music.volume = 0;
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.music) {
      this.music.muted = muted;
    }
  }

  setVolume(volume: number) {
    this.musicVolume = clamp(volume, 0, 1);
    if (this.music && !this.music.paused) {
      this.music.volume = this.musicVolume;
    }
  }

  async playMusic() {
    this.unlock();
    if (!this.music || this.muted) return;
    if (!this.music.paused && this.music.volume > 0.05) return;
    try {
      await this.music.play();
      this.fadeTo(this.musicVolume, 1400);
    } catch {
      // Autoplay can still fail; the experience continues without music.
    }
  }

  pauseMusic() {
    if (!this.music) return;
    this.fadeTo(0, 500, () => {
      this.music?.pause();
    });
  }

  playSfx(name: SfxName) {
    if (!this.unlocked || this.muted) return;

    if (name === "rattle") {
      const now = performance.now();
      if (now - this.lastRattleAt < 140) return;
      this.lastRattleAt = now;
      const src = RATTLE_SOURCES[this.rattleIndex % RATTLE_SOURCES.length];
      this.rattleIndex += 1;
      this.playClip(src, this.sfxVolume * 0.7);
      return;
    }

    this.playClip(SFX_SOURCES[name], this.sfxVolume);
  }

  dispose() {
    if (this.fadeFrame) cancelAnimationFrame(this.fadeFrame);
    if (this.music) {
      this.music.pause();
      this.music.src = "";
      this.music = null;
    }
  }

  private playClip(src: string, volume: number) {
    const clip = new Audio(src);
    clip.volume = volume;
    void clip.play().catch(() => undefined);
  }

  private fadeTo(target: number, duration: number, onDone?: () => void) {
    if (!this.music) return;
    if (this.fadeFrame) cancelAnimationFrame(this.fadeFrame);

    const start = this.music.volume;
    const startedAt = performance.now();

    const tick = (now: number) => {
      if (!this.music) return;
      const t = clamp((now - startedAt) / duration, 0, 1);
      this.music.volume = start + (target - start) * t;
      if (t < 1) {
        this.fadeFrame = requestAnimationFrame(tick);
      } else {
        onDone?.();
      }
    };

    this.fadeFrame = requestAnimationFrame(tick);
  }
}
