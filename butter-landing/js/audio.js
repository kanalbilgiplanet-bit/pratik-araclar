/* ============================================================================
 * BUTTER LANDING — 5-Layer Procedural Jet Audio, GPWS & Live ATC Tower Radio
 * Includes iOS Safari & Android Chrome Web Audio gesture unlock!
 * ============================================================================ */

import { I18N } from './config.js';

let audioCtx = null;
let engineGain = null;
let nodes = null;
let atcHideTimer = null;

export function initAudio(muted = false) {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      engineGain = audioCtx.createGain();
      engineGain.gain.value = 0.0001;
      engineGain.connect(audioCtx.destination);

      // 1. Sub-bass jet exhaust rumble
      const rumbleOsc = audioCtx.createOscillator();
      rumbleOsc.type = 'sawtooth';
      rumbleOsc.frequency.value = 52;
      const rumbleFilter = audioCtx.createBiquadFilter();
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.value = 140;
      const rumbleGain = audioCtx.createGain();
      rumbleGain.gain.value = 0.22;
      rumbleOsc.connect(rumbleFilter).connect(rumbleGain).connect(engineGain);
      rumbleOsc.start();

      // 2. N1 Turbofan whine
      const fanOsc = audioCtx.createOscillator();
      fanOsc.type = 'triangle';
      fanOsc.frequency.value = 165;
      const fanGain = audioCtx.createGain();
      fanGain.gain.value = 0.08;
      fanOsc.connect(fanGain).connect(engineGain);
      fanOsc.start();

      // 3. High-pressure N2 turbine harmonic
      const turbineOsc = audioCtx.createOscillator();
      turbineOsc.type = 'sine';
      turbineOsc.frequency.value = 460;
      const turbineGain = audioCtx.createGain();
      turbineGain.gain.value = 0.03;
      turbineOsc.connect(turbineGain).connect(engineGain);
      turbineOsc.start();

      // 4. White-noise jet blast + cabin airflow
      const bufSize = audioCtx.sampleRate * 2;
      const noiseBuf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

      const jetNoise = audioCtx.createBufferSource();
      jetNoise.buffer = noiseBuf;
      jetNoise.loop = true;
      const jetFilter = audioCtx.createBiquadFilter();
      jetFilter.type = 'bandpass';
      jetFilter.frequency.value = 420;
      jetFilter.Q.value = 0.8;
      const jetNoiseGain = audioCtx.createGain();
      jetNoiseGain.gain.value = 0.14;
      jetNoise.connect(jetFilter).connect(jetNoiseGain).connect(engineGain);
      jetNoise.start();

      // 5. Aerodynamic wind hiss
      const windNoise = audioCtx.createBufferSource();
      windNoise.buffer = noiseBuf;
      windNoise.loop = true;
      const windFilter = audioCtx.createBiquadFilter();
      windFilter.type = 'highpass';
      windFilter.frequency.value = 950;
      const windGain = audioCtx.createGain();
      windGain.gain.value = 0.02;
      windNoise.connect(windFilter).connect(windGain).connect(engineGain);
      windNoise.start();

      nodes = { rumbleOsc, rumbleFilter, fanOsc, fanGain, turbineOsc, turbineGain, jetFilter, jetNoiseGain, windGain };
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    if (engineGain) {
      engineGain.gain.setTargetAtTime(muted ? 0.0001 : 0.48, audioCtx.currentTime, 0.2);
    }
  } catch (e) {
    // Audio optional if blocked by browser policy
  }
}

export function setEngineMuted(muted) {
  if (!audioCtx || !engineGain) return;
  engineGain.gain.setTargetAtTime(muted ? 0.0001 : 0.48, audioCtx.currentTime, 0.12);
}

export function silenceEngine() {
  if (!audioCtx || !engineGain) return;
  engineGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.12);
}

export function updateEngineAudio(n1, speedMs, muted) {
  if (!audioCtx || !nodes || muted) return;
  const now = audioCtx.currentTime;
  const spdNorm = Math.min(1, speedMs / 135);
  nodes.rumbleOsc.frequency.setTargetAtTime(44 + n1 * 72, now, 0.08);
  nodes.rumbleFilter.frequency.setTargetAtTime(110 + n1 * 260, now, 0.08);
  nodes.fanOsc.frequency.setTargetAtTime(140 + n1 * 380, now, 0.08);
  nodes.fanGain.gain.setTargetAtTime(0.04 + n1 * 0.10, now, 0.08);
  nodes.turbineOsc.frequency.setTargetAtTime(400 + n1 * 920, now, 0.08);
  nodes.turbineGain.gain.setTargetAtTime(0.015 + n1 * 0.045, now, 0.08);
  nodes.jetFilter.frequency.setTargetAtTime(320 + n1 * 620, now, 0.08);
  nodes.jetNoiseGain.gain.setTargetAtTime(0.08 + n1 * 0.18, now, 0.08);
  nodes.windGain.gain.setTargetAtTime(0.005 + spdNorm * 0.09, now, 0.1);
}

export function playHydraulicServo(muted) {
  if (!audioCtx || muted) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(115, now);
  osc.frequency.linearRampToValueAtTime(155, now + 0.35);
  osc.frequency.linearRampToValueAtTime(90, now + 0.8);
  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(0.07, now + 0.08);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.86);
}

export function playTireScreech(intensity, muted) {
  if (!audioCtx || muted) return;
  const now = audioCtx.currentTime;
  const dur = 0.28 + intensity * 0.32;
  const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.45));
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const f = audioCtx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 1650;
  f.Q.value = 4.5;
  const g = audioCtx.createGain();
  g.gain.value = 0.18 + intensity * 0.25;
  src.connect(f).connect(g).connect(audioCtx.destination);
  src.start(now);
}

export function playCrashSound(muted) {
  if (!audioCtx || muted) return;
  const now = audioCtx.currentTime;
  const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 1.1, audioCtx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.28));
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const f = audioCtx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 340;
  const g = audioCtx.createGain();
  g.gain.value = 0.55;
  src.connect(f).connect(g).connect(audioCtx.destination);
  src.start(now);
}

function playVhfClick(muted) {
  if (!audioCtx || muted) return;
  const now = audioCtx.currentTime;
  const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * 0.065), audioCtx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.28;
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const f = audioCtx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 2100;
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(0.16, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
  src.connect(f).connect(g).connect(audioCtx.destination);
  src.start(now);
}

export function speakCallout(text, muted) {
  if (muted || !('speechSynthesis' in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 1.18;
    u.pitch = 0.85;
    u.volume = 0.85;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

export function transmitAtc(text, lang, mapId, muted) {
  const bar = document.getElementById('atcRadioBar');
  const spk = document.getElementById('atcSpeaker');
  const msg = document.getElementById('atcMessage');
  if (bar && spk && msg) {
    spk.textContent = I18N[lang].atcTowerNames[mapId] || '📻 ATC TOWER';
    msg.textContent = `"${text}"`;
    bar.classList.remove('hidden');
    clearTimeout(atcHideTimer);
    atcHideTimer = setTimeout(() => bar.classList.add('hidden'), 6500);
  }

  if (muted) return;
  playVhfClick(muted);
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'tr' ? 'tr-TR' : 'en-US';
      u.rate = 1.06;
      u.pitch = 0.92;
      u.volume = 0.82;
      u.onend = () => playVhfClick(muted);
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
}
