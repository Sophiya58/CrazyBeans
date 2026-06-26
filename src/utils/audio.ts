// Web Audio API Synthesizer for Dan Sai Adventure
// Self-contained sound effects and procedural ambient background music.

let audioCtx: AudioContext | null = null;
let musicInterval: any = null;
let musicGainNode: GainNode | null = null;
let sfxGainNode: GainNode | null = null;

let isMusicPlaying = false;
let musicVolume = 0.3;
let sfxVolume = 0.5;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export const setMusicVolume = (vol: number) => {
  musicVolume = vol;
  if (musicGainNode) {
    musicGainNode.gain.value = vol;
  }
};

export const setSFXVolume = (vol: number) => {
  sfxVolume = vol;
  if (sfxGainNode) {
    sfxGainNode.gain.value = vol;
  }
};

// Play short click sound
export const playClick = () => {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.08);
    
    gain.gain.setValueAtTime(sfxVolume * 0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch (e) {
    console.warn('Audio click failed', e);
  }
};

// Play jump sound
export const playJump = () => {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
    
    gain.gain.setValueAtTime(sfxVolume * 0.6, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {
    console.warn('Audio jump failed', e);
  }
};

// Play collection sound (sparkling traditional bell chime)
export const playCollect = () => {
  try {
    const ctx = getAudioContext();
    const time = ctx.currentTime;
    
    // First chime
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, time); // A5
    osc1.frequency.exponentialRampToValueAtTime(1200, time + 0.2);
    gain1.gain.setValueAtTime(sfxVolume * 0.4, time);
    gain1.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
    
    // Second chime slightly delayed for a pleasant ring
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1320, time + 0.05); // E6
    gain2.gain.setValueAtTime(sfxVolume * 0.3, time + 0.05);
    gain2.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
    
    osc1.start(time);
    osc1.stop(time + 0.2);
    osc2.start(time + 0.05);
    osc2.stop(time + 0.25);
  } catch (e) {
    console.warn('Audio collect failed', e);
  }
};

// Play hit sound (damage/game over)
export const playHit = () => {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(40, ctx.currentTime + 0.3);
    
    gain.gain.setValueAtTime(sfxVolume * 0.8, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch (e) {
    console.warn('Audio hit failed', e);
  }
};

// Play custom dash/action sound
export const playDash = () => {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(sfxVolume * 0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch (e) {
    console.warn('Audio dash failed', e);
  }
};

// Procedural music loop - spooky/mysterious Thai-ish theme
// Uses pentatonic scale: C, D, Eb, G, Ab
const pentatonicScale = [130.81, 146.83, 155.56, 196.00, 207.65, 261.63, 293.66, 311.13, 392.00, 415.30];

let step = 0;
export const startMusic = () => {
  if (isMusicPlaying) return;
  try {
    const ctx = getAudioContext();
    isMusicPlaying = true;
    
    musicGainNode = ctx.createGain();
    musicGainNode.gain.value = musicVolume;
    musicGainNode.connect(ctx.destination);
    
    let nextNoteTime = ctx.currentTime;
    const tempo = 120; // BPM
    const stepDuration = 60 / tempo / 2; // 8th notes
    
    const bassSequence = [0, 2, 3, 2, 0, 4, 3, 4];
    const leadSequence = [
      [5, 8, 9], // step 0
      [],        // step 1
      [7, 5],    // step 2
      [8],       // step 3
      [6, 9],    // step 4
      [],        // step 5
      [5, 7, 8], // step 6
      [9]        // step 7
    ];

    const playStep = () => {
      if (!isMusicPlaying || !musicGainNode) return;
      
      const currentTime = ctx.currentTime;
      
      // Keep scheduling notes slightly ahead
      while (nextNoteTime < currentTime + 0.1) {
        const currentStep = step % 8;
        
        // 1. Play deep bass note on beats 0 and 4
        if (currentStep === 0 || currentStep === 4) {
          const bassOsc = ctx.createOscillator();
          const bassGain = ctx.createGain();
          bassOsc.connect(bassGain);
          bassGain.connect(musicGainNode);
          
          bassOsc.type = 'triangle';
          const bassIndex = bassSequence[Math.floor(step / 2) % bassSequence.length];
          const freq = pentatonicScale[bassIndex] / 2; // drop an octave
          bassOsc.frequency.setValueAtTime(freq, nextNoteTime);
          
          bassGain.gain.setValueAtTime(0.35, nextNoteTime);
          bassGain.gain.exponentialRampToValueAtTime(0.001, nextNoteTime + stepDuration * 3.5);
          
          bassOsc.start(nextNoteTime);
          bassOsc.stop(nextNoteTime + stepDuration * 3.5);
        }
        
        // 2. Play mystical ambient melody notes
        const leadNotes = leadSequence[currentStep];
        if (leadNotes.length > 0 && Math.random() > 0.1) {
          leadNotes.forEach((noteIndex, idx) => {
            const leadOsc = ctx.createOscillator();
            const leadGain = ctx.createGain();
            leadOsc.connect(leadGain);
            leadGain.connect(musicGainNode);
            
            leadOsc.type = 'sine';
            const freq = pentatonicScale[noteIndex];
            // Add tiny pitch offset for chorus-like effect
            leadOsc.frequency.setValueAtTime(freq + (idx * 2), nextNoteTime);
            
            leadGain.gain.setValueAtTime(0.06, nextNoteTime);
            leadGain.gain.exponentialRampToValueAtTime(0.001, nextNoteTime + stepDuration * 2);
            
            leadOsc.start(nextNoteTime);
            leadOsc.stop(nextNoteTime + stepDuration * 2);
          });
        }
        
        // 3. Play a soft percussive noise on upbeats for rhythmic feel
        if (currentStep % 2 === 1) {
          const tickOsc = ctx.createOscillator();
          const tickGain = ctx.createGain();
          tickOsc.connect(tickGain);
          tickGain.connect(musicGainNode);
          
          tickOsc.type = 'sine';
          tickOsc.frequency.setValueAtTime(10000, nextNoteTime); // very high
          
          tickGain.gain.setValueAtTime(0.004, nextNoteTime);
          tickGain.gain.exponentialRampToValueAtTime(0.0001, nextNoteTime + 0.02);
          
          tickOsc.start(nextNoteTime);
          tickOsc.stop(nextNoteTime + 0.025);
        }
        
        step++;
        nextNoteTime += stepDuration;
      }
      
      musicInterval = setTimeout(playStep, 25);
    };
    
    playStep();
  } catch (e) {
    console.warn('Audio loop failed to start', e);
  }
};

export const stopMusic = () => {
  isMusicPlaying = false;
  if (musicInterval) {
    clearTimeout(musicInterval);
    musicInterval = null;
  }
  if (musicGainNode) {
    try {
      musicGainNode.disconnect();
    } catch (_) {}
    musicGainNode = null;
  }
};
