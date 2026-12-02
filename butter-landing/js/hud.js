/* ============================================================================
 * BUTTER LANDING — MSFS Glass Cockpit HUD, Smart Flight Guide & Scorecard
 * ============================================================================ */

import { AIRPORTS, FIREBASE_LB_URL, FLEET, I18N } from './config.js';

function drawScrollingTape(canvasId, currentVal, step, pxPerUnit, color) {
  const c = document.getElementById(canvasId);
  if (!c) return;
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.fillStyle = color;
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';

  const startVal = Math.floor((currentVal - 110 / pxPerUnit) / step) * step;
  const endVal = Math.ceil((currentVal + 110 / pxPerUnit) / step) * step;
  for (let v = startVal; v <= endVal; v += step) {
    if (v < 0) continue;
    const y = h / 2 - (v - currentVal) * pxPerUnit;
    if (y < -10 || y > h + 10) continue;
    ctx.beginPath();
    ctx.moveTo(w - 9, y);
    ctx.lineTo(w, y);
    ctx.stroke();
    ctx.fillText(String(v), w - 13, y + 3.5);
  }
}

function drawCompassTape(hdgDeg) {
  const c = document.getElementById('compassTapeCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(226,232,240,0.45)';
  ctx.font = 'bold 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';

  const pxPerDeg = 2.6;
  for (let d = -50; d <= 50; d += 5) {
    const deg = (Math.round(hdgDeg / 5) * 5 + d + 360) % 360;
    let diff = deg - hdgDeg;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const x = w / 2 + diff * pxPerDeg;
    if (x < -12 || x > w + 12) continue;

    const major = deg % 15 === 0;
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x, h - (major ? 7 : 4));
    ctx.stroke();

    if (deg % 30 === 0) {
      const lbl = deg === 0 ? 'N' : (deg === 90 ? 'E' : (deg === 180 ? 'S' : (deg === 270 ? 'W' : String(deg / 10).padStart(2, '0'))));
      ctx.fillStyle = (deg % 90 === 0) ? '#fb923c' : '#cbd5e1';
      ctx.fillText(lbl, x, h - 10);
    }
  }
}

