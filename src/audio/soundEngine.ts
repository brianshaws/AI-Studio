// 100% procedural Web Audio API sound effects + browser Speech Synthesis phonics (zero external files)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private lastSpokenAt = 0;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech cancellation errors on restricted devices
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public speak(text: string, priority: 'normal' | 'high' = 'normal'): void {
    if (!this.enabled || typeof window === 'undefined') return;
    if (!('speechSynthesis' in window)) return;

    const now = Date.now();
    if (priority === 'normal' && now - this.lastSpokenAt < 280) return;
    this.lastSpokenAt = now;

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.94;
      utter.pitch = 1.18;
      utter.volume = 0.9;
      window.speechSynthesis.speak(utter);
    } catch {
      // Gracefully ignore if browser speech synthesis is unavailable
    }
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    slideToFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, slideToFreq),
        now + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSelect(): void {
    this.playTone(580, 0.08, 'sine', 0.14, 0, 740);
  }

  public playSwap(): void {
    this.playTone(360, 0.11, 'triangle', 0.12, 0, 520);
  }

  public playInvalid(): void {
    this.playTone(280, 0.12, 'sine', 0.12, 0, 210);
    this.playTone(210, 0.13, 'sine', 0.1, 0.08, 175);
  }

  public playMatch(comboLevel: number): void {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const baseIdx = Math.min(scale.length - 3, Math.max(0, comboLevel - 1));
    this.playTone(scale[baseIdx], 0.18, 'triangle', 0.16, 0);
    this.playTone(scale[baseIdx + 1], 0.18, 'triangle', 0.15, 0.055);
    this.playTone(scale[baseIdx + 2], 0.24, 'sine', 0.16, 0.11);
  }

  public playTargetBonus(): void {
    const notes = [659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.playTone(f, 0.22, 'triangle', 0.15, i * 0.05);
    });
  }

  public playCoin(): void {
    this.playTone(1318.5, 0.09, 'sine', 0.11, 0);
    this.playTone(1760.0, 0.18, 'sine', 0.12, 0.055);
  }

  public playBuy(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.22, 'triangle', 0.14, i * 0.055);
    });
  }

  public playEquip(): void {
    this.playTone(659.25, 0.11, 'sine', 0.13, 0);
    this.playTone(987.77, 0.18, 'triangle', 0.14, 0.06);
  }

  public playHint(): void {
    this.playTone(880, 0.14, 'sine', 0.1, 0, 1046.5);
  }
}

export const soundEngine = new SoundEngine();
