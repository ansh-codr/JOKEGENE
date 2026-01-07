// Web Audio API-based sound effects generator
// No external dependencies needed!

class SoundEffects {
  private audioContext: AudioContext | null = null;

  private getContext(): AudioContext {
    if (!this.audioContext) {
      const WebkitAudioContext = (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      this.audioContext = new (window.AudioContext || WebkitAudioContext)();
    }
    return this.audioContext;
  }

  // Drum roll effect - rapid snare hits building up
  async playDrumRoll(duration: number = 1.5): Promise<void> {
    const ctx = this.getContext();
    const now = ctx.currentTime;
    
    // Number of hits increases over time for building effect
    const totalHits = 40;
    
    for (let i = 0; i < totalHits; i++) {
      const progress = i / totalHits;
      const time = now + (progress * progress * duration); // Exponential timing for acceleration
      
      // Create noise burst for each hit
      const bufferSize = ctx.sampleRate * 0.05;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let j = 0; j < bufferSize; j++) {
        data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.3));
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      
      // Filter to make it snare-like
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1000 + (progress * 2000);
      
      const gain = ctx.createGain();
      gain.gain.value = 0.15 + (progress * 0.2); // Volume increases
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      noise.start(time);
      noise.stop(time + 0.05);
    }
  }

  // Rimshot effect - snare + kick combo
  async playRimshot(): Promise<void> {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    // === SNARE (noise burst) ===
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    
    for (let i = 0; i < noiseBuffer.length; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.03));
    }
    
    const snareNoise = ctx.createBufferSource();
    snareNoise.buffer = noiseBuffer;
    
    const snareFilter = ctx.createBiquadFilter();
    snareFilter.type = 'bandpass';
    snareFilter.frequency.value = 3000;
    snareFilter.Q.value = 1;
    
    const snareGain = ctx.createGain();
    snareGain.gain.value = 0.4;
    
    snareNoise.connect(snareFilter);
    snareFilter.connect(snareGain);
    snareGain.connect(ctx.destination);
    
    snareNoise.start(now);
    snareNoise.stop(now + 0.15);

    // === KICK (low frequency oscillator) ===
    const kick = ctx.createOscillator();
    kick.type = 'sine';
    kick.frequency.setValueAtTime(150, now);
    kick.frequency.exponentialRampToValueAtTime(50, now + 0.1);
    
    const kickGain = ctx.createGain();
    kickGain.gain.setValueAtTime(0.6, now);
    kickGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    
    kick.connect(kickGain);
    kickGain.connect(ctx.destination);
    
    kick.start(now);
    kick.stop(now + 0.15);

    // === HIGH HAT (cymbal accent) ===
    const hihatBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const hihatData = hihatBuffer.getChannelData(0);
    
    for (let i = 0; i < hihatBuffer.length; i++) {
      hihatData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.02));
    }
    
    const hihat = ctx.createBufferSource();
    hihat.buffer = hihatBuffer;
    
    const hihatFilter = ctx.createBiquadFilter();
    hihatFilter.type = 'highpass';
    hihatFilter.frequency.value = 7000;
    
    const hihatGain = ctx.createGain();
    hihatGain.gain.value = 0.25;
    
    hihat.connect(hihatFilter);
    hihatFilter.connect(hihatGain);
    hihatGain.connect(ctx.destination);
    
    hihat.start(now + 0.02);
    hihat.stop(now + 0.12);
  }

  // Click sound for buttons
  async playClick(): Promise<void> {
    const ctx = this.getContext();
    const now = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.05);
  }

  // Success/upvote sound
  async playUpvote(): Promise<void> {
    const ctx = this.getContext();
    const now = ctx.currentTime;
    
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 - happy chord arpeggio
    
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.15, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.2);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.2);
    });
  }

  // Downvote sound
  async playDownvote(): Promise<void> {
    const ctx = this.getContext();
    const now = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.15);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.15);
  }

  // Slot machine spinning sound
  async playSlotMachine(): Promise<void> {
    const ctx = this.getContext();
    const now = ctx.currentTime;
    
    const spinDuration = 2;
    const initialInterval = 0.03;
    const finalInterval = 0.15;
    
    let time = 0;
    let interval = initialInterval;
    
    while (time < spinDuration) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'square';
      osc.frequency.setValueAtTime(800 + Math.random() * 400, now + time);
      
      gain.gain.setValueAtTime(0.08, now + time);
      gain.gain.exponentialRampToValueAtTime(0.001, now + time + 0.02);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now + time);
      osc.stop(now + time + 0.02);
      
      time += interval;
      interval = initialInterval + (finalInterval - initialInterval) * (time / spinDuration);
    }
  }

  // Jackpot celebration sound
  async playJackpot(): Promise<void> {
    const ctx = this.getContext();
    const now = ctx.currentTime;
    
    const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
    
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.15, now + i * 0.1 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.3);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.3);
    });
  }
}

export const soundEffects = new SoundEffects();