export function updateHud(state) {
  if (state.phase === 'lobby') return;

  const fl = FLEET[state.aircraft];
  const ap = AIRPORTS[state.map];
  const t = I18N[state.lang];

  const iasKt = Math.round(state.speed * 1.94384);
  const altFt = Math.max(0, Math.round(state.aglM * 3.28084));
  const vsiFpm = Math.round(state.velY * 196.85);
  const hdg = Math.round(state.headingDeg) % 360;

  drawScrollingTape('speedTapeCanvas', iasKt, 20, 1.35, '#e2e8f0');
  drawScrollingTape('altTapeCanvas', altFt, 100, 0.28, '#e2e8f0');
  drawCompassTape(hdg);

  const el = id => document.getElementById(id);
  if (el('hudSpeedBox')) el('hudSpeedBox').textContent = iasKt;
  if (el('hudMach')) el('hudMach').textContent = `M ${(state.speed / 340).toFixed(2)}`;
  if (el('hudAltBox')) el('hudAltBox').textContent = altFt;
  if (el('hudVsi')) el('hudVsi').textContent = `${vsiFpm >= 0 ? '+' : ''}${vsiFpm} fpm`;
  if (el('hudRa')) el('hudRa').textContent = `RA ${altFt}`;
  if (el('hudHeadingBox')) el('hudHeadingBox').textContent = `${String(hdg).padStart(3, '0')}°`;

  const distM = Math.max(0, Math.round(state.localZ));
  const distStr = distM >= 1000 ? `${(distM / 1000).toFixed(1)} km` : `${distM} m`;
  if (el('hudAirportMeta')) {
    el('hudAirportMeta').textContent = state.startMode === 'free'
      ? `${ap.code} • ${t.windShort} ${Math.abs(state.crosswind)}kt`
      : `${ap.code} ${ap.rwyName} • ${distStr} • ${t.windShort} ${Math.abs(state.crosswind)}kt`;
  }

  // N1 Engine Arcs
  const n1Pct = Math.round(21 + state.engineN1 * 79);
  const offset = 113 - (113 * n1Pct) / 100;
  ['1', '2'].forEach(n => {
    const arc = el(`n1Arc${n}`);
    const val = el(`n1Val${n}`);
    if (arc) {
      arc.setAttribute('stroke-dashoffset', offset.toFixed(1));
      arc.setAttribute('stroke', n1Pct > 85 ? '#fb923c' : '#34d399');
    }
    if (val) val.textContent = n1Pct;
  });

  const thrPct = Math.round(state.throttle * 100);
  if (el('hudThrText')) el('hudThrText').textContent = `${t.thrShort} ${thrPct}%`;
  const mobSlider = el('mobThrottleSlider');
  if (mobSlider && document.activeElement !== mobSlider) mobSlider.value = thrPct;
  if (el('mobThrVal')) el('mobThrVal').textContent = `${thrPct}%`;

  // PAPI Glideslope Lights (hidden in Free City Tour)
  const papiEl = el('hudPapiLights');
  if (papiEl) {
    if (state.startMode === 'free') {
      papiEl.classList.add('hidden');
    } else {
      papiEl.classList.remove('hidden');
      const idealAlt = Math.max(10, (state.localZ + 180) * 0.062);
      const ratio = state.aglM / idealAlt;
      const whites = ratio > 1.3 ? 4 : (ratio > 1.1 ? 3 : (ratio > 0.85 ? 2 : (ratio > 0.65 ? 1 : 0)));
      const dots = papiEl.querySelectorAll('span');
      dots.forEach((d, idx) => {
        const isW = idx < whites;
        d.className = isW
          ? 'w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-white shadow-[0_0_8px_#fff]'
          : 'w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]';
      });
    }
  }

  // Auto-Approach Button & Guidance Card
  const btnAp = el('btnAutoApproach');
  const apCard = el('autoApproachCard');
  if (btnAp) {
    const showBtn = state.phase === 'flying' && !state.onGround && state.startMode !== 'free' && !state.autoApproach;
    btnAp.classList.toggle('hidden', !showBtn);
  }
  if (apCard) {
    apCard.classList.toggle('hidden', !state.autoApproach || state.phase !== 'flying');
    if (state.autoApproach) {
      const dirTxt = el('apDirText');
      const metaTxt = el('apMetaText');
      const arrow = el('apDirArrow');
      if (dirTxt) dirTxt.textContent = Math.abs(state.localX) < 35 ? t.apAligned : (state.localX > 0 ? t.apTurnLeft : t.apTurnRight);
      if (metaTxt) metaTxt.textContent = `${distStr} • ${iasKt} kt`;
      if (arrow) {
        const rot = Math.abs(state.localX) < 35 ? 0 : (state.localX > 0 ? -45 : 45);
        arrow.style.transform = `rotate(${rot}deg)`;
      }
    }
  }

  // Stall Warning
  const stallBanner = el('hudAlertBanner');
  if (stallBanner && state.phase === 'flying' && !state.onGround && state.speed < fl.minSpeed * 0.92) {
    stallBanner.textContent = t.stallWarn;
    stallBanner.className = 'px-4 py-1.5 rounded-full font-mono-hud font-black text-xs tracking-wider shadow-xl bg-red-600 text-white animate-pulse';
    stallBanner.classList.remove('hidden');
  }

  // Live Satellite Minimap Update
  const mmImg = el('minimapImg');
  if (mmImg) {
    const z = 13, n = Math.pow(2, z);
    const tx = Math.floor(((state.anchorLon + 180) / 360) * n);
    const latRad = (state.anchorLat * Math.PI) / 180;
    const ty = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
    const targetSrc = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}`;
    if (mmImg.getAttribute('data-tile') !== targetSrc) {
      mmImg.setAttribute('data-tile', targetSrc);
      mmImg.src = targetSrc;
    }
  }
  const mmDot = el('minimapPlaneDot');
  if (mmDot) {
    const px = Math.max(10, Math.min(90, 50 + (state.localX / 1200) * 40));
    const py = Math.max(10, Math.min(90, 55 + (state.localZ / 2400) * 35));
    const relRot = -((state.yaw * 180) / Math.PI);
    mmDot.style.left = `${px}%`;
    mmDot.style.top = `${py}%`;
    mmDot.style.transform = `translate(-50%, -50%) rotate(${relRot.toFixed(1)}deg)`;
  }

  // Smart Mode-Aware Flight Guide (NEVER shown in Free City Tour!)
  updateFlightGuide(state, iasKt, altFt, n1Pct);
}

function updateFlightGuide(state, iasKt, altFt, n1Pct) {
  const bar = document.getElementById('hudTutorialBar');
  if (!bar) return;

  if (state.startMode === 'free' || state.tutSkipped || window.innerWidth < 768) {
    bar.style.display = 'none';
    return;
  }
  bar.style.display = 'flex';

  const t = I18N[state.lang];
  const steps = state.startMode === 'runway' ? t.tutTakeoff : t.tutApproach;

  if (state.startMode === 'runway') {
    if (state.onGround && state.throttle < 0.65) state.tutStep = 0;
    else if (state.onGround) state.tutStep = 1;
    else if (state.gearDown && altFt > 30) state.tutStep = 2;
    else state.tutStep = 3;
  } else {
    if (state.phase === 'rollout') state.tutStep = 3;
    else if (altFt < 90) state.tutStep = 2;
    else if (Math.abs(state.localX) > 45) state.tutStep = 0;
    else state.tutStep = 1;
  }

  const cur = steps[state.tutStep] || steps[0];
  const badge = document.getElementById('tutBadge');
  const keyEl = document.getElementById('tutKey');
  const titleEl = document.getElementById('tutTitle');
  const subEl = document.getElementById('tutSub');
  const progWrap = document.getElementById('tutProgressWrap');
  const progBar = document.getElementById('tutProgressBar');
  const progVal = document.getElementById('tutProgressVal');

  if (badge) badge.textContent = `${t.tutHeader} • ${state.tutStep + 1}/4`;
  if (keyEl) keyEl.textContent = cur.key;
  if (titleEl) titleEl.textContent = cur.title;
  if (subEl) subEl.textContent = cur.sub;

  if (progWrap && progBar && progVal) {
    if (state.startMode === 'runway' && state.tutStep === 0) {
      progWrap.classList.remove('hidden');
      progBar.style.width = `${Math.min(100, Math.round(state.throttle * 100))}%`;
      progVal.textContent = `N1 ${n1Pct}%`;
    } else if (state.startMode === 'runway' && state.tutStep === 1) {
      progWrap.classList.remove('hidden');
      progBar.style.width = `${Math.min(100, Math.round((iasKt / 130) * 100))}%`;
      progVal.textContent = `${iasKt} / 130 KT`;
    } else {
      progWrap.classList.add('hidden');
    }
  }
}

export function showHudAlert(text, cls) {
  const b = document.getElementById('hudAlertBanner');
  if (!b) return;
  b.textContent = text;
  b.className = `px-4 py-1.5 rounded-full font-mono-hud font-black text-xs tracking-wider shadow-xl ${cls}`;
  b.classList.remove('hidden');
  setTimeout(() => b.classList.add('hidden'), 3200);
}

export function updateSystemsUI(state) {
  const t = I18N[state.lang];
  const el = id => document.getElementById(id);

  if (el('pillGear')) {
    el('pillGear').textContent = state.gearDown ? t.gearDown : t.gearUp;
    el('pillGear').className = state.gearDown
      ? 'px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold'
      : 'px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold';
  }
  if (el('mobBtnGear')) el('mobBtnGear').textContent = state.gearDown ? t.gearDown : t.gearUp;

  if (el('pillFlaps')) {
    el('pillFlaps').textContent = state.flapsFull ? t.flapFull : t.flapUp;
  }
  if (el('mobBtnFlaps')) el('mobBtnFlaps').textContent = state.flapsFull ? 'FLAP ▼' : 'FLAP ▲';

  if (el('pillInvert')) el('pillInvert').textContent = state.invertPitch ? t.pitchArcade : t.pitchSim;
  if (el('hudAssistLabel')) el('hudAssistLabel').textContent = state.assist ? t.assisted : t.manual;
  if (el('btnLobbyAssist')) el('btnLobbyAssist').textContent = state.assist ? t.assistBtnOn : t.assistBtnOff;
}

export function showScorecardModal(state, crashReason) {
  const t = I18N[state.lang];
  const r = t.ranks[state.touchdownRankKey] || t.ranks.crash;
  const ap = AIRPORTS[state.map];
  const fl = FLEET[state.aircraft];

  document.getElementById('scoreRankBadge').textContent = r.tag;
  document.getElementById('scoreTitle').textContent = r.title;
  document.getElementById('scoreSubtitle').textContent = crashReason || r.sub;
  document.getElementById('scoreFpm').textContent = `-${state.touchdownFpm} FPM`;
  document.getElementById('scoreG').textContent = `${state.touchdownG} G`;
  document.getElementById('scoreTotal').textContent = `${state.touchdownScore}/100`;
  document.getElementById('scoreMeta').textContent = `${fl.shortName} • ${ap.code} ${ap.rwyName} • ${t.centerline}: ${state.touchdownCenterErr}m`;

  document.getElementById('scoreModal').classList.remove('hidden');
}

export async function submitScore(entry) {
  try {
    await fetch(FIREBASE_LB_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    });
  } catch (e) {}
}

export async function loadLeaderboard(lang) {
  const listEl = document.getElementById('lbList');
  if (!listEl) return;
  listEl.innerHTML = `<div class="text-center text-slate-400 text-xs py-6">${lang === 'tr' ? 'Yükleniyor...' : 'Loading...'}</div>`;
  try {
    const res = await fetch(FIREBASE_LB_URL);
    const data = await res.json();
    const rows = data ? Object.values(data).filter(x => x && typeof x.score === 'number') : [];
    rows.sort((a, b) => b.score - a.score || a.fpm - b.fpm);
    const top = rows.slice(0, 20);
    if (!top.length) {
      listEl.innerHTML = `<div class="text-center text-slate-400 text-xs py-6">${lang === 'tr' ? 'Henüz skor yok — ilk Butter inişi sen yap!' : 'No scores yet — be the first Butter Captain!'}</div>`;
      return;
    }
    listEl.innerHTML = top.map((r, i) => `
      <div class="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-800/70 border border-slate-700/60 text-xs">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="w-5 text-center font-mono-hud font-black ${i < 3 ? 'text-amber-400' : 'text-slate-400'}">#${i + 1}</span>
          <div class="min-w-0">
            <div class="font-bold text-white truncate">${(r.callsign || 'PILOT').slice(0, 18)}</div>
            <div class="text-[10px] text-slate-400 font-mono-hud">${(r.aircraft || 'B737').toUpperCase()} • ${(r.map || 'ISL').toUpperCase()}</div>
          </div>
        </div>
        <div class="text-right font-mono-hud shrink-0">
          <div class="font-black text-emerald-300">${r.score}/100</div>
          <div class="text-[10px] text-slate-400">-${r.fpm || 0} FPM</div>
        </div>
      </div>
    `).join('');
  } catch (e) {
    listEl.innerHTML = `<div class="text-center text-slate-400 text-xs py-6">Offline</div>`;
  }
}

export function downloadScoreCardPng(state) {
  const c = document.createElement('canvas');
  c.width = 900;
  c.height = 500;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 900, 500);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 500);

  const t = I18N[state.lang];
  const r = t.ranks[state.touchdownRankKey] || t.ranks.butter;
  const ap = AIRPORTS[state.map];
  const fl = FLEET[state.aircraft];

  ctx.fillStyle = '#fb923c';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('BUTTER LANDING • PRATIKBASE.COM', 48, 60);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 48px sans-serif';
  ctx.fillText(r.title, 48, 130);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 22px monospace';
  ctx.fillText(`${fl.name}  •  ${ap.code} RWY ${ap.rwyName}`, 48, 178);

  const stats = [
    [t.lblTouchdown, `-${state.touchdownFpm} FPM`],
    [t.lblGForce, `${state.touchdownG} G`],
    [t.lblScore, `${state.touchdownScore}/100`]
  ];
  stats.forEach(([lbl, val], i) => {
    const x = 48 + i * 275;
    ctx.fillStyle = 'rgba(15,23,42,0.75)';
    ctx.fillRect(x, 230, 250, 145);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(lbl, x + 22, 272);
    ctx.fillStyle = i === 2 ? '#34d399' : '#f8fafc';
    ctx.font = '900 36px monospace';
    ctx.fillText(val, x + 22, 336);
  });

  const link = document.createElement('a');
  link.download = `butter-landing-${state.touchdownScore}.png`;
  link.href = c.toDataURL('image/png');
  link.click();
}
