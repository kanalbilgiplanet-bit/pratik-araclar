/* ============================================================================
 * BUTTER LANDING — Main Orchestrator (Desktop + Android/iOS Multi-Touch)
 * ============================================================================ */

import { AIRPORTS, FLEET, I18N } from './config.js';
import { initAudio, playHydraulicServo, setEngineMuted, silenceEngine, transmitAtc } from './audio.js';
import { applyWorldAtmosphere, initWorld, loadAircraftModel, syncWorldCamera } from './world.js';
import { resetFlightState, stepPhysics } from './physics.js';
import { downloadScoreCardPng, loadLeaderboard, showHudAlert, showScorecardModal, submitScore, updateHud, updateSystemsUI } from './hud.js';

function detectInitialLanguage() {
  try {
    const lang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (lang.startsWith('tr') || tz === 'Europe/Istanbul' || tz === 'Asia/Istanbul') return 'tr';
  } catch (e) {}
  return 'en';
}

const initLang = detectInitialLanguage();

const state = {
  lang: initLang,
  map: initLang === 'tr' ? 'istanbul' : 'sf',
  aircraft: 'b737',
  weather: 'sunset',
  startMode: 'runway',
  assist: true,
  invertPitch: false,
  muted: false,
  isDaily: false,
  paused: false,
  autoApproach: false,

  phase: 'lobby',
  camMode: 0,
  camOrbitYawDeg: 0,
  camOrbitPitchDeg: 0,
  camChaseDist: 86,

  // Geographic + local state
  anchorLat: 40.9633,
  anchorLon: 28.8196,
  anchorHeadingDeg: 354.4,
  lat: 40.9633,
  lon: 28.8196,
  headingDeg: 354.4,
  localX: 0,
  localZ: -48,
  aglM: 0,
  velY: 0,

  pitch: 0,
  roll: 0,
  yaw: 0,
  pitchVel: 0,
  rollVel: 0,
  yawVel: 0,
  speed: 0,
  throttle: 0,
  engineN1: 0,
  gearDown: true,
  gearAnim: 1.0,
  flapsFull: true,
  onGround: true,
  crosswind: 10,
  windGust: 0,

  touchdownFpm: 0,
  touchdownG: 1.0,
  touchdownCenterErr: 0,
  touchdownScore: 0,
  touchdownRankKey: 'butter',
  rolloutTimer: 0,
  lastCalloutAlt: 999,
  tutStep: 0,
  tutSkipped: false,
  atcClimbSent: false
};

const keys = {};
const joy = { active: false, pointerId: null, x: 0, y: 0 };
const orbit = { active: false, pointerId: null, lastX: 0, lastY: 0 };

let lastFrameMs = performance.now();
let startEpochMs = performance.now();

function getCallsign() {
  const v = (document.getElementById('inputCallsign')?.value || '').trim();
  return v || (state.lang === 'tr' ? 'KAPTAN' : 'CAPTAIN');
}

function saveCallsign() {
  try {
    const v = (document.getElementById('inputCallsign')?.value || '').trim();
    if (v) localStorage.setItem('butter_callsign', v);
  } catch (e) {}
}

function setLoadingProgress(pct, text) {
  const bar = document.getElementById('loadingBar');
  const txt = document.getElementById('loadingStatus');
  if (bar) bar.style.width = `${pct}%`;
  if (txt) txt.textContent = text;
}

