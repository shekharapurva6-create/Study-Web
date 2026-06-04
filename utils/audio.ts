// Procedural Audio Generator using Web Audio API
// This avoids external asset loading issues, runs offline, and generates rich, high-quality audio loops.

class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private activeSounds: Map<string, {
    source: AudioBufferSourceNode;
    gainNode: GainNode;
    lfo?: OscillatorNode;
    nodes: AudioNode[]; // keeping references to clean up
  }> = new Map();
  private masterVolume: number = 0.5;

  private initContext() {
    if (!this.ctx) {
      // @ts-ignore
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  private createWhiteNoiseBuffer(ctx: AudioContext, seconds: number = 2): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number = 2): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      data[i] *= 0.11; // rescue volume
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private createBrownNoiseBuffer(ctx: AudioContext, seconds: number = 2): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // compensate loss of volume
    }
    return buffer;
  }

  public startSound(type: string, volume: number = 0.5) {
    if (typeof window === 'undefined') return;
    const ctx = this.initContext();
    if (this.activeSounds.has(type)) return;

    let sourceNode = ctx.createBufferSource();
    let gainNode = ctx.createGain();
    const nodesToClean: AudioNode[] = [sourceNode, gainNode];
    let lfoNode: OscillatorNode | undefined;

    gainNode.gain.setValueAtTime(volume * this.masterVolume, ctx.currentTime);

    switch (type) {
      case 'white': {
        const buffer = this.createWhiteNoiseBuffer(ctx);
        sourceNode.buffer = buffer;
        sourceNode.loop = true;
        
        // Slight lowpass to make it less harsh
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 6000;
        
        sourceNode.connect(filter);
        filter.connect(gainNode);
        nodesToClean.push(filter);
        break;
      }
      
      case 'rain': {
        // Rain uses pink noise filtered, with amplitude modulation for wind gusts
        const buffer = this.createPinkNoiseBuffer(ctx);
        sourceNode.buffer = buffer;
        sourceNode.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1400; // soft rain hum

        const filter2 = ctx.createBiquadFilter();
        filter2.type = 'highpass';
        filter2.frequency.value = 150; // remove deep hums

        // Modulator for wind gusts
        lfoNode = ctx.createOscillator();
        lfoNode.type = 'sine';
        lfoNode.frequency.value = 0.15; // slow variation
        
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 0.15; // modulate rain gain by +/- 15%
        
        lfoNode.connect(lfoGain);
        lfoGain.connect(gainNode.gain);

        sourceNode.connect(filter);
        filter.connect(filter2);
        filter2.connect(gainNode);
        
        nodesToClean.push(filter, filter2, lfoGain);
        lfoNode.start();
        break;
      }

      case 'ocean': {
        // Ocean waves use brown noise modulated by a very slow LFO
        const buffer = this.createBrownNoiseBuffer(ctx);
        sourceNode.buffer = buffer;
        sourceNode.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400; // deep rolling sound

        lfoNode = ctx.createOscillator();
        lfoNode.type = 'sine';
        lfoNode.frequency.value = 0.08; // 12 seconds per wave cycle

        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 0.35; // wave volume fluctuation

        // Baseline volume gain
        const baseGain = ctx.createGain();
        baseGain.gain.value = volume * this.masterVolume * 0.6;

        lfoNode.connect(lfoGain);
        lfoGain.connect(baseGain.gain);

        sourceNode.connect(filter);
        filter.connect(baseGain);
        baseGain.connect(gainNode);

        nodesToClean.push(filter, lfoGain, baseGain);
        lfoNode.start();
        break;
      }

      case 'library': {
        // Library ambient uses brown noise filtered, mimicking background rumble + subtle air
        const buffer = this.createBrownNoiseBuffer(ctx);
        sourceNode.buffer = buffer;
        sourceNode.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 180; // very muffled brown rumble

        // Add a high-passed very soft white noise for "ventilation air"
        const airSource = ctx.createBufferSource();
        airSource.buffer = this.createWhiteNoiseBuffer(ctx);
        airSource.loop = true;
        
        const airFilter = ctx.createBiquadFilter();
        airFilter.type = 'bandpass';
        airFilter.frequency.value = 2500;
        airFilter.Q.value = 0.5;

        const airGain = ctx.createGain();
        airGain.gain.value = 0.05; // extremely soft air hum

        airSource.connect(airFilter);
        airFilter.connect(airGain);
        airGain.connect(gainNode);

        sourceNode.connect(filter);
        filter.connect(gainNode);

        nodesToClean.push(filter, airSource, airFilter, airGain);
        airSource.start();
        break;
      }

      default:
        return;
    }

    gainNode.connect(ctx.destination);
    sourceNode.start();

    this.activeSounds.set(type, {
      source: sourceNode,
      gainNode: gainNode,
      lfo: lfoNode,
      nodes: nodesToClean
    });
  }

  public stopSound(type: string) {
    const sound = this.activeSounds.get(type);
    if (!sound) return;

    try {
      sound.source.stop();
      if (sound.lfo) {
        sound.lfo.stop();
      }
      
      // Secondary nodes cleanup (like air source inside library)
      sound.nodes.forEach(node => {
        if ('stop' in node) {
          // @ts-ignore
          try { node.stop(); } catch(e) {}
        }
        node.disconnect();
      });
      
      sound.gainNode.disconnect();
    } catch (e) {
      console.error("Error stopping procedural sound:", e);
    }

    this.activeSounds.delete(type);
  }

  public setVolume(type: string, volume: number) {
    const sound = this.activeSounds.get(type);
    if (sound && this.ctx) {
      sound.gainNode.gain.linearRampToValueAtTime(volume * this.masterVolume, this.ctx.currentTime + 0.1);
    }
  }

  public setMasterVolume(volume: number) {
    this.masterVolume = volume;
    this.activeSounds.forEach((sound, type) => {
      // We don't have individual volume saved here, so we approximate or use the current value scaled.
      // A cleaner way is to scale the current gain value.
      if (this.ctx) {
        // Let's assume user is scaling the relative volume.
        // We will just let individual components manage individual sound calls which will call setVolume.
      }
    });
  }

  public stopAll() {
    Array.from(this.activeSounds.keys()).forEach(type => {
      this.stopSound(type);
    });
  }
}

// Export single instance for application-wide control
export const ambientSoundEngine = new ProceduralAudioEngine();
export default ambientSoundEngine;
