// Simple oscillator-based audio engine to avoid external assets

type SoundType = 'start' | 'rest' | 'finish' | 'tick';

class AudioEngine {
    private ctx: AudioContext | null = null;
    private enabled: boolean = true;

    constructor() {
        // Lazy init
    }

    private getContext() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        return this.ctx;
    }

    public setEnabled(enabled: boolean) {
        this.enabled = enabled;
    }

    public resume() {
        if (this.ctx?.state === 'suspended') {
            this.ctx.resume();
        }
    }

    public play(type: SoundType) {
        if (!this.enabled) return;
        const ctx = this.getContext();
        this.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;

        switch (type) {
            case 'start': // Increasing pitch (optimistic)
                osc.type = 'sine';
                osc.frequency.setValueAtTime(440, now);
                osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
                osc.start(now);
                osc.stop(now + 0.5);
                break;

            case 'rest': // Mellow chord
                this.playTone(330, 'sine', 0.5); // E4
                this.playTone(415, 'sine', 0.5); // G#4
                break;

            case 'tick': // Countdown tick
                this.playTone(880, 'sine', 0.1);
                break;

            case 'finish': // Fanfare-ish
                this.playTone(523.25, 'triangle', 0.2); // C5
                setTimeout(() => this.playTone(659.25, 'triangle', 0.4), 150); // E5
                setTimeout(() => this.playTone(783.99, 'triangle', 0.8), 300); // G5
                break;
        }
    }

    private playTone(freq: number, type: OscillatorType, duration: number) {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = type;
        osc.frequency.value = freq;

        const now = this.ctx.currentTime;
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.start(now);
        osc.stop(now + duration);
    }
}

export const audioEngine = new AudioEngine();