function applyLanguage() {
  const t = I18N[state.lang];
  const ap = AIRPORTS[state.map];
  const fl = FLEET[state.aircraft];

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (typeof t[k] === 'string') el.textContent = t[k];
  });

  const el = id => document.getElementById(id);
  if (el('btnLangToggle')) el('btnLangToggle').textContent = state.lang.toUpperCase();
  if (el('lobbyRegionSub')) el('lobbyRegionSub').textContent = t.regionSubs[state.map];
  if (el('lobbyFinalSub')) el('lobbyFinalSub').textContent = t.finalSub[state.map];
  if (el('lobbyFreeSub')) el('lobbyFreeSub').textContent = t.startFreeSub[state.map];
  if (el('lobbyRunwaySub')) el('lobbyRunwaySub').textContent = t.runwaySub;
  if (el('lobbyPlaneBadge')) el('lobbyPlaneBadge').textContent = t.fleetBadges[state.aircraft];
  if (el('lobbyPlaneName')) el('lobbyPlaneName').textContent = fl.name;
  if (el('lobbyPlaneDesc')) el('lobbyPlaneDesc').textContent = t.fleetDescs[state.aircraft];
  if (el('specCruiseVal')) el('specCruiseVal').textContent = fl.cruise;
  if (el('specCruiseSub')) el('specCruiseSub').textContent = fl.mach;
  if (el('specVrefVal')) el('specVrefVal').textContent = fl.vref;
  if (el('specVrefSub')) el('specVrefSub').textContent = t.vrefSub;
  if (el('specEngVal')) el('specEngVal').textContent = fl.engines;
  if (el('specEngSub')) el('specEngSub').textContent = fl.thrust;
  if (el('btnFlyMeta')) el('btnFlyMeta').textContent = `${fl.shortName} • ${ap.code} ${ap.rwyName}`;
  if (el('inputCallsign')) el('inputCallsign').placeholder = t.callsignPlaceholder;
  if (el('btnAutoApproach')) el('btnAutoApproach').textContent = t.autoApproachBtn;
  if (el('apAutoThrBadge')) el('apAutoThrBadge').textContent = t.apAutoThr;
  if (el('tutSkipBtn')) el('tutSkipBtn').textContent = t.tutSkip;
  if (el('hudAirportName')) el('hudAirportName').textContent = ap.name[state.lang];
  if (el('hudPlaneTag')) el('hudPlaneTag').textContent = fl.shortName;

  // Update camera bar labels
  document.querySelectorAll('#camBar .cam-btn').forEach(btn => {
    const idx = Number(btn.getAttribute('data-cam'));
    const lbl = btn.querySelector('.cam-lbl');
    if (lbl && t.cams[idx]) lbl.textContent = t.cams[idx];
  });

  updateSystemsUI(state);
}

function syncLobbyUI() {
  document.querySelectorAll('[data-map]').forEach(b => {
    const active = b.getAttribute('data-map') === state.map;
    b.className = active
      ? 'flex-1 py-2 px-3 rounded-xl font-bold text-xs transition bg-orange-500/25 border border-orange-400/60 text-orange-200'
      : 'flex-1 py-2 px-3 rounded-xl font-bold text-xs transition bg-slate-900/70 border border-slate-700/70 text-slate-300 hover:bg-slate-800';
  });

  document.querySelectorAll('[data-start]').forEach(b => {
    const active = b.getAttribute('data-start') === state.startMode;
    b.className = active
      ? 'w-full text-left p-2.5 rounded-xl border transition bg-orange-500/20 border-orange-400/60 shadow-lg'
      : 'w-full text-left p-2.5 rounded-xl border transition bg-slate-900/60 border-slate-700/60 hover:bg-slate-800/80';
  });

  document.querySelectorAll('[data-weather]').forEach(b => {
    const active = b.getAttribute('data-weather') === state.weather;
    b.className = active
      ? 'flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition bg-cyan-500/25 border border-cyan-400/60 text-cyan-200'
      : 'flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition bg-slate-900/60 border border-slate-700/60 text-slate-300 hover:bg-slate-800';
  });

  document.querySelectorAll('[data-aircraft]').forEach(b => {
    const active = b.getAttribute('data-aircraft') === state.aircraft;
    b.className = active
      ? 'text-left p-2.5 rounded-2xl border-2 border-orange-400 bg-slate-900/85 shadow-xl shadow-orange-500/15 transition'
      : 'text-left p-2.5 rounded-2xl border border-slate-700/70 bg-slate-900/65 hover:border-slate-500 transition';
  });

  applyLanguage();
}

function setCameraMode(mode) {
  state.camMode = mode;
  state.camOrbitYawDeg = 0;
  state.camOrbitPitchDeg = 0;

  document.querySelectorAll('#camBar .cam-btn').forEach(btn => {
    const active = Number(btn.getAttribute('data-cam')) === mode;
    const lbl = btn.querySelector('.cam-lbl');
    btn.className = active
      ? 'cam-btn px-2.5 py-1.5 rounded-xl bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 transition flex items-center gap-1.5'
      : 'cam-btn px-2 py-1.5 rounded-xl text-slate-300 hover:text-white transition flex items-center gap-1.5';
    if (lbl) lbl.classList.toggle('hidden', !active);
  });
}

function launchFlight() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  saveCallsign();
  initAudio(state.muted);

  state.phase = 'flying';
  state.tutStep = 0;
  state.tutSkipped = false;
  resetFlightState(state);
  applyWorldAtmosphere(state.weather);
  loadAircraftModel(state.aircraft);
  setCameraMode(0);

  document.getElementById('lobbyOverlay').classList.add('hidden');
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('flightHud').classList.remove('hidden');
  document.getElementById('atcRadioBar')?.classList.add('hidden');

  applyLanguage();
  updateSystemsUI(state);

  const ap = AIRPORTS[state.map];
  setTimeout(() => {
    if (state.phase !== 'flying') return;
    const w = Math.abs(state.crosswind);
    const msgs = I18N[state.lang].atcMsgs;
    if (state.startMode === 'approach') transmitAtc(msgs.approach(state.map, ap.rwyName, w), state.lang, state.map, state.muted);
    else if (state.startMode === 'free') transmitAtc(msgs.city(state.map), state.lang, state.map, state.muted);
    else transmitAtc(msgs.takeoff(state.map, ap.rwyName, w), state.lang, state.map, state.muted);
  }, 600);
}

function retryFlight() {
  initAudio(state.muted);
  state.phase = 'flying';
  state.tutStep = 0;
  resetFlightState(state);
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('flightHud').classList.remove('hidden');
  updateSystemsUI(state);
}

function returnToLobby() {
  state.phase = 'lobby';
  state.isDaily = false;
  silenceEngine();
  document.getElementById('flightHud').classList.add('hidden');
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('lobbyOverlay').classList.remove('hidden');
  syncLobbyUI();
}

function setupInputs() {
  // Keyboard controls
  window.addEventListener('keydown', e => {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') {
      if (e.key === 'Enter' && state.phase === 'lobby') launchFlight();
      return;
    }

    if (state.phase === 'lobby' && e.key === 'Enter') {
      launchFlight();
      return;
    }

    keys[e.code] = true;

    if (state.phase !== 'flying') return;

    // 0-9 instant throttle shortcuts (no Windows Sticky Keys!)
    if (e.key >= '0' && e.key <= '9') {
      state.throttle = Number(e.key) / 9;
    } else if (e.code === 'KeyG') {
      window.toggleGear();
    } else if (e.code === 'KeyF') {
      window.toggleFlaps();
    } else if (e.code === 'KeyC') {
      setCameraMode((state.camMode + 1) % 7);
    } else if (e.altKey && e.key >= '1' && e.key <= '7') {
      e.preventDefault();
      const mapIdx = [1, 0, 2, 4, 5, 3, 6];
      setCameraMode(mapIdx[Number(e.key) - 1] ?? 0);
    } else if (e.code === 'Escape') {
      returnToLobby();
    }
  });

  window.addEventListener('keyup', e => {
    keys[e.code] = false;
  });

  // 360° Pointer Orbit (works on Desktop Mouse + Android/iOS 1-finger drag!)
  const catcher = document.getElementById('orbitCatcher');
  if (catcher) {
    catcher.addEventListener('pointerdown', e => {
      if (state.phase === 'lobby') return;
      orbit.active = true;
      orbit.pointerId = e.pointerId;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      catcher.setPointerCapture(e.pointerId);
    });
    catcher.addEventListener('pointermove', e => {
      if (!orbit.active || e.pointerId !== orbit.pointerId) return;
      const dx = e.clientX - orbit.lastX;
      const dy = e.clientY - orbit.lastY;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      state.camOrbitYawDeg = (state.camOrbitYawDeg + dx * 0.35 + 360) % 360;
      state.camOrbitPitchDeg = Math.max(-20, Math.min(55, state.camOrbitPitchDeg + dy * 0.25));
    });
    const endOrbit = e => {
      if (e.pointerId === orbit.pointerId) {
        orbit.active = false;
        orbit.pointerId = null;
      }
    };
    catcher.addEventListener('pointerup', endOrbit);
    catcher.addEventListener('pointercancel', endOrbit);
    catcher.addEventListener('dblclick', () => {
      state.camOrbitYawDeg = 0;
      state.camOrbitPitchDeg = 0;
    });
    catcher.addEventListener('wheel', e => {
      if (state.phase === 'lobby') return;
      state.camChaseDist = Math.max(52, Math.min(180, state.camChaseDist + e.deltaY * 0.06));
    }, { passive: true });
  }

  // Mobile Multi-Touch Virtual Yoke / Joystick (Android & iOS)
  const joyZone = document.getElementById('mobJoystickZone');
  const joyKnob = document.getElementById('mobJoystickKnob');
  if (joyZone && joyKnob) {
    const updateJoy = (clientX, clientY) => {
      const rect = joyZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.38;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const len = Math.hypot(dx, dy);
      if (len > maxR) {
        dx = (dx / len) * maxR;
        dy = (dy / len) * maxR;
      }
      joy.x = dx / maxR;
      joy.y = dy / maxR;
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    };

    joyZone.addEventListener('pointerdown', e => {
      e.stopPropagation();
      initAudio(state.muted);
      joy.active = true;
      joy.pointerId = e.pointerId;
      joyZone.setPointerCapture(e.pointerId);
      updateJoy(e.clientX, e.clientY);
    });
    joyZone.addEventListener('pointermove', e => {
      if (!joy.active || e.pointerId !== joy.pointerId) return;
      e.stopPropagation();
      updateJoy(e.clientX, e.clientY);
    });
    const endJoy = e => {
      if (e.pointerId !== joy.pointerId) return;
      joy.active = false;
      joy.pointerId = null;
      joy.x = 0;
      joy.y = 0;
      joyKnob.style.transform = 'translate(0px, 0px)';
    };
    joyZone.addEventListener('pointerup', endJoy);
    joyZone.addEventListener('pointercancel', endJoy);
  }

  // Mobile Throttle Slider
  const mobSlider = document.getElementById('mobThrottleSlider');
  if (mobSlider) {
    mobSlider.addEventListener('input', e => {
      initAudio(state.muted);
      state.throttle = Number(e.target.value) / 100;
    });
  }

  // Silent Auto-Pause / Resume on Tab Switch (Desktop + iOS/Android background)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      state.paused = true;
      silenceEngine();
    } else {
      state.paused = false;
      lastFrameMs = performance.now();
      if (state.phase === 'flying') setEngineMuted(state.muted);
    }
  });
}

function readInput() {
  const pullUp = state.invertPitch ? (keys['KeyW'] || keys['ArrowUp']) : (keys['KeyS'] || keys['ArrowDown']);
  const pushDn = state.invertPitch ? (keys['KeyS'] || keys['ArrowDown']) : (keys['KeyW'] || keys['ArrowUp']);

  let pitch = (pullUp ? 1 : 0) - (pushDn ? 1 : 0);
  let roll = ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0) - ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0);
  let yaw = (keys['KeyQ'] ? 1 : 0) - (keys['KeyE'] ? 1 : 0);

  if (joy.active) {
    roll -= joy.x;
    pitch += state.invertPitch ? -joy.y : joy.y;
  }

  return {
    pitch,
    roll,
    yaw,
    thrUp: !!(keys['KeyX'] || keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyR']),
    thrDown: !!(keys['KeyZ'] || keys['ControlLeft'] || keys['ControlRight'])
  };
}

function animate(nowMs) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
  lastFrameMs = nowMs;
  const elapsedSec = (nowMs - startEpochMs) / 1000;

  if (!state.paused && state.phase !== 'lobby') {
    stepPhysics(state, readInput(), dt, elapsedSec, {
      onSystemsChange: () => updateSystemsUI(state),
      onHudAlert: (txt, cls) => showHudAlert(txt, cls),
      onTouchdownSaved: () => {
        if (state.touchdownScore >= 50) {
          submitScore({
            callsign: getCallsign(),
            score: state.touchdownScore,
            fpm: state.touchdownFpm,
            gForce: state.touchdownG,
            map: state.map,
            aircraft: state.aircraft,
            weather: state.weather,
            rank: state.touchdownRankKey,
            ts: Date.now()
          });
        }
      },
      onFlightEnd: reason => showScorecardModal(state, reason)
    });
    updateHud(state);
  }

  syncWorldCamera(state, elapsedSec);
}

function exposeGlobals() {
  window.selectMap = m => {
    state.map = m;
    syncLobbyUI();
  };
  window.selectStartMode = mode => {
    state.startMode = mode;
    syncLobbyUI();
  };
  window.selectWeather = w => {
    state.weather = w;
    applyWorldAtmosphere(w);
    syncLobbyUI();
  };
  window.selectAircraft = a => {
    state.aircraft = a;
    loadAircraftModel(a);
    syncLobbyUI();
  };
  window.toggleLang = () => {
    state.lang = state.lang === 'tr' ? 'en' : 'tr';
    applyLanguage();
  };
  window.toggleMute = () => {
    state.muted = !state.muted;
    setEngineMuted(state.muted);
    const icon = document.getElementById('muteIcon');
    const iconHud = document.getElementById('hudMuteIcon');
    const cls = state.muted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
    if (icon) icon.className = cls;
    if (iconHud) iconHud.className = cls;
  };
  window.toggleAssist = () => {
    state.assist = !state.assist;
    updateSystemsUI(state);
  };
  window.toggleGear = () => {
    if (state.onGround) return;
    state.gearDown = !state.gearDown;
    playHydraulicServo(state.muted);
    updateSystemsUI(state);
  };
  window.toggleFlaps = () => {
    state.flapsFull = !state.flapsFull;
    updateSystemsUI(state);
  };
  window.toggleInvertPitch = () => {
    state.invertPitch = !state.invertPitch;
    updateSystemsUI(state);
  };
  window.setTogaThrottle = () => {
    initAudio(state.muted);
    state.throttle = state.throttle >= 0.85 ? 0.0 : 1.0;
  };
  window.toggleAutoApproach = () => {
    if (state.startMode === 'free' || state.onGround) return;
    state.autoApproach = !state.autoApproach;
    if (state.autoApproach) {
      showHudAlert(state.lang === 'tr' ? 'ILS OTO YAKLAŞMA AKTİF' : 'ILS AUTO-APPROACH ENGAGED', 'bg-emerald-400 text-slate-950');
    }
  };
  window.setCameraMode = setCameraMode;
  window.cycleCamera = () => setCameraMode((state.camMode + 1) % 7);
  window.skipTutorial = () => {
    state.tutSkipped = true;
    const bar = document.getElementById('hudTutorialBar');
    if (bar) bar.style.display = 'none';
  };
  window.launchFlight = launchFlight;
  window.retryApproach = retryFlight;
  window.returnToLobby = returnToLobby;
  window.openLeaderboard = () => {
    document.getElementById('lbModal').classList.remove('hidden');
    loadLeaderboard(state.lang);
  };
  window.closeLeaderboard = () => document.getElementById('lbModal').classList.add('hidden');
  window.downloadScoreCard = () => downloadScoreCardPng(state);
  window.shareScore = async () => {
    const txt = `🧈 Butter Landing: ${state.touchdownScore}/100 (-${state.touchdownFpm} FPM) — https://pratikbase.com/butter-landing/`;
    if (navigator.share) {
      try { await navigator.share({ title: 'Butter Landing', text: txt, url: 'https://pratikbase.com/butter-landing/' }); return; } catch (e) {}
    }
    try {
      await navigator.clipboard.writeText(txt);
      showHudAlert(state.lang === 'tr' ? 'Skor kopyalandı!' : 'Score copied!', 'bg-cyan-400 text-slate-950');
    } catch (e) {}
  };
  window.startDailyChallenge = () => {
    state.isDaily = true;
    state.map = 'sf';
    state.aircraft = 'a320';
    state.weather = 'sunset';
    state.startMode = 'approach';
    state.crosswind = 22;
    launchFlight();
  };
}

function init() {
  try {
    const saved = localStorage.getItem('butter_callsign');
    const cEl = document.getElementById('inputCallsign');
    if (cEl && saved) cEl.value = saved;
  } catch (e) {}

  exposeGlobals();
  setupInputs();
  syncLobbyUI();
  setCameraMode(0);

  setLoadingProgress(45, state.lang === 'tr' ? 'Gerçek uydu haritası, OSM binaları ve uçak yükleniyor...' : 'Loading real satellite terrain, OSM buildings & aircraft...');

  initWorld(state, () => {
    setLoadingProgress(100, state.lang === 'tr' ? 'Uçuşa hazır!' : 'Ready for departure!');
    setTimeout(() => {
      const veil = document.getElementById('loadingVeil');
      if (veil) {
        veil.style.opacity = '0';
        setTimeout(() => veil.classList.add('hidden'), 400);
      }
    }, 250);
  });

  // Safety timeout so loading veil never gets stuck even on slow mobile networks
  setTimeout(() => {
    const veil = document.getElementById('loadingVeil');
    if (veil && !veil.classList.contains('hidden')) {
      veil.style.opacity = '0';
      setTimeout(() => veil.classList.add('hidden'), 400);
    }
  }, 6000);

  requestAnimationFrame(animate);
}

init();
