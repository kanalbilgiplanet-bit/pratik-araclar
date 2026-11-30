/* ============================================================================
 * BUTTER LANDING — Real-World Photorealistic Browser Flight Simulator
 * Engine: MapLibre GL JS (Esri World Imagery + AWS Terrarium DEM + Real
 *         OpenFreeMap OpenStreetMap Buildings) + Transparent Three.js GLB
 *         Aircraft Overlay + 5-Layer Web Audio Jet & Live ATC Tower Radio
 * ============================================================================ */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const FIREBASE_LB_URL = 'https://pratikbase-default-rtdb.firebaseio.com/butter_landing_scores.json';
const ESRI_SAT_URL = (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;

// ============================================================================
// 1. I18N (Auto-TR in Turkey, EN Globally — ZERO "3D" strings in UI!)
// ============================================================================
const I18N = {
  en: {
    eyebrow: 'PHOTOREALISTIC FLIGHT SIMULATOR',
    dailyBadge: 'DAILY CHALLENGE',
    leaderboard: 'Leaderboard',
    specCruise: 'CRUISE',
    specRange: 'APPROACH',
    specEngines: 'ENGINES',
    startPoint: 'START POINT & MISSION',
    startFinal: 'Butter Landing Approach',
    startRunway: 'Runway Takeoff',
    startFree: 'Bosphorus / Downtown Tour',
    startFreeSub: 'Fly over real skyline & bridges!',
    weatherTime: 'ATMOSPHERE & WIND',
    wSunset: 'Sunset',
    wDay: 'Day',
    wNight: 'Night',
    wStorm: 'Storm',
    flyBtn: 'Fly Now',
    selectAircraft: 'SELECT AIRCRAFT',
    btnSaveCard: 'Save Card (PNG)',
    btnShare: 'Share Score',
    btnRetry: 'Fly Again',
    btnMenu: 'Main Menu',
    lbTitle: 'Global Butter Leaderboard',
    lbSub: 'Softest touchdowns worldwide (live)',
    lblTouchdown: 'TOUCHDOWN',
    lblGForce: 'G-FORCE',
    lblScore: 'SCORE',
    lbSaved: 'Score saved to Global Leaderboard!',
    centerline: 'Centerline',
    windShort: 'WIND',
    assisted: 'AUTOPILOT',
    manual: 'MANUAL',
    assistBtnOn: 'AUTOPILOT: ON',
    assistBtnOff: 'MANUAL',
    gearDown: 'GEAR ▼',
    gearUp: 'GEAR ▲',
    flapFull: 'FLAP FULL',
    flapUp: 'FLAP UP',
    pitchSim: 'PITCH: SIM',
    pitchArcade: 'PITCH: ARCADE',
    thrShort: 'THR',
    cams: ['FOLLOW', 'COCKPIT', 'WING', 'TOWER', 'ORBIT', 'FLYBY', 'TOP'],
    autoApproachBtn: 'AUTO LAND',
    apAutoThr: 'AUTO THR',
    apTurnRight: 'Turn right · align runway',
    apTurnLeft: 'Turn left · align runway',
    apAligned: 'On centerline · descend',
    tagAirliner: 'AIRLINER',
    tagWidebody: 'WIDEBODY',
    subB737: 'Classic narrowbody jet',
    subA320: 'Fly-by-wire smooth',
    subB787: 'Dreamliner heavy jet',
    runwaySub: 'Full takeoff & circuit',
    vrefSub: 'Vref Full Flap',
    regionSubs: {
      sf: 'SAN FRANCISCO BAY • REAL SATELLITE & OSM BUILDINGS',
      istanbul: 'ISTANBUL BOSPHORUS & MARMARA • REAL SATELLITE & OSM'
    },
    atcTowerNames: { sf: '📻 SAN FRANCISCO TOWER', istanbul: '📻 ISTANBUL TOWER' },
    atcMsgs: {
      takeoff: (rwy, w) => `Runway ${rwy}, wind ${w} knots, cleared for takeoff!`,
      airborne: () => `Airborne confirmed. Climb safely, good flight Captain!`,
      approach: (rwy, w) => `Cleared to land Runway ${rwy}, crosswind ${w} knots. Watch your flare!`,
      city: () => `Bosphorus and city overflight approved at 1,000 feet. Enjoy the view Captain!`,
      landed: (score) => score >= 85 ? `Textbook butter landing Captain! Welcome to the terminal!` : `Touchdown confirmed, taxi to gate.`
    },
    fleetBadges: { b737: 'COMMERCIAL AIRLINER', a320: 'FLY-BY-WIRE AIRLINER', b787: 'WIDEBODY LONG-HAUL' },
    fleetDescs: {
      b737: "The world's most iconic twin-engine narrowbody jet. Balanced roll authority and classic flare feel for sub-50 FPM butter landings.",
      a320: 'Ultra-smooth fly-by-wire handling with modern sharklets and quiet CFM LEAP-1A engines. Ideal for precision crosswind approaches.',
      b787: 'Composite widebody heavy jet with swept raked wings and massive inertia. Mastering a sub-50 FPM touchdown in this giant is pure art.'
    },
    callsignPlaceholder: 'PILOT CALLSIGN',
    stallWarn: '⚠️ STALL — ADD THROTTLE',
    crashReasons: {
      offRunway: 'Off-Runway / Water Impact',
      gearUp: 'Gear Up Belly Landing',
      wingStrike: 'Wing Strike',
      hardImpact: 'Extreme Impact'
    },
    tutHeader: 'TRAINING • STEP',
    tutSkip: 'Skip',
    tutApproach: [
      { key: 'A / D', title: 'Align with Runway Centerline', sub: 'Counter crosswind with A/D. Drag mouse left-click to look around!' },
      { key: 'X / Z', title: 'Control Speed & Glideslope', sub: 'Use X/Z (or 1–9) for throttle. Keep 2 White + 2 Red PAPI at 140 KT.' },
      { key: 'S / ↓', title: 'Gentle Flare before Touchdown!', sub: 'Below 50 ft, cut throttle (Z / 0) & pull nose up slightly for <60 FPM!' },
      { key: '✓', title: 'Touchdown & Braking!', sub: 'Hold centerline while autobrakes bring you to a smooth stop.' }
    ],
    tutTakeoff: [
      { key: 'X / 9', title: 'Advance Throttle to Takeoff Power', sub: 'Press X (or 9) for takeoff power — listen to the turbines spool up!' },
      { key: 'S / ↓', title: 'Rotate & Lift Off at 130 KT', sub: 'Gently pull back on S or ↓ to climb smoothly into the sky.' },
      { key: 'G', title: 'Retract Landing Gear', sub: 'You are airborne! Press G and watch the landing gear fold up.' },
      { key: 'MOUSE', title: 'Explore Real Cities!', sub: 'Left-click & drag anywhere to orbit around your aircraft!' }
    ],
    ranks: {
      butter: { tag: 'S+ RANK • TOP 1%', title: 'PURE BUTTER! 🧈', sub: "Passengers didn't even feel the wheels touch down!" },
      smooth: { tag: 'A RANK • CAPTAIN', title: 'SMOOTH LANDING ✨', sub: 'Textbook flare and gentle touchdown. Well flown!' },
      firm: { tag: 'B RANK • COMMERCIAL', title: 'FIRM LANDING 👍', sub: 'Safe and on the numbers. Flare slightly earlier for Butter!' },
      hard: { tag: 'C RANK • WAKE UP', title: 'HARD LANDING 😬', sub: 'Overhead bins popped open and passengers woke up!' },
      ryanair: { tag: 'D RANK • MEME TIER', title: 'RYANAIR CERTIFIED 💀', sub: 'Landing gear needs an inspection. Spine check required!' },
      crash: { tag: 'CRASH • FAILED', title: 'TOUCHDOWN FAILED 💥', sub: 'Off-runway, gear up, or extreme impact. Pull up & flare!' }
    }
  },
  tr: {
    eyebrow: 'FOTOGERÇEKÇİ UÇUŞ SİMÜLATÖRÜ',
    dailyBadge: 'GÜNÜN GÖREVİ',
    leaderboard: 'Skor Tablosu',
    specCruise: 'SEYİR HIZI',
    specRange: 'YAKLAŞMA',
    specEngines: 'MOTOR',
    startPoint: 'BAŞLANGIÇ NOKTASI',
    startFinal: 'Butter İniş Yaklaşması',
    startRunway: 'Pistten Kalkış',
    startFree: 'Boğaz & Şehir Turu',
    startFreeSub: 'Gerçek İstanbul Boğazı ve köprüler!',
    weatherTime: 'ATMOSFER & RÜZGÂR',
    wSunset: 'Gün Batımı',
    wDay: 'Gündüz',
    wNight: 'Gece',
    wStorm: 'Fırtına',
    flyBtn: 'Uçuşu Başlat',
    selectAircraft: 'UÇAK SEÇ',
    btnSaveCard: 'Kartı İndir (PNG)',
    btnShare: 'Skoru Paylaş',
    btnRetry: 'Tekrar Uç',
    btnMenu: 'Ana Menü',
    lbTitle: 'Global Butter Skor Tablosu',
    lbSub: 'Dünyanın en yumuşak inişleri (canlı)',
    lblTouchdown: 'TEMAS HIZI',
    lblGForce: 'G-KUVVETİ',
    lblScore: 'PUAN',
    lbSaved: 'Skorun Global Liderlik Tablosuna kaydedildi!',
    centerline: 'Pist Sapması',
    windShort: 'RÜZGÂR',
    assisted: 'OTOPİLOT',
    manual: 'MANUEL',
    assistBtnOn: 'OTOPİLOT: AÇIK',
    assistBtnOff: 'MANUEL',
    gearDown: 'TEKER ▼',
    gearUp: 'TEKER ▲',
    flapFull: 'FLAP TAM',
    flapUp: 'FLAP KAPALI',
    pitchSim: 'BURUN: SİM',
    pitchArcade: 'BURUN: KOLAY',
    thrShort: 'GAZ',
    cams: ['TAKİP', 'KOKPİT', 'KANAT', 'KULE', 'SERBEST', 'GEÇİŞ', 'ÜSTTEN'],
    autoApproachBtn: 'İNİŞE GEÇ',
    apAutoThr: 'OTO GAZ',
    apTurnRight: 'Sağa dön · piste hizalan',
    apTurnLeft: 'Sola dön · piste hizalan',
    apAligned: 'Pist hattında · alçal',
    tagAirliner: 'YOLCU UÇAĞI',
    tagWidebody: 'GENİŞ GÖVDE',
    subB737: 'Klasik dar gövde jet',
    subA320: 'Akıcı fly-by-wire',
    subB787: 'Uzun menzil Dreamliner',
    runwaySub: 'Tam kalkış ve tur uçuşu',
    vrefSub: 'Tam Flap Yaklaşma',
    regionSubs: {
      sf: 'SAN FRANCISCO KÖRFEZİ • GERÇEK UYDU & OSM ŞEHİR',
      istanbul: 'İSTANBUL BOĞAZI & MARMARA • GERÇEK UYDU & OSM'
    },
    atcTowerNames: { sf: '📻 SAN FRANCISCO KULE', istanbul: '📻 İSTANBUL KULE' },
    atcMsgs: {
      takeoff: (rwy, w) => `Pist ${rwy}, rüzgâr ${w} knot, kalkış serbest kaptan!`,
      airborne: () => `Tırmanış onaylandı, güvenli irtifaya çıkın, iyi uçuşlar kaptan!`,
      approach: (rwy, w) => `Pist ${rwy} iniş serbest, yan rüzgâr ${w} knot. Palye için hazır olun!`,
      city: () => `İstanbul Boğazı ve şehir üstü uçuş onaylandı, iyi seyirler kaptan!`,
      landed: (score) => score >= 85 ? `Tereyağı gibi harika iniş kaptan! Terminale hoş geldiniz!` : `Teker koyuldu kaptan, taksi yolundan kapıya bekleniyorsunuz.`
    },
    fleetBadges: { b737: 'YOLCU UÇAĞI', a320: 'FLY-BY-WIRE YOLCU', b787: 'GENİŞ GÖVDE JET' },
    fleetDescs: {
      b737: 'Dünyanın en yaygın çift motorlu yolcu jeti. Dengeli kanat hakimiyeti ve klasik palye hissiyle tereyağı gibi (-50 FPM altı) inişler için ideal.',
      a320: 'Modern kıvrımlı kanat uçları (sharklet) ve sessiz LEAP-1A motorlarıyla yan rüzgârda üstün denge sunan yolcu uçağı.',
      b787: 'Karbon kompozit gövdeli dev uzun menzil uçağı. Ağır kütlesiyle piste yumuşak teker koymak gerçek kaptanlık ister.'
    },
    callsignPlaceholder: 'PİLOT ADIN (ÖR: KARTAL)',
    stallWarn: '⚠️ STALL — GAZ VER!',
    crashReasons: {
      offRunway: 'Pist Dışı / Suya Çarpma',
      gearUp: 'İniş Takımı Kapalı İniş',
      wingStrike: 'Kanat Sürtmesi',
      hardImpact: 'Çok Sert Çarpma'
    },
    tutHeader: 'EĞİTİM • ADIM',
    tutSkip: 'Eğitimi Geç',
    tutApproach: [
      { key: 'A / D', title: 'Pist Ortasına Hizalan', sub: 'A/D ile pisti ortala. Sol tık basılı tutup etrafa 360° bakabilirsin!' },
      { key: 'X / Z', title: 'Hızı ve Süzülüşü Dengele', sub: 'Gaz için X / Z (veya 1–9) kullan. 2 Beyaz + 2 Kırmızı PAPI koru.' },
      { key: 'S / ↓', title: 'Palye Yap! Burnu Hafif Kaldır', sub: '50 ft altında gazı kıs (Z / 0), S ile burnu hafif kaldır (-60 FPM = Butter!).' },
      { key: '✓', title: 'Teker Koyuldu & Frenleme!', sub: 'Otomatik frenler uçağı durdururken pist ortasında kal.' }
    ],
    tutTakeoff: [
      { key: 'X / 9', title: 'Kalkış İçin Gazı Aç', sub: 'X veya 9 tuşuna basıp gazı aç — motorların devirlenmesini dinle!' },
      { key: 'S / ↓', title: '130 KT Hızda Burnu Kaldır', sub: 'S veya ↓ tuşuna hafifçe basarak yumuşakça havalan.' },
      { key: 'G', title: 'İniş Takımını Topla', sub: 'Havalandın! G tuşuna bas ve tekerlerin gövdeye katlanmasını izle.' },
      { key: 'FARE', title: 'Gerçek İstanbul / SF Turu!', sub: 'Fare sol tık basılı tutup etrafı ve gerçek Boğaz manzarasını izle!' }
    ],
    ranks: {
      butter: { tag: 'S+ RÜTBE • İLK %1', title: 'TEREYAĞI GİBİ! 🧈', sub: 'Yolcular tekerlerin piste değdiğini bile hissetmedi!' },
      smooth: { tag: 'A RÜTBE • KAPTAN', title: 'YUMUŞAK İNİŞ ✨', sub: 'Kitap gibi palye ve kusursuz temas. Tebrikler!' },
      firm: { tag: 'B RÜTBE • TİCARİ', title: 'SAĞLAM İNİŞ 👍', sub: 'Güvenli iniş. Butter için az önce burnu kaldır!' },
      hard: { tag: 'C RÜTBE • SERT', title: 'SERT İNİŞ 😬', sub: 'Baş üstü dolapları açıldı, yolcular uyandı!' },
      ryanair: { tag: 'D RÜTBE • EFSANE', title: 'RYANAIR ONAYLI 💀', sub: 'İniş takımları servise gidiyor, bel kontrolü şart!' },
      crash: { tag: 'KAZA • BAŞARISIZ', title: 'İNİŞ BAŞARISIZ 💥', sub: 'Pist dışı, kapalı teker veya çok sert çarpma!' }
    }
  }
};

// ============================================================================
// 2. AIRCRAFT & EXACT REAL-WORLD GEOGRAPHIC AIRPORTS / BOSPHORUS / SF
// ============================================================================
const FLEET = {
  b737: {
    name: 'Boeing 737-800', shortName: 'B737-800',
    cruise: '842 km/h', mach: 'Mach 0.785', vref: '142 kt',
    engines: '2 × CFM56', thrust: '2 × 121 kN',
    glbUrl: '/butter-landing/models/B737.glb',
    targetWingspan: 36, yawOffset: Math.PI / 2,
    minSpeed: 54, approachSpeed: 73, maxSpeed: 145, accel: 24,
    pitchRate: 0.92, rollRate: 1.35, yawRate: 0.55
  },
  a320: {
    name: 'Airbus A320neo', shortName: 'A320neo',
    cruise: '833 km/h', mach: 'Mach 0.780', vref: '138 kt',
    engines: '2 × LEAP-1A', thrust: '2 × 120 kN',
    glbUrl: '/butter-landing/models/A320.glb',
    targetWingspan: 36, yawOffset: Math.PI / 2,
    minSpeed: 52, approachSpeed: 71, maxSpeed: 142, accel: 25,
    pitchRate: 0.96, rollRate: 1.42, yawRate: 0.58
  },
  b787: {
    name: 'Boeing 787-9 Dreamliner', shortName: 'B787-9',
    cruise: '903 km/h', mach: 'Mach 0.850', vref: '148 kt',
    engines: '2 × GEnx', thrust: '2 × 320 kN',
    glbUrl: '/butter-landing/models/B787.glb',
    targetWingspan: 46, yawOffset: Math.PI / 2,
    minSpeed: 58, approachSpeed: 77, maxSpeed: 158, accel: 22,
    pitchRate: 0.80, rollRate: 1.12, yawRate: 0.48
  }
};

const AIRPORTS = {
  istanbul: {
    name: 'İstanbul Atatürk / Boğaz',
    code: 'ISL', rwyName: '35L', emoji: '🕌',
    finalSub: 'ISL Pist 35L • Marmara Yaklaşması',
    // Exact Atatürk Runway 35L South Threshold (intact 3000m black asphalt runway!)
    lat: 40.9633, lon: 28.8196, headingDeg: 354.4,
    // Exact Bosphorus Maiden's Tower -> 15 Temmuz Bridge scenic tour!
    cityLat: 41.0155, cityLon: 29.0005, cityHeadingDeg: 22,
    runwayLength: 2950, runwayWidth: 60, baseWind: 10
  },
  sf: {
    name: 'San Francisco Intl',
    code: 'SFO', rwyName: '28L', emoji: '🌉',
    finalSub: 'SFO RWY 28L • 1.8 km Final',
    // Exact SFO Runway 28L Threshold coordinates!
    lat: 37.6117, lon: -122.3579, headingDeg: 299.4,
    // Exact Downtown SF Embarcadero -> Golden Gate Bridge tour!
    cityLat: 37.7820, cityLon: -122.3880, cityHeadingDeg: 318,
    runwayLength: 3200, runwayWidth: 64, baseWind: 12
  }
};

// ============================================================================
// 3. STATE
// ============================================================================
const state = {
  lang: 'en',
  map: 'sf',
  aircraft: 'b737',
  weather: 'sunset',
  startMode: 'free', // Default to Bosphorus / Downtown Tour or Butter Approach
  assist: true,
  invertPitch: false,
  muted: false,
  isDaily: false,
  paused: false,
  autoApproach: false,

  phase: 'lobby',
  camMode: 0,

  // Local runway-aligned coordinates (origin = active anchor lat/lon, -Z = anchor heading!)
  anchorLat: 41.0155,
  anchorLon: 29.0005,
  anchorHeadingDeg: 22,

  pos: new THREE.Vector3(0, 115, 1650),
  vel: new THREE.Vector3(0, -2, -73),
  pitch: 0,
  roll: 0,
  yaw: 0,
  pitchVel: 0,
  rollVel: 0,
  yawVel: 0,
  speed: 73,
  throttle: 0.62,
  engineN1: 0.62,
  gearDown: true,
  flapsFull: true,
  onGround: false,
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
  gearAnim: 1.0,
  camOrbitYaw: 0,
  camOrbitPitch: 0.14,
  camZoom: 44,
  atcClimbSent: false
};

const keys = {};
const joy = { active: false, x: 0, y: 0 };
const mouseOrbit = { dragging: false, lastX: 0, lastY: 0 };

// MapLibre & Three.js Overlay Globals
let map = null;
let scene, camera, renderer, clock;
let aircraftGroup, loadedModelCache = {}, gearParts = null, strobeLights = [], particles = [];
let dirLight, hemiLight;
const gltfLoader = new GLTFLoader();

// Audio Globals
let audioCtx = null, engineGain = null, audioNodes = null;

// ============================================================================
// 4. GEOGRAPHIC PROJECTION HELPERS (Local Meters <-> Real World Lat/Lon)
// ============================================================================
function localToLngLat(lx, lz) {
  // In local frame: -Z is forward along anchorHeadingDeg, +X is right (anchorHeadingDeg + 90°)
  const hRad = THREE.MathUtils.degToRad(state.anchorHeadingDeg);
  const forwardM = -lz;
  const rightM = lx;

  const northM = forwardM * Math.cos(hRad) - rightM * Math.sin(hRad);
  const eastM = forwardM * Math.sin(hRad) + rightM * Math.cos(hRad);

  const dLat = northM / 111320;
  const dLon = eastM / (111320 * Math.cos(THREE.MathUtils.degToRad(state.anchorLat)));
  return [state.anchorLon + dLon, state.anchorLat + dLat];
}

// ============================================================================
// 5. INITIALIZATION (MAPLIBRE REAL EARTH + THREE.JS TRANSPARENT AIRCRAFT)
// ============================================================================
function detectInitialLanguage() {
  try {
    const lang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (lang.startsWith('tr') || tz === 'Europe/Istanbul' || tz === 'Asia/Istanbul') return 'tr';
  } catch (e) {}
  return 'en';
}

async function init() {
  state.lang = detectInitialLanguage();
  if (state.lang === 'tr') state.map = 'istanbul';
  state.startMode = 'approach';

  const savedCallsign = localStorage.getItem('butter_callsign') || '';
  const cEl = document.getElementById('inputCallsign');
  if (cEl && savedCallsign) cEl.value = savedCallsign;

  setupDailyChallengeBanner();
  initThreeOverlay();
  initMapLibreRealWorld();
  setupInputs();
  applyLanguage();
  syncLobbyUI();

  setLoadingProgress(50, state.lang === 'tr' ? 'Gerçek uydu haritası, OSM binaları ve uçak yükleniyor...' : 'Loading real satellite terrain, OSM buildings & aircraft...');
  try {
    await loadAircraftGLB(state.aircraft);
  } catch (e) {
    console.error('GLB warning:', e);
  }

  setLoadingProgress(100, state.lang === 'tr' ? 'Uçuşa hazır!' : 'Ready for departure!');
  setTimeout(() => {
    const veil = document.getElementById('loadingVeil');
    if (veil) {
      veil.style.opacity = '0';
      setTimeout(() => veil.classList.add('hidden'), 450);
    }
  }, 350);

  window.addEventListener('resize', onWindowResize);
  exposeGlobals();
  animate();
}

function setLoadingProgress(pct, text) {
  const bar = document.getElementById('loadingBar');
  const txt = document.getElementById('loadingStatus');
  if (bar) bar.style.width = pct + '%';
  if (txt) txt.textContent = text;
}

// Build crisp razor-sharp MapLibre GeoJSON vector runways aligned 1:1 with real satellite runways!
function buildRunwayGeoJSON() {
  const asphaltFeatures = [];
  const markingFeatures = [];

  Object.values(AIRPORTS).forEach(ap => {
    const hRad = THREE.MathUtils.degToRad(ap.headingDeg);
    const pt = (rightM, fwdM) => {
      const northM = fwdM * Math.cos(hRad) - rightM * Math.sin(hRad);
      const eastM = fwdM * Math.sin(hRad) + rightM * Math.cos(hRad);
      const dLat = northM / 111320;
      const dLon = eastM / (111320 * Math.cos(THREE.MathUtils.degToRad(ap.lat)));
      return [ap.lon + dLon, ap.lat + dLat];
    };
    const hw = ap.runwayWidth / 2;
    const len = ap.runwayLength;

    // 1. Crisp Asphalt Polygon
    asphaltFeatures.push({
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [[pt(-hw, -25), pt(hw, -25), pt(hw, len), pt(-hw, len), pt(-hw, -25)]]
      }
    });

    // 2. White Side Edge Stripes
    markingFeatures.push(
      { type: 'Feature', geometry: { type: 'LineString', coordinates: [pt(-hw + 2.2, 0), pt(-hw + 2.2, len)] } },
      { type: 'Feature', geometry: { type: 'LineString', coordinates: [pt(hw - 2.2, 0), pt(hw - 2.2, len)] } }
    );

    // 3. Piano-Key Threshold Bars (both ends)
    [-20, -14, -8, 8, 14, 20].forEach(rx => {
      markingFeatures.push({
        type: 'Feature',
        geometry: { type: 'LineString', coordinates: [pt(rx, 10), pt(rx, 46)] }
      });
    });

    // 4. Touchdown Aiming Blocks (300m down runway)
    [-12, 12].forEach(rx => {
      markingFeatures.push({
        type: 'Feature',
        geometry: { type: 'LineString', coordinates: [pt(rx, 280), pt(rx, 340)] }
      });
    });

    // 5. Crisp Dashed Centerline
    for (let z = 65; z < len - 60; z += 56) {
      markingFeatures.push({
        type: 'Feature',
        geometry: { type: 'LineString', coordinates: [pt(0, z), pt(0, z + 30)] }
      });
    }
  });

  return {
    asphalt: { type: 'FeatureCollection', features: asphaltFeatures },
    markings: { type: 'FeatureCollection', features: markingFeatures }
  };
}

// Initialize MapLibre GL JS with Esri World Imagery + AWS Terrarium DEM + Real OpenFreeMap OSM Buildings!
function initMapLibreRealWorld() {
  const ap = AIRPORTS[state.map];
  const rwyGeo = buildRunwayGeoJSON();
  map = new maplibregl.Map({
    container: 'mapContainer',
    interactive: false, // Flight physics + mouse orbit drive FreeCamera!
    maxPitch: 85,
    antialias: true,
    center: [ap.cityLon, ap.cityLat],
    zoom: 15,
    pitch: 72,
    bearing: ap.cityHeadingDeg,
    style: {
      version: 8,
      sources: {
        satellite: {
          type: 'raster',
          tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
          tileSize: 256,
          maxzoom: 18
        },
        terrainSource: {
          type: 'raster-dem',
          tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
          encoding: 'terrarium',
          tileSize: 256,
          maxzoom: 14
        },
        openmaptiles: {
          type: 'vector',
          url: 'https://tiles.openfreemap.org/planet'
        },
        runwayAsphalt: { type: 'geojson', data: rwyGeo.asphalt },
        runwayMarkings: { type: 'geojson', data: rwyGeo.markings }
      },
      layers: [
        {
          id: 'satellite-layer',
          type: 'raster',
          source: 'satellite',
          paint: { 'raster-brightness-min': 0.02, 'raster-saturation': 0.08, 'raster-contrast': 0.08 }
        },
        // Subtle crisp water tint over real Bosphorus / Marmara / SF Bay coastlines
        {
          id: 'water-tint',
          type: 'fill',
          source: 'openmaptiles',
          'source-layer': 'water',
          paint: {
            'fill-color': '#18446b',
            'fill-opacity': 0.48
          }
        },
        // Razor-Sharp Vector Runway Asphalt & Markings aligned 1:1 with real satellite runways!
        {
          id: 'runway-asphalt-layer',
          type: 'fill',
          source: 'runwayAsphalt',
          paint: { 'fill-color': '#1e242b', 'fill-opacity': 0.94 }
        },
        {
          id: 'runway-markings-layer',
          type: 'line',
          source: 'runwayMarkings',
          paint: {
            'line-color': '#f8fafc',
            'line-width': ['interpolate', ['linear'], ['zoom'], 14, 1.2, 18, 3.2, 20, 6.5],
            'line-opacity': 0.92
          }
        },
        // REAL OpenStreetMap 3D Buildings (Exact Istanbul Bosphorus, Historic Peninsula, Levent, SF Downtown!)
        {
          id: 'osm-real-buildings',
          type: 'fill-extrusion',
          source: 'openmaptiles',
          'source-layer': 'building',
          minzoom: 12,
          paint: {
            'fill-extrusion-color': [
              'interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 12],
              0, '#cbbba8',
              18, '#d4c3b0',
              40, '#9fb0c4',
              90, '#647d9c',
              180, '#476585'
            ],
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 12],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
            'fill-extrusion-opacity': 0.92
          }
        }
      ]
    }
  });

  map.on('style.load', () => {
    map.setTerrain({ source: 'terrainSource', exaggeration: 1.15 });
    applyMapAtmosphere();
  });
}

function applyMapAtmosphere() {
  if (!map || !map.isStyleLoaded()) return;
  const w = state.weather;
  if (w === 'sunset') {
    map.setSky({
      'sky-color': '#2b5876',
      'sky-horizon-blend': 0.55,
      'horizon-color': '#f5c396',
      'horizon-fog-blend': 0.5,
      'fog-color': '#d4b8a0',
      'fog-ground-blend': 0.35
    });
    map.setPaintProperty('satellite-layer', 'raster-brightness-max', 0.95);
    map.setPaintProperty('water-tint', 'fill-color', '#1b476e');
    dirLight.color.setHex(0xffe0b8); dirLight.intensity = 3.0;
    hemiLight.color.setHex(0xbae6fd); hemiLight.intensity = 1.25;
  } else if (w === 'day') {
    map.setSky({
      'sky-color': '#38bdf8',
      'sky-horizon-blend': 0.4,
      'horizon-color': '#e0f2fe',
      'horizon-fog-blend': 0.4,
      'fog-color': '#cfe8f7',
      'fog-ground-blend': 0.25
    });
    map.setPaintProperty('satellite-layer', 'raster-brightness-max', 1.0);
    map.setPaintProperty('water-tint', 'fill-color', '#0e4c7a');
    dirLight.color.setHex(0xffffff); dirLight.intensity = 3.2;
    hemiLight.color.setHex(0xe0f2fe); hemiLight.intensity = 1.35;
  } else if (w === 'night') {
    map.setSky({
      'sky-color': '#050918',
      'sky-horizon-blend': 0.5,
      'horizon-color': '#1e293b',
      'horizon-fog-blend': 0.6,
      'fog-color': '#0b1326',
      'fog-ground-blend': 0.45
    });
    map.setPaintProperty('satellite-layer', 'raster-brightness-max', 0.32);
    map.setPaintProperty('water-tint', 'fill-color', '#061124');
    dirLight.color.setHex(0x60a5fa); dirLight.intensity = 1.0;
    hemiLight.color.setHex(0x1e3a5f); hemiLight.intensity = 0.7;
  } else {
    map.setSky({
      'sky-color': '#334155',
      'sky-horizon-blend': 0.65,
      'horizon-color': '#64748b',
      'horizon-fog-blend': 0.75,
      'fog-color': '#475569',
      'fog-ground-blend': 0.55
    });
    map.setPaintProperty('satellite-layer', 'raster-brightness-max', 0.68);
    map.setPaintProperty('water-tint', 'fill-color', '#1a2c3d');
    dirLight.color.setHex(0x94a3b8); dirLight.intensity = 1.6;
    hemiLight.color.setHex(0x64748b); hemiLight.intensity = 0.9;
  }
}

// Transparent Three.js Overlay dedicated strictly to crisp PBR Aircraft, Animated Gear & Smoke
function initThreeOverlay() {
  const container = document.getElementById('gameCanvasWrap');
  scene = new THREE.Scene();

  // Matches MapLibre default vertical FOV (~36.87 deg) so perspective blends naturally!
  camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.5, 500);
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x334155, 1.3);
  scene.add(hemiLight);

  dirLight = new THREE.DirectionalLight(0xffe4c4, 3.0);
  dirLight.position.set(120, 180, 100);
  scene.add(dirLight);

  aircraftGroup = new THREE.Group();
  scene.add(aircraftGroup);

  clock = new THREE.Clock();
}

function onWindowResize() {
  if (camera && renderer) {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  if (map) map.resize();
}

// ============================================================================
// 6. REAL .GLB AIRCRAFT LOADER + ANIMATED RETRACTABLE LANDING GEAR
// ============================================================================
async function loadAircraftGLB(key) {
  const spec = FLEET[key];
  while (aircraftGroup.children.length > 0) aircraftGroup.remove(aircraftGroup.children[0]);
  strobeLights = [];

  let model;
  if (loadedModelCache[key]) {
    model = loadedModelCache[key].clone();
  } else {
    const gltf = await gltfLoader.loadAsync(spec.glbUrl);
    model = gltf.scene;
    model.traverse(obj => {
      if (obj.isMesh && obj.material && obj.material.roughness !== undefined) {
        obj.material.roughness = Math.min(obj.material.roughness, 0.42);
      }
    });

    const holder = new THREE.Group();
    model.rotation.y = spec.yawOffset;
    holder.add(model);
    holder.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(holder);
    const size = new THREE.Vector3();
    box.getSize(size);
    const scaleFactor = spec.targetWingspan / (Math.max(size.x, size.z) || 1);
    holder.scale.setScalar(scaleFactor);
    holder.updateMatrixWorld(true);

    const sb = new THREE.Box3().setFromObject(holder);
    const sc = new THREE.Vector3();
    sb.getCenter(sc);
    holder.position.set(-sc.x, -sb.min.y, -sc.z);

    const wrapper = new THREE.Group();
    wrapper.add(holder);
    loadedModelCache[key] = wrapper;
    model = wrapper.clone();
  }

  aircraftGroup.add(model);

  // Wingtip Nav & Strobe LEDs
  const halfSpan = spec.targetWingspan * 0.49;
  const redNav = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  redNav.position.set(-halfSpan, 2.8, 1.5);
  const grnNav = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  grnNav.position.set(halfSpan, 2.8, 1.5);
  const strobeL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  strobeL.position.set(-halfSpan, 2.8, 1.8);
  const strobeR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  strobeR.position.set(halfSpan, 2.8, 1.8);
  const beaconTop = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2222 }));
  beaconTop.position.set(0, 5.2, 0);

  aircraftGroup.add(redNav, grnNav, strobeL, strobeR, beaconTop);
  strobeLights.push(strobeL, strobeR, beaconTop);

  gearParts = buildAnimatedLandingGear(spec.targetWingspan);
  aircraftGroup.add(gearParts.group);
}

function buildAnimatedLandingGear(wingspan) {
  const group = new THREE.Group();
  const strutMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.35, metalness: 0.75 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
  const sc = wingspan / 36;

  const nosePivot = new THREE.Group();
  nosePivot.position.set(0, 2.3 * sc, -11.5 * sc);
  const noseStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * sc, 0.16 * sc, 2.5 * sc, 8), strutMat);
  noseStrut.position.y = -1.25 * sc;
  nosePivot.add(noseStrut);
  [-0.28, 0.28].forEach(wx => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * sc, 0.42 * sc, 0.22 * sc, 12), tireMat);
    tire.rotation.z = Math.PI / 2; tire.position.set(wx * sc, -2.35 * sc, 0);
    nosePivot.add(tire);
  });
  group.add(nosePivot);

  const leftPivot = new THREE.Group(); leftPivot.position.set(-3.4 * sc, 2.5 * sc, 1.4 * sc);
  const rightPivot = new THREE.Group(); rightPivot.position.set(3.4 * sc, 2.5 * sc, 1.4 * sc);
  [leftPivot, rightPivot].forEach(pv => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * sc, 0.2 * sc, 2.7 * sc, 8), strutMat);
    strut.position.y = -1.35 * sc; pv.add(strut);
    [-0.38, 0.38].forEach(wx => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.58 * sc, 0.58 * sc, 0.3 * sc, 12), tireMat);
      tire.rotation.z = Math.PI / 2; tire.position.set(wx * sc, -2.45 * sc, 0);
      pv.add(tire);
    });
    group.add(pv);
  });
  return { group, nosePivot, leftPivot, rightPivot };
}

// ============================================================================
// 7. FLIGHT LAUNCH, RESET & PHYSICS
// ============================================================================
function resetAircraftTransform() {
  const ap = AIRPORTS[state.map];
  const fl = FLEET[state.aircraft];

  if (state.startMode === 'free') {
    // Real Bosphorus Strait (Maiden's Tower -> 15 Temmuz Bridge) OR Downtown SF -> Golden Gate!
    state.anchorLat = ap.cityLat;
    state.anchorLon = ap.cityLon;
    state.anchorHeadingDeg = ap.cityHeadingDeg;
    state.pos.set(0, 240, 0);
    state.speed = fl.approachSpeed * 1.3;
    state.throttle = 0.72;
    state.gearDown = false;
    state.flapsFull = false;
    state.onGround = false;
    state.pitch = 0;
  } else if (state.startMode === 'runway') {
    state.anchorLat = ap.lat;
    state.anchorLon = ap.lon;
    state.anchorHeadingDeg = ap.headingDeg;
    state.pos.set(0, 2, -45);
    state.speed = 0;
    state.throttle = 0.0;
    state.gearDown = true;
    state.flapsFull = true;
    state.onGround = true;
    state.pitch = 0;
  } else {
    // Butter Landing Final Approach lined up on REAL satellite runway!
    state.anchorLat = ap.lat;
    state.anchorLon = ap.lon;
    state.anchorHeadingDeg = ap.headingDeg;
    state.pos.set(0, 112, 1650);
    state.speed = fl.approachSpeed;
    state.throttle = 0.62;
    state.gearDown = true;
    state.flapsFull = true;
    state.onGround = false;
    state.pitch = -0.03;
  }

  state.roll = 0; state.yaw = 0;
  state.pitchVel = 0; state.rollVel = 0; state.yawVel = 0;
  state.vel.set(0, state.onGround ? 0 : -2.2, -state.speed);

  if (!state.isDaily) {
    const wMult = state.weather === 'storm' ? 2.1 : (state.weather === 'night' ? 1.2 : 1.0);
    state.crosswind = Math.round((ap.baseWind + Math.random() * 5) * wMult) * (Math.random() > 0.5 ? 1 : -1);
  }

  state.rolloutTimer = 0;
  state.lastCalloutAlt = 999;
  state.gearAnim = state.gearDown ? 1.0 : 0.0;
  state.engineN1 = state.throttle;
  state.autoApproach = false;
  state.paused = false;
  state.atcClimbSent = false;
  state.camOrbitYaw = 0;
  state.camOrbitPitch = 0.12;
  state.camZoom = 52;

  // Update Live Minimap Satellite Tile
  const z = 13, n = Math.pow(2, z);
  const tx = Math.floor(((state.anchorLon + 180) / 360) * n);
  const latRad = THREE.MathUtils.degToRad(state.anchorLat);
  const ty = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
  const mmImg = document.getElementById('minimapImg');
  if (mmImg) mmImg.src = ESRI_SAT_URL(z, tx, ty);

  const mobSlider = document.getElementById('mobThrottleSlider');
  if (mobSlider) mobSlider.value = Math.round(state.throttle * 100);

  document.getElementById('autoApproachCard')?.classList.add('hidden');
  document.getElementById('atcRadioBar')?.classList.add('hidden');
  updateSystemsUI();
}

function launchFlight() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  saveCallsign();
  initAudio();
  state.phase = 'flying';
  resetAircraftTransform();
  applyMapAtmosphere();

  document.getElementById('lobbyOverlay').classList.add('hidden');
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('flightHud').classList.remove('hidden');

  const ap = AIRPORTS[state.map];
  const fl = FLEET[state.aircraft];
  document.getElementById('hudPlaneTag').textContent = fl.shortName;
  document.getElementById('hudAirportName').textContent = ap.name;

  state.tutStep = 0;
  state.tutSkipped = false;
  updateInteractiveTutorial();
  if (window.innerWidth >= 640 && state.startMode !== 'free') {
    document.getElementById('hudTutorialBar')?.classList.remove('hidden');
  } else {
    document.getElementById('hudTutorialBar')?.classList.add('hidden');
  }

  applyLanguage();
  if (engineGain && !state.muted) engineGain.gain.setTargetAtTime(0.55, audioCtx.currentTime, 0.25);

  setTimeout(() => {
    if (state.phase !== 'flying') return;
    const w = Math.abs(state.crosswind);
    if (state.startMode === 'approach') transmitAtc(I18N[state.lang].atcMsgs.approach(ap.rwyName, w));
    else if (state.startMode === 'free') transmitAtc(I18N[state.lang].atcMsgs.city());
    else transmitAtc(I18N[state.lang].atcMsgs.takeoff(ap.rwyName, w));
  }, 650);
}

function retryApproach() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  state.phase = 'flying';
  state.tutStep = 0;
  resetAircraftTransform();
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('flightHud').classList.remove('hidden');
  if (window.innerWidth >= 640 && !state.tutSkipped && state.startMode !== 'free') {
    document.getElementById('hudTutorialBar')?.classList.remove('hidden');
    updateInteractiveTutorial();
  }
  if (engineGain && !state.muted) engineGain.gain.setTargetAtTime(0.55, audioCtx.currentTime, 0.15);
}

function returnToLobby() {
  state.phase = 'lobby';
  state.isDaily = false;
  silenceEngineAudio();
  document.getElementById('flightHud').classList.add('hidden');
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('lobbyOverlay').classList.remove('hidden');
  resetAircraftTransform();
}

function updateFlightPhysics(dt) {
  const fl = FLEET[state.aircraft];
  const ap = AIRPORTS[state.map];

  let pitchIn = 0, rollIn = 0, yawIn = 0;
  const pullUp = state.invertPitch ? (keys['KeyW'] || keys['ArrowUp']) : (keys['KeyS'] || keys['ArrowDown']);
  const pushDn = state.invertPitch ? (keys['KeyS'] || keys['ArrowDown']) : (keys['KeyW'] || keys['ArrowUp']);

  if (pullUp) pitchIn += 1;
  if (pushDn) pitchIn -= 1;
  if (keys['KeyA'] || keys['ArrowLeft']) rollIn += 1;
  if (keys['KeyD'] || keys['ArrowRight']) rollIn -= 1;
  if (keys['KeyQ']) yawIn += 1;
  if (keys['KeyE']) yawIn -= 1;

  if (keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyX'] || keys['x'] || keys['KeyR']) {
    state.throttle = Math.min(1, state.throttle + 0.52 * dt);
  }
  if (keys['ControlLeft'] || keys['ControlRight'] || keys['KeyZ'] || keys['z'] || keys['KeyF']) {
    state.throttle = Math.max(0, state.throttle - 0.52 * dt);
  }

  if (joy.active) {
    rollIn -= joy.x;
    pitchIn += state.invertPitch ? -joy.y : joy.y;
  }
  pitchIn = Math.max(-1, Math.min(1, pitchIn));
  rollIn = Math.max(-1, Math.min(1, rollIn));

  if (state.phase === 'flying') {
    const spoolRate = state.throttle > state.engineN1 ? 0.28 : 0.36;
    state.engineN1 += Math.sign(state.throttle - state.engineN1) * Math.min(Math.abs(state.throttle - state.engineN1), spoolRate * dt);

    if (state.onGround) {
      const massAccel = state.aircraft === 'b787' ? 4.4 : 5.4;
      const rollingDrag = state.speed * 0.018;
      const brakeDrag = state.throttle < 0.05 ? 6.5 : 0;
      const accel = Math.pow(state.engineN1, 1.35) * massAccel - rollingDrag - brakeDrag;
      state.speed = Math.max(0, Math.min(fl.maxSpeed, state.speed + accel * dt));
      state.yaw += (yawIn * 0.45 + rollIn * 0.22) * dt;
      if (state.assist && Math.abs(yawIn) < 0.05 && Math.abs(rollIn) < 0.05) {
        state.yaw = THREE.MathUtils.lerp(state.yaw, 0, 2.5 * dt);
        state.pos.x = THREE.MathUtils.lerp(state.pos.x, 0, 1.5 * dt);
      }
      state.roll = THREE.MathUtils.lerp(state.roll, 0, 6 * dt);

      const liftAuth = Math.max(0, Math.min(1, (state.speed - 58) / 14));
      if (liftAuth > 0.15 && pitchIn > 0.05) {
        state.pitchVel += (pitchIn * 0.26 * liftAuth - state.pitchVel) * Math.min(1, 3.0 * dt);
      } else {
        state.pitchVel += (0 - state.pitchVel) * Math.min(1, 4.5 * dt);
      }
      state.pitch = Math.max(0, Math.min(0.24, state.pitch + state.pitchVel * dt));
      if (state.pitch > 0.085 && state.speed > 64) state.onGround = false;
      else if (pitchIn <= 0.05) state.pitch = THREE.MathUtils.lerp(state.pitch, 0, 3.0 * dt);

      const fwd = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(0, state.yaw, 0, 'YXZ'));
      state.vel.copy(fwd).multiplyScalar(state.speed);
      state.pos.addScaledVector(state.vel, dt);
      state.pos.y = 2;
    } else {
      // ILS CAT III Autopilot (İNİŞE GEÇ)
      if (state.autoApproach && state.startMode !== 'free') {
        const onFinalCone = state.pos.z > -150 && Math.abs(state.pos.x) < 1200;
        let desiredYaw = 0, distToRwy = Math.max(0, state.pos.z + 180);

        if (onFinalCone) {
          const effW = state.crosswind + (state.weather === 'storm' ? state.windGust * 1.7 : state.windGust * 0.4);
          const crabYaw = Math.atan2(effW * 0.14, Math.max(40, state.speed));
          desiredYaw = Math.max(-0.48, Math.min(0.48, state.pos.x * 0.0028)) + crabYaw;
        } else {
          const dx = -state.pos.x, dz = 1650 - state.pos.z;
          desiredYaw = Math.atan2(-dx, -dz);
          distToRwy = Math.hypot(dx, dz) + 1650;
        }

        let yawErr = desiredYaw - state.yaw;
        while (yawErr > Math.PI) yawErr -= Math.PI * 2;
        while (yawErr < -Math.PI) yawErr += Math.PI * 2;

        const inFlare = onFinalCone && state.pos.z < 120 && state.pos.y < 16;
        if (inFlare) {
          state.throttle = THREE.MathUtils.lerp(state.throttle, 0.12, 2.5 * dt);
        } else {
          const targetAirspeed = distToRwy > 900 ? fl.approachSpeed * 1.06 : fl.approachSpeed * 0.98;
          state.throttle = Math.max(0.45, Math.min(0.95, state.throttle + (targetAirspeed - state.speed) * 0.03 * dt));
        }

        if (!state.flapsFull && distToRwy < 3800) { state.flapsFull = true; updateSystemsUI(); }
        if (!state.gearDown && distToRwy < 3200) { state.gearDown = true; playHydraulicServo(); updateSystemsUI(); }

        if (Math.abs(rollIn) < 0.05) {
          state.roll = THREE.MathUtils.lerp(state.roll, Math.max(-0.36, Math.min(0.36, yawErr * 1.8)), 3.2 * dt);
          if (onFinalCone && Math.abs(state.pos.x) < 120) {
            state.yaw = THREE.MathUtils.lerp(state.yaw, desiredYaw, 2.2 * dt);
            state.pos.x = THREE.MathUtils.lerp(state.pos.x, 0, 0.45 * dt);
          }
        }
        if (Math.abs(pitchIn) < 0.05) {
          const idealAlt = onFinalCone
            ? Math.max(2, Math.min(340, (state.pos.z + 180) * 0.062))
            : Math.max(140, Math.min(340, distToRwy * 0.068));
          const targetPitch = inFlare ? 0.042 : Math.max(-0.09, Math.min(0.11, (idealAlt - state.pos.y) * 0.0028 - 0.014));
          state.pitch = THREE.MathUtils.lerp(state.pitch, targetPitch, 2.4 * dt);
        }
      }

      // Airborne Aerodynamics with Realistic Angular Inertia
      const inertiaResp = state.aircraft === 'b787' ? 2.6 : 3.4;
      state.pitchVel += (pitchIn * fl.pitchRate * 0.72 - state.pitchVel) * Math.min(1, inertiaResp * dt);
      state.rollVel += (rollIn * fl.rollRate * 0.82 - state.rollVel) * Math.min(1, (inertiaResp + 0.8) * dt);
      state.yawVel += (yawIn * fl.yawRate - state.yawVel) * Math.min(1, 3.5 * dt);

      state.pitch += state.pitchVel * dt;
      state.roll += state.rollVel * dt;
      state.yaw += state.yawVel * dt;

      if (state.assist && !state.autoApproach) {
        if (Math.abs(rollIn) < 0.05) state.roll *= Math.pow(0.24, dt);
        if (Math.abs(pitchIn) < 0.05) state.pitch = THREE.MathUtils.lerp(state.pitch, -0.01, 0.32 * dt);
      }

      state.pitch = Math.max(-0.52, Math.min(0.52, state.pitch));
      state.roll = Math.max(-1.02, Math.min(1.02, state.roll));
      state.yaw += Math.sin(state.roll) * 0.55 * dt;

      const targetSpd = fl.minSpeed * 0.68 + state.engineN1 * (fl.maxSpeed - fl.minSpeed * 0.68);
      let drag = 1.0 + (state.flapsFull ? 0.14 : 0) + (state.gearDown ? 0.08 : 0);
      state.speed += ((targetSpd / drag) - state.speed) * (fl.accel * (state.aircraft === 'b787' ? 0.015 : 0.02)) * dt - Math.sin(state.pitch) * 15.0 * dt;
      state.speed = Math.max(36, Math.min(fl.maxSpeed, state.speed));

      const euler = new THREE.Euler(state.pitch, state.yaw, state.roll, 'YXZ');
      state.vel.copy(new THREE.Vector3(0, 0, -1).applyEuler(euler)).multiplyScalar(state.speed);
      const stallRatio = Math.max(0, 1 - (state.speed / fl.minSpeed));
      state.vel.y += (state.flapsFull ? -1.1 : -0.7) - stallRatio * 12.0;

      state.windGust = Math.sin(clock.elapsedTime * 0.85) * 3.0 + Math.cos(clock.elapsedTime * 1.9) * 1.5;
      state.pos.x += (state.crosswind + (state.weather === 'storm' ? state.windGust * 1.6 : state.windGust * 0.4)) * 0.12 * dt;
      state.pos.addScaledVector(state.vel, dt);

      const aglFt = Math.max(0, (state.pos.y - 2) * 3.28084);
      checkGpwsCallouts(aglFt);

      if (!state.atcClimbSent && state.startMode === 'runway' && aglFt > 85) {
        state.atcClimbSent = true;
        transmitAtc(I18N[state.lang].atcMsgs.airborne());
      }

      // Ground / Runway Touchdown Detection
      if (state.pos.y <= 2.4) {
        if (state.startMode === 'free') {
          // Gentle floor bounce over Bosphorus/City so tour stays fun
          state.pos.y = 28;
          state.pitch = Math.max(0.05, state.pitch);
        } else {
          const overRwyX = Math.abs(state.pos.x) <= (ap.runwayWidth / 2 + 8);
          const overRwyZ = state.pos.z <= 50 && state.pos.z >= -(ap.runwayLength + 40);
          if (overRwyX && overRwyZ) handleRunwayTouchdown(ap);
          else handleCrash(I18N[state.lang].crashReasons.offRunway);
        }
      }
    }
    if (state.phase === 'flying') updateAudioEngine();
  } else if (state.phase === 'rollout') {
    state.rolloutTimer += dt;
    state.pitch = THREE.MathUtils.lerp(state.pitch, 0, 4.5 * dt);
    state.roll = THREE.MathUtils.lerp(state.roll, 0, 5.0 * dt);
    state.yaw = THREE.MathUtils.lerp(state.yaw, 0, 4.0 * dt);
    state.speed = Math.max(0, state.speed - 28 * dt);
    state.pos.z -= state.speed * dt;
    state.pos.x = THREE.MathUtils.lerp(state.pos.x, 0, 1.2 * dt);
    state.pos.y = 2;
    if (state.rolloutTimer >= 1.5 || state.speed <= 2) {
      state.phase = 'ended';
      showScorecardModal();
    }
  }

  // Blink Aviation Strobes
  const blink = (Math.floor(clock.elapsedTime * 2.2) % 2 === 0);
  strobeLights.forEach((s, i) => { s.visible = i === 2 ? !blink : blink; });

  // Animate 3D Retractable Landing Gear
  const gearTarget = state.gearDown ? 1.0 : 0.0;
  state.gearAnim += Math.sign(gearTarget - state.gearAnim) * Math.min(Math.abs(gearTarget - state.gearAnim), dt * 0.65);
  if (gearParts) {
    const t = state.gearAnim;
    gearParts.group.visible = t > 0.02;
    gearParts.nosePivot.rotation.x = -(1 - t) * (Math.PI * 0.52);
    gearParts.leftPivot.rotation.z = (1 - t) * (Math.PI * 0.52);
    gearParts.rightPivot.rotation.z = -(1 - t) * (Math.PI * 0.52);
  }
}

// ============================================================================
// 8. SYNC MAPLIBRE REAL-WORLD CAMERA (jumpTo) & THREE.JS AIRCRAFT OVERLAY
// ============================================================================
function syncCameras(dt) {
  if (!map || state.phase === 'lobby') return;

  const euler = new THREE.Euler(state.pitch, state.yaw, state.roll, 'YXZ');
  const dist = state.camZoom;
  const altM = Math.max(0, state.pos.y - 2);

  let camOffsetLocal = new THREE.Vector3(0, 11, dist);
  let showPlane = true;
  let mapBearing = (state.anchorHeadingDeg - THREE.MathUtils.radToDeg(state.yaw) + 360) % 360;
  // Exact Web Mercator altitude-to-zoom mapping:
  // On runway (altM = 0): zoom ~20.2 (camera ~55m behind plane on real asphalt!)
  // Final approach (altM = 110m): zoom ~16.9
  // Bosphorus / City tour (altM = 240m): zoom ~15.8
  let mapZoom = Math.max(12.2, Math.min(20.4, 20.25 - Math.log2(1 + altM / 11)));
  let mapPitch = Math.max(58, Math.min(84, 82.5 - Math.min(9, altM * 0.03)));
  let aheadMeters = 14 + altM * 1.45;

  if (state.camMode === 0) {
    // 0: Follow + 360° Left-Click Mouse Orbit!
    const cy = state.yaw + state.camOrbitYaw;
    const cp = state.pitch * 0.25 + state.camOrbitPitch;
    camOffsetLocal.set(Math.sin(cy) * Math.cos(cp) * dist, Math.sin(cp) * dist + 5, Math.cos(cy) * Math.cos(cp) * dist);
    mapBearing = (state.anchorHeadingDeg - THREE.MathUtils.radToDeg(cy) + 360) % 360;
    const basePitch = 82.5 - Math.min(8, altM * 0.025);
    mapPitch = Math.max(12, Math.min(84, basePitch - THREE.MathUtils.radToDeg(state.camOrbitPitch) * 0.85 + THREE.MathUtils.radToDeg(state.pitch) * 0.6));
  } else if (state.camMode === 1) {
    // 1: Cockpit View
    showPlane = false;
    mapPitch = Math.max(20, Math.min(84, 82 + THREE.MathUtils.radToDeg(state.pitch)));
    aheadMeters = 28 + altM * 1.85;
  } else if (state.camMode === 2) {
    // 2: Wing Window View
    camOffsetLocal = new THREE.Vector3(-22, 4.5, 8).applyEuler(euler);
    mapPitch = 78;
  } else if (state.camMode === 3) {
    // 3: Tower View
    camOffsetLocal.set(90, 28, -45);
    mapPitch = 72;
  } else if (state.camMode === 4) {
    // 4: Auto Cinematic 360° Orbit
    const a = clock.elapsedTime * 0.35;
    camOffsetLocal.set(Math.sin(a) * 52, 14, Math.cos(a) * 52);
    mapBearing = (state.anchorHeadingDeg - THREE.MathUtils.radToDeg(state.yaw + a) + 360) % 360;
    mapPitch = 74;
  } else if (state.camMode === 5) {
    // 5: Flyby
    camOffsetLocal = new THREE.Vector3(24, 6, -48).applyEuler(euler);
    mapBearing = (mapBearing + 180) % 360;
    mapPitch = 78;
  } else {
    // 6: Top-Down Satellite Overview
    camOffsetLocal.set(0, 140, 12);
    mapPitch = 0;
    aheadMeters = 0;
    mapZoom = Math.max(11.5, Math.min(17.5, mapZoom - 1.8));
  }

  // 1. Update Real-World MapLibre Camera cleanly (Zero errors, smooth 60 FPS!)
  const bRad = THREE.MathUtils.degToRad(mapBearing);
  const [planeLon, planeLat] = localToLngLat(state.pos.x, state.pos.z);
  const centerLat = planeLat + (aheadMeters * Math.cos(bRad)) / 111320;
  const centerLon = planeLon + (aheadMeters * Math.sin(bRad)) / (111320 * Math.cos(THREE.MathUtils.degToRad(planeLat)));

  map.jumpTo({
    center: [centerLon, centerLat],
    zoom: mapZoom,
    bearing: mapBearing,
    pitch: mapPitch
  });

  // 2. Sync Transparent Three.js Aircraft Overlay Camera
  aircraftGroup.visible = showPlane;
  aircraftGroup.position.set(0, 0, 0);
  aircraftGroup.rotation.set(state.pitch, state.yaw, state.roll, 'YXZ');

  camera.position.copy(camOffsetLocal);
  camera.lookAt(0, 2.2, 0);
}

// ============================================================================
// 9. TOUCHDOWN SCORING, HUD, AUDIO & ATC RADIO
// ============================================================================
function handleRunwayTouchdown(ap) {
  const fpm = Math.round(Math.abs(Math.min(0, state.vel.y)) * 196.85);
  const gForce = +(1.0 + Math.abs(Math.min(0, state.vel.y)) * 0.14).toFixed(2);
  const centerErr = +Math.abs(state.pos.x).toFixed(1);
  const bankDeg = Math.abs(THREE.MathUtils.radToDeg(state.roll));

  if (!state.gearDown || bankDeg > 22 || fpm > 650) {
    const cr = I18N[state.lang].crashReasons;
    handleCrash(!state.gearDown ? cr.gearUp : (fpm > 650 ? `${fpm} FPM (${cr.hardImpact})` : cr.wingStrike));
    return;
  }

  playTireScreech(Math.min(1, fpm / 340));

  const fpmScore = Math.max(0, 100 - Math.max(0, fpm - 22) * 0.17);
  const centerPen = Math.min(20, centerErr * 0.95);
  const bonus = (state.weather === 'storm' ? 6 : (state.weather === 'night' ? 3 : 0)) + (state.assist ? 0 : 4);
  const totalScore = Math.round(Math.max(10, Math.min(100, fpmScore - centerPen + bonus)));

  let rankKey = fpm <= 58 ? 'butter' : (fpm <= 125 ? 'smooth' : (fpm <= 220 ? 'firm' : (fpm <= 380 ? 'hard' : 'ryanair')));
  state.touchdownFpm = fpm; state.touchdownG = gForce; state.touchdownCenterErr = centerErr;
  state.touchdownScore = totalScore; state.touchdownRankKey = rankKey;

  if (rankKey === 'butter') {
    speakCallout('Butter!');
    showHudAlert(`🧈 PURE BUTTER! -${fpm} FPM`, 'bg-amber-400 text-slate-950');
  } else if (rankKey === 'ryanair') {
    showHudAlert(`💀 RYANAIR CERTIFIED! -${fpm} FPM`, 'bg-red-500 text-white');
  }
  transmitAtc(I18N[state.lang].atcMsgs.landed(totalScore));

  state.phase = 'rollout';
  state.rolloutTimer = 0;
  state.pos.y = 2;

  if (totalScore >= 50) {
    submitScoreToFirebase({
      callsign: getCallsign(), score: totalScore, fpm, gForce,
      map: state.map, aircraft: state.aircraft, weather: state.weather, rank: rankKey, ts: Date.now()
    });
  }
}

function handleCrash(reason) {
  state.phase = 'ended';
  state.touchdownFpm = Math.round(Math.abs(state.vel.y) * 196.85);
  state.touchdownG = +(1.0 + Math.abs(state.vel.y) * 0.25).toFixed(2);
  state.touchdownCenterErr = +Math.abs(state.pos.x).toFixed(1);
  state.touchdownScore = 0; state.touchdownRankKey = 'crash';
  playCrashSound();
  silenceEngineAudio();
  showScorecardModal(reason);
}

function drawScrollingTape(canvasId, currentVal, step, pixelsPerUnit, color) {
  const c = document.getElementById(canvasId);
  if (!c) return;
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.fillStyle = color;
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';

  const startVal = Math.floor((currentVal - 120 / pixelsPerUnit) / step) * step;
  const endVal = Math.ceil((currentVal + 120 / pixelsPerUnit) / step) * step;
  for (let v = startVal; v <= endVal; v += step) {
    if (v < 0) continue;
    const y = h / 2 - (v - currentVal) * pixelsPerUnit;
    if (y < -10 || y > h + 10) continue;
    ctx.beginPath(); ctx.moveTo(w - 10, y); ctx.lineTo(w, y); ctx.stroke();
    ctx.fillText(String(v), w - 14, y + 3.5);
  }
}

function drawCompassTape(hdgDeg) {
  const c = document.getElementById('compassTapeCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';

  const cardinals = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
  const startDeg = Math.floor((hdgDeg - 55) / 10) * 10;
  const endDeg = Math.ceil((hdgDeg + 55) / 10) * 10;
  for (let d = startDeg; d <= endDeg; d += 10) {
    const x = w / 2 + (d - hdgDeg) * 2.4;
    if (x < -10 || x > w + 10) continue;
    const norm = ((d % 360) + 360) % 360;
    const isMajor = norm % 30 === 0;
    ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x, isMajor ? h - 7 : h - 4); ctx.stroke();
    if (isMajor) {
      ctx.fillStyle = cardinals[norm] ? '#fb923c' : '#cbd5e1';
      ctx.fillText(cardinals[norm] || String(norm / 10).padStart(2, '0'), x, h - 10);
    }
  }
}

function updateHud() {
  if (state.phase !== 'flying' && state.phase !== 'rollout') return;
  const ap = AIRPORTS[state.map], fl = FLEET[state.aircraft], dict = I18N[state.lang];

  const knots = Math.round(state.speed * 1.94384);
  const altFt = Math.max(0, Math.round((state.pos.y - 2) * 3.28084));
  const fpm = Math.round(state.vel.y * 196.85);
  const hdg = Math.round(((state.anchorHeadingDeg - THREE.MathUtils.radToDeg(state.yaw)) % 360 + 360) % 360);
  const distM = Math.max(0, state.pos.z);

  document.getElementById('hudSpeedBox').textContent = knots;
  document.getElementById('hudMachBox').textContent = `M ${(state.speed / 340).toFixed(2)}`;
  document.getElementById('hudAltBox').textContent = altFt;
  document.getElementById('hudVsiBox').textContent = `${fpm > 0 ? '+' : ''}${fpm} fpm`;
  document.getElementById('hudRaBox').textContent = `RA ${altFt}`;
  document.getElementById('hudHeadingBox').textContent = `${String(hdg).padStart(3, '0')}°`;
  document.getElementById('hudRwyMeta').textContent = `${ap.code} ${ap.rwyName} • ${distM >= 1000 ? (distM / 1000).toFixed(1) + ' km' : Math.round(distM) + ' m'} • ${dict.windShort} ${Math.abs(state.crosswind)}kt`;

  drawScrollingTape('speedTapeCanvas', knots, 20, 1.4, '#cbd5e1');
  drawScrollingTape('altTapeCanvas', altFt, 100, 0.28, '#cbd5e1');
  drawCompassTape(hdg);

  const n1 = Math.round(21 + state.engineN1 * 78);
  const dashOffset = 113 - (n1 / 100) * 113;
  ['1', '2'].forEach(i => {
    const arc = document.getElementById('n1Arc' + i), val = document.getElementById('n1Val' + i);
    if (arc) { arc.style.strokeDashoffset = dashOffset; arc.style.stroke = n1 > 92 ? '#fb923c' : '#34d399'; }
    if (val) val.textContent = n1;
  });
  document.getElementById('hudThrText').textContent = `${dict.thrShort} ${Math.round(state.throttle * 100)}%`;

  // Auto-Approach Pill & Card
  const btnAp = document.getElementById('btnAutoApproach'), cardAp = document.getElementById('autoApproachCard');
  if (btnAp && cardAp) {
    if (!state.onGround && state.phase === 'flying' && state.startMode !== 'free') {
      if (state.autoApproach) {
        btnAp.classList.add('hidden'); cardAp.classList.remove('hidden');
        const dx = -state.pos.x, dz = -120 - state.pos.z;
        let yawErr = Math.atan2(-dx, -dz) - state.yaw;
        while (yawErr > Math.PI) yawErr -= Math.PI * 2;
        while (yawErr < -Math.PI) yawErr += Math.PI * 2;
        const degErr = THREE.MathUtils.radToDeg(yawErr);
        document.getElementById('apDirArrow').style.transform = `rotate(${Math.max(-90, Math.min(90, -degErr * 2))}deg)`;
        document.getElementById('apDirText').textContent = degErr < -6 ? dict.apTurnRight : (degErr > 6 ? dict.apTurnLeft : dict.apAligned);
        document.getElementById('apAutoThrBadge').textContent = dict.apAutoThr;
        document.getElementById('apMetaText').textContent = `${(Math.hypot(dx, dz) / 1000).toFixed(1)} km • ${knots} kt`;
      } else {
        cardAp.classList.add('hidden'); btnAp.classList.remove('hidden'); btnAp.textContent = dict.autoApproachBtn;
      }
    } else {
      btnAp.classList.add('hidden'); cardAp.classList.add('hidden');
    }
  }

  // Minimap Dot
  const dot = document.getElementById('minimapPlaneDot');
  if (dot) {
    dot.style.left = (50 + Math.max(-42, Math.min(42, (state.pos.x / 1800) * 50))) + '%';
    dot.style.top = (50 + Math.max(-42, Math.min(42, ((state.pos.z + 600) / 2600) * 50))) + '%';
    dot.style.transform = `translate(-50%,-50%) rotate(${-THREE.MathUtils.radToDeg(state.yaw)}deg)`;
  }

  // PAPI
  const slopeDeg = THREE.MathUtils.radToDeg(Math.atan2(Math.max(0, state.pos.y), Math.max(20, state.pos.z + 340)));
  const whites = slopeDeg > 4.6 ? 4 : (slopeDeg > 3.7 ? 3 : (slopeDeg >= 2.5 ? 2 : (slopeDeg >= 1.7 ? 1 : 0)));
  const papiEl = document.getElementById('hudPapiLights');
  if (papiEl) {
    for (let i = 0; i < 4; i++) {
      papiEl.children[i].className = i < whites
        ? 'w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_8px_#fff]'
        : 'w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]';
    }
  }

  updateInteractiveTutorial();
  if (!state.onGround && state.phase === 'flying' && state.speed < fl.minSpeed * 0.92 && altFt > 35) {
    showHudAlert(dict.stallWarn, 'bg-red-600 text-white');
  }
}

let alertTimer = null;
function showHudAlert(text, cls) {
  const el = document.getElementById('hudAlertBanner');
  if (!el) return;
  el.textContent = text;
  el.className = `absolute top-44 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full font-mono-hud font-black text-xs sm:text-sm tracking-widest uppercase shadow-2xl ${cls}`;
  el.classList.remove('hidden');
  clearTimeout(alertTimer);
  alertTimer = setTimeout(() => el.classList.add('hidden'), 1800);
}

// 5-Layer Procedural Jet Audio + ATC Radio Squelch
function createNoiseBuffer(ctx, seconds = 2.0, pink = true) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (pink) { b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; data[i] = (b0 + b1 + b2 + w * 0.06) * 2.2; }
    else data[i] = w;
  }
  return buf;
}

function initAudio() {
  if (audioCtx) { if (audioCtx.state === 'suspended') audioCtx.resume(); return; }
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const masterGain = audioCtx.createGain();
    masterGain.gain.value = 0; masterGain.connect(audioCtx.destination);
    engineGain = masterGain;

    const pinkBuf = createNoiseBuffer(audioCtx, 2.5, true);
    const whiteBuf = createNoiseBuffer(audioCtx, 2.0, false);

    const roarSrc = audioCtx.createBufferSource(); roarSrc.buffer = pinkBuf; roarSrc.loop = true;
    const roarFilter = audioCtx.createBiquadFilter(); roarFilter.type = 'lowpass'; roarFilter.frequency.value = 260;
    const roarGain = audioCtx.createGain(); roarGain.gain.value = 0.25;
    roarSrc.connect(roarFilter); roarFilter.connect(roarGain); roarGain.connect(masterGain); roarSrc.start();

    const fanOsc1 = audioCtx.createOscillator(), fanOsc2 = audioCtx.createOscillator();
    fanOsc1.type = 'triangle'; fanOsc2.type = 'sine'; fanOsc1.frequency.value = 420; fanOsc2.frequency.value = 426;
    const fanFilter = audioCtx.createBiquadFilter(); fanFilter.type = 'bandpass'; fanFilter.frequency.value = 720; fanFilter.Q.value = 2.4;
    const fanGain = audioCtx.createGain(); fanGain.gain.value = 0.03;
    fanOsc1.connect(fanFilter); fanOsc2.connect(fanFilter); fanFilter.connect(fanGain); fanGain.connect(masterGain);
    fanOsc1.start(); fanOsc2.start();

    const windSrc = audioCtx.createBufferSource(); windSrc.buffer = whiteBuf; windSrc.loop = true;
    const windFilter = audioCtx.createBiquadFilter(); windFilter.type = 'bandpass'; windFilter.frequency.value = 950;
    const windGain = audioCtx.createGain(); windGain.gain.value = 0.01;
    windSrc.connect(windFilter); windFilter.connect(windGain); windGain.connect(masterGain); windSrc.start();

    const rumbleSrc = audioCtx.createBufferSource(); rumbleSrc.buffer = pinkBuf; rumbleSrc.loop = true;
    const rumbleFilter = audioCtx.createBiquadFilter(); rumbleFilter.type = 'lowpass'; rumbleFilter.frequency.value = 75;
    const rumbleGain = audioCtx.createGain(); rumbleGain.gain.value = 0;
    rumbleSrc.connect(rumbleFilter); rumbleFilter.connect(rumbleGain); rumbleGain.connect(masterGain); rumbleSrc.start();

    audioNodes = { masterGain, roarFilter, roarGain, fanOsc1, fanOsc2, fanFilter, fanGain, windFilter, windGain, rumbleGain };
  } catch (e) {}
}

function silenceEngineAudio() {
  if (audioCtx && engineGain) {
    try { engineGain.gain.cancelScheduledValues(audioCtx.currentTime); engineGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.04); } catch (e) {}
  }
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
}

function updateAudioEngine() {
  if (!audioCtx || !audioNodes) return;
  const now = audioCtx.currentTime;
  if (state.muted || state.paused || (state.phase !== 'flying' && state.phase !== 'rollout')) {
    audioNodes.masterGain.gain.setTargetAtTime(0, now, 0.05); return;
  }
  audioNodes.masterGain.gain.setTargetAtTime(0.62, now, 0.15);
  const thr = state.engineN1, knots = state.speed * 1.94384;
  audioNodes.roarFilter.frequency.setTargetAtTime(150 + thr * 520, now, 0.12);
  audioNodes.roarGain.gain.setTargetAtTime(0.10 + Math.pow(thr, 1.4) * 0.42, now, 0.12);
  const f = 320 + thr * 980;
  audioNodes.fanOsc1.frequency.setTargetAtTime(f, now, 0.12);
  audioNodes.fanOsc2.frequency.setTargetAtTime(f * 1.015, now, 0.12);
  audioNodes.fanFilter.frequency.setTargetAtTime(f * 1.15, now, 0.12);
  audioNodes.fanGain.gain.setTargetAtTime(0.015 + thr * 0.045, now, 0.12);
  audioNodes.windFilter.frequency.setTargetAtTime(650 + knots * 4.5, now, 0.15);
  audioNodes.windGain.gain.setTargetAtTime(Math.max(0, Math.min(0.24, (knots - 60) / 850)), now, 0.15);
  const onRwy = (state.onGround || state.phase === 'rollout') && state.speed > 5;
  audioNodes.rumbleGain.gain.setTargetAtTime(onRwy ? Math.min(0.45, state.speed * 0.008) : 0, now, 0.08);
}

function playHydraulicServo() {
  if (!audioCtx || state.muted) return;
  try {
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain(), bp = audioCtx.createBiquadFilter();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(185, audioCtx.currentTime); osc.frequency.linearRampToValueAtTime(240, audioCtx.currentTime + 0.35);
    bp.type = 'bandpass'; bp.frequency.value = 340; bp.Q.value = 3;
    g.gain.setValueAtTime(0.06, audioCtx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.42);
    osc.connect(bp); bp.connect(g); g.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + 0.42);
  } catch (e) {}
}

function playTireScreech(intensity) {
  if (!audioCtx || state.muted) return;
  try {
    const len = audioCtx.sampleRate * 0.28, buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.4));
    const src = audioCtx.createBufferSource(); src.buffer = buf;
    const bp = audioCtx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400;
    const g = audioCtx.createGain(); g.gain.value = 0.18 + intensity * 0.22;
    src.connect(bp); bp.connect(g); g.connect(audioCtx.destination); src.start();
  } catch (e) {}
}

function playCrashSound() {
  if (!audioCtx || state.muted) return;
  try {
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(110, audioCtx.currentTime); osc.frequency.exponentialRampToValueAtTime(22, audioCtx.currentTime + 0.55);
    g.gain.setValueAtTime(0.32, audioCtx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.55);
    osc.connect(g); g.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + 0.55);
  } catch (e) {}
}

function playRadioSquelch() {
  if (!audioCtx || state.muted) return;
  try {
    const len = Math.floor(audioCtx.sampleRate * 0.14), buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) * 0.55;
    const src = audioCtx.createBufferSource(); src.buffer = buf;
    const bp = audioCtx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2100; bp.Q.value = 1.8;
    const g = audioCtx.createGain(); g.gain.value = 0.22;
    src.connect(bp); bp.connect(g); g.connect(audioCtx.destination); src.start();
  } catch (e) {}
}

let atcHideTimer = null;
function transmitAtc(msg) {
  if (!msg) return;
  const bar = document.getElementById('atcRadioBar'), spk = document.getElementById('atcSpeaker'), txt = document.getElementById('atcMessage');
  if (bar && spk && txt) {
    spk.textContent = I18N[state.lang].atcTowerNames[state.map] || '📻 ATC TOWER';
    txt.textContent = `"${msg}"`;
    bar.classList.remove('hidden');
    clearTimeout(atcHideTimer);
    atcHideTimer = setTimeout(() => bar.classList.add('hidden'), 5200);
  }
  playRadioSquelch();
  if (!state.muted && 'speechSynthesis' in window) {
    try {
      const u = new SpeechSynthesisUtterance(msg);
      u.lang = state.lang === 'tr' ? 'tr-TR' : 'en-US'; u.rate = 1.08; u.pitch = 0.92; u.volume = 0.78;
      u.onend = () => playRadioSquelch();
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
}

function checkGpwsCallouts(aglFt) {
  if (state.startMode === 'free') return;
  for (const t of [100, 50, 30, 20, 10]) {
    if (aglFt <= t && state.lastCalloutAlt > t) {
      state.lastCalloutAlt = t;
      speakCallout(t === 20 ? 'Twenty. Retard!' : String(t));
      break;
    }
  }
}

function speakCallout(text) {
  if (state.muted || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = 1.15; u.pitch = 0.85; u.volume = 0.72;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

// ============================================================================
// 10. SCORECARD, TUTORIAL, INPUTS & UI HELPERS
// ============================================================================
function updateInteractiveTutorial() {
  if (state.tutSkipped || state.startMode === 'free' || window.innerWidth < 640) return;
  const dict = I18N[state.lang];
  const steps = state.startMode === 'runway' ? dict.tutTakeoff : dict.tutApproach;
  if (!steps) return;
  const knots = Math.round(state.speed * 1.94384);
  const altFt = Math.max(0, Math.round((state.pos.y - 2) * 3.28084));

  if (state.startMode === 'runway') {
    if (state.tutStep === 0 && state.throttle >= 0.85) state.tutStep = 1;
    if (state.tutStep === 1 && !state.onGround && altFt > 35) state.tutStep = 2;
    if (state.tutStep === 2 && !state.gearDown) state.tutStep = 3;
  } else {
    if (state.tutStep === 0 && (state.pos.z < 1100 || Math.abs(state.pos.x) < 12)) state.tutStep = 1;
    if (state.tutStep === 1 && (state.pos.z < 420 || altFt < 75)) state.tutStep = 2;
    if (state.phase === 'rollout') state.tutStep = 3;
  }

  const cur = steps[Math.min(state.tutStep || 0, steps.length - 1)];
  if (!cur) return;
  document.getElementById('tutBadge').textContent = `${dict.tutHeader} ${state.tutStep + 1}/${steps.length}`;
  document.getElementById('tutKey').textContent = cur.key;
  document.getElementById('tutTitle').textContent = cur.title;
  document.getElementById('tutSub').textContent = cur.sub;
  document.getElementById('tutSkipBtn').textContent = dict.tutSkip;

  const dots = document.getElementById('tutDots');
  if (dots) {
    for (let i = 0; i < dots.children.length; i++) {
      dots.children[i].className = i <= state.tutStep ? 'w-4 h-1 rounded-full bg-orange-400 transition-all' : 'w-4 h-1 rounded-full bg-slate-700 transition-all';
    }
  }
  const pWrap = document.getElementById('tutProgressWrap'), pBar = document.getElementById('tutProgressBar'), pVal = document.getElementById('tutProgressVal');
  if (pWrap && pBar && pVal) {
    if (state.startMode === 'runway' && state.tutStep === 0) {
      pWrap.classList.remove('hidden'); pBar.style.width = Math.min(100, Math.round((state.engineN1 / 0.85) * 100)) + '%'; pVal.textContent = `N1 ${Math.round(21 + state.engineN1 * 78)}%`;
    } else if (state.startMode === 'runway' && state.tutStep === 1) {
      pWrap.classList.remove('hidden'); pBar.style.width = Math.min(100, Math.round((knots / 130) * 100)) + '%'; pVal.textContent = `${knots} / 130 KT`;
    } else pWrap.classList.add('hidden');
  }
}

function skipTutorial() { state.tutSkipped = true; document.getElementById('hudTutorialBar')?.classList.add('hidden'); }

function showScorecardModal(reason) {
  silenceEngineAudio();
  const fullDict = I18N[state.lang], dict = fullDict.ranks[state.touchdownRankKey];
  const emojis = { butter: '🧈', smooth: '✨', firm: '👍', hard: '😬', ryanair: '💀', crash: '💥' };
  document.getElementById('resEmoji').textContent = emojis[state.touchdownRankKey] || '✈️';
  document.getElementById('resRankTag').textContent = dict.tag;
  document.getElementById('resHeadline').textContent = dict.title;
  document.getElementById('resSubline').textContent = reason ? `${dict.sub} (${reason})` : dict.sub;
  document.getElementById('resFpm').textContent = `-${state.touchdownFpm} fpm`;
  document.getElementById('resGForce').textContent = `${state.touchdownG} G`;
  document.getElementById('resTotalScore').textContent = `${state.touchdownScore} / 100`;
  const ap = AIRPORTS[state.map], fl = FLEET[state.aircraft];
  document.getElementById('resMetaMap').textContent = `${ap.emoji} ${ap.code} ${ap.rwyName} • ${fl.shortName}`;
  document.getElementById('resMetaCenter').textContent = `${fullDict.centerline}: ${state.touchdownCenterErr}m`;
  document.getElementById('resLeaderboardStatus').classList.toggle('hidden', state.touchdownScore < 50);
  document.getElementById('flightHud').classList.add('hidden');
  document.getElementById('scoreModal').classList.remove('hidden');
}

function downloadScorecardPNG() {
  const canvas = document.getElementById('scorecardCanvas'), ctx = canvas.getContext('2d'), W = 1080, H = 1350;
  canvas.width = W; canvas.height = H;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#060913'); grad.addColorStop(0.55, '#0f172a'); grad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 10; ctx.strokeRect(42, 42, W - 84, H - 84);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fb923c'; ctx.font = '900 44px Inter, sans-serif';
  ctx.fillText('🧈 BUTTER LANDING', W / 2, 145);
  ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillText('OFFICIAL FLIGHT TELEMETRY SCORECARD', W / 2, 195);
  ctx.fillStyle = '#38bdf8'; ctx.font = '800 32px "JetBrains Mono", monospace';
  ctx.fillText(`PILOT: ${getCallsign()}`, W / 2, 275);
  const dict = I18N[state.lang].ranks[state.touchdownRankKey];
  ctx.fillStyle = '#ffffff'; ctx.font = '900 70px Inter, sans-serif'; ctx.fillText(dict.title, W / 2, 420);
  ctx.fillStyle = '#fb923c'; ctx.font = 'bold 30px "JetBrains Mono", monospace'; ctx.fillText(dict.tag, W / 2, 480);
  [{ label: 'TOUCHDOWN RATE', val: `-${state.touchdownFpm} FPM`, color: '#fbbf24' }, { label: 'IMPACT G-FORCE', val: `${state.touchdownG} G`, color: '#38bdf8' }, { label: 'FINAL SCORE', val: `${state.touchdownScore} / 100`, color: '#34d399' }].forEach((b, idx) => {
    const by = 560 + idx * 165;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)'; ctx.fillRect(120, by, W - 240, 135);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'; ctx.lineWidth = 2; ctx.strokeRect(120, by, W - 240, 135);
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 22px "JetBrains Mono", monospace'; ctx.fillText(b.label, W / 2, by + 44);
    ctx.fillStyle = b.color; ctx.font = '900 54px "JetBrains Mono", monospace'; ctx.fillText(b.val, W / 2, by + 108);
  });
  const ap = AIRPORTS[state.map], fl = FLEET[state.aircraft];
  ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 28px Inter, sans-serif';
  ctx.fillText(`${ap.name} (${ap.rwyName})  •  ${fl.shortName}  •  ${Math.abs(state.crosswind)}kt Wind`, W / 2, 1130);
  ctx.fillStyle = '#fb923c'; ctx.font = '800 30px "JetBrains Mono", monospace';
  ctx.fillText('pratikbase.com/butter-landing', W / 2, 1245);
  const link = document.createElement('a'); link.download = `Butter-Landing-${state.touchdownFpm}fpm.png`; link.href = canvas.toDataURL('image/png'); link.click();
  showToast('Scorecard PNG downloaded!');
}

function shareScoreText() {
  const ap = AIRPORTS[state.map], fl = FLEET[state.aircraft], dict = I18N[state.lang].ranks[state.touchdownRankKey];
  const text = `🧈 Butter Landing: ${state.touchdownScore}/100 (-${state.touchdownFpm} fpm • ${dict.title}) landing ${fl.shortName} at ${ap.code} ${ap.rwyName}! Play free: https://pratikbase.com/butter-landing/`;
  if (navigator.share) navigator.share({ title: 'Butter Landing', text, url: 'https://pratikbase.com/butter-landing/' }).catch(() => {});
  else if (navigator.clipboard) { navigator.clipboard.writeText(text); showToast('Score copied!'); }
}

async function submitScoreToFirebase(entry) {
  try { await fetch(FIREBASE_LB_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entry) }); } catch (e) {}
}

async function openLeaderboardModal() {
  const modal = document.getElementById('leaderboardModal'), list = document.getElementById('leaderboardList');
  modal.classList.remove('hidden');
  list.innerHTML = '<div class="text-center py-8 text-xs text-slate-400">Loading...</div>';
  try {
    const data = await (await fetch(FIREBASE_LB_URL)).json();
    if (!data) { list.innerHTML = '<div class="text-center py-8 text-xs text-slate-400">No landings yet!</div>'; return; }
    const items = Object.values(data).filter(x => x && typeof x.score === 'number').sort((a, b) => b.score - a.score || a.fpm - b.fpm).slice(0, 20);
    list.innerHTML = items.map((it, idx) => {
      const m = AIRPORTS[it.map] || { emoji: '✈️', code: (it.map || '').toUpperCase() };
      const medal = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : `#${idx + 1}`));
      return `<div class="flex items-center justify-between bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2 text-xs">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="font-mono-hud font-black text-orange-400 w-7 shrink-0">${medal}</span>
          <div class="truncate">
            <div class="font-bold text-white font-mono-hud truncate">${escapeHtml(it.callsign || 'PILOT')}</div>
            <div class="text-[10px] text-slate-400 truncate">${m.emoji} ${m.code} • ${(it.aircraft || '').toUpperCase()}</div>
          </div>
        </div>
        <div class="text-right font-mono-hud shrink-0 ml-2">
          <div class="font-black text-emerald-400">${it.score} pts</div>
          <div class="text-[10px] text-amber-300">-${it.fpm} fpm</div>
        </div>
      </div>`;
    }).join('');
  } catch (e) { list.innerHTML = '<div class="text-center py-8 text-xs text-red-400">Error loading leaderboard.</div>'; }
}
function closeLeaderboardModal() { document.getElementById('leaderboardModal').classList.add('hidden'); }

function setupInputs() {
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    const lowKey = (e.key || '').toLowerCase();
    if (lowKey) keys[lowKey] = true;
    if (state.phase === 'lobby' && e.code === 'Enter' && document.activeElement?.tagName !== 'INPUT') {
      launchFlight();
    } else if (state.phase === 'flying') {
      if (state.paused) return;
      if (e.code === 'KeyG' || lowKey === 'g') toggleGear();
      if (e.code === 'KeyB' || e.code === 'KeyF' || lowKey === 'f') toggleFlaps();
      if (e.code === 'KeyC' || lowKey === 'c') cycleCamera();
      if (e.code === 'KeyO' || lowKey === 'o') toggleAutoApproach();
      if (e.code === 'Escape') returnToLobby();
      if (e.code === 'Space') { e.preventDefault(); retryApproach(); }
      if ((e.code === 'KeyX' || lowKey === 'x') && !e.repeat) {
        state.throttle = state.onGround && state.throttle < 0.85 ? 0.95 : Math.min(1, state.throttle + 0.12);
      }
      if ((e.code === 'KeyZ' || lowKey === 'z') && !e.repeat) {
        state.throttle = Math.max(0, state.throttle - 0.12);
      }
      if (e.altKey && e.code.startsWith('Digit')) {
        const idx = parseInt(e.code.replace('Digit', ''), 10);
        const camMap = { 1: 1, 2: 0, 3: 2, 4: 4, 5: 5, 6: 3, 7: 6 };
        if (camMap[idx] !== undefined) { e.preventDefault(); setCameraMode(camMap[idx]); return; }
      }
      if (!e.altKey && e.code.startsWith('Digit') && document.activeElement?.tagName !== 'INPUT') {
        const d = parseInt(e.code.replace('Digit', ''), 10);
        if (!isNaN(d)) { state.throttle = d === 0 ? 0 : (d === 9 ? 1.0 : d / 9); }
      }
    } else if (state.phase === 'ended' && e.code === 'Space') { e.preventDefault(); retryApproach(); }
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    const lowKey = (e.key || '').toLowerCase();
    if (lowKey) keys[lowKey] = false;
  });

  // Silent Auto-Pause & Auto-Resume (NO popup!)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.phase === 'flying') pauseFlight();
    else if (!document.hidden && state.phase === 'flying' && state.paused) resumeFlight();
  });
  window.addEventListener('blur', () => { if (state.phase === 'flying') pauseFlight(); });
  window.addEventListener('focus', () => { if (state.phase === 'flying' && state.paused) resumeFlight(); });

  // Left-Click 360° Mouse Orbit & Scroll Zoom on #orbitCatcher
  const catcher = document.getElementById('orbitCatcher');
  if (catcher) {
    catcher.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || state.phase === 'lobby') return;
      mouseOrbit.dragging = true; mouseOrbit.lastX = e.clientX; mouseOrbit.lastY = e.clientY;
    });
    window.addEventListener('mousemove', (e) => {
      if (!mouseOrbit.dragging) return;
      state.camOrbitYaw -= (e.clientX - mouseOrbit.lastX) * 0.0065;
      state.camOrbitPitch = Math.max(-0.22, Math.min(1.1, state.camOrbitPitch + (e.clientY - mouseOrbit.lastY) * 0.005));
      mouseOrbit.lastX = e.clientX; mouseOrbit.lastY = e.clientY;
    });
    window.addEventListener('mouseup', () => { mouseOrbit.dragging = false; });
    catcher.addEventListener('dblclick', () => { state.camOrbitYaw = 0; state.camOrbitPitch = 0.14; state.camZoom = 44; });
    catcher.addEventListener('wheel', (e) => {
      if (state.phase === 'lobby') return;
      state.camZoom = Math.max(24, Math.min(95, state.camZoom + e.deltaY * 0.04));
    }, { passive: true });
  }

  // Mobile Virtual Joystick
  const zone = document.getElementById('joystickZone'), knob = document.getElementById('joystickKnob');
  if (zone && knob) {
    const maxR = 42;
    const move = (cx, cy) => {
      const r = zone.getBoundingClientRect();
      let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
      joy.x = dx / maxR; joy.y = dy / maxR; knob.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    zone.addEventListener('touchstart', e => { e.preventDefault(); joy.active = true; move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
    zone.addEventListener('touchmove', e => { e.preventDefault(); if (joy.active) move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
    const end = () => { joy.active = false; joy.x = 0; joy.y = 0; knob.style.transform = 'translate(0px,0px)'; };
    zone.addEventListener('touchend', end); zone.addEventListener('touchcancel', end);
  }
  const slider = document.getElementById('mobThrottleSlider');
  if (slider) slider.addEventListener('input', e => { state.throttle = Number(e.target.value) / 100; });
}

function setupDailyChallengeBanner() {
  const dateStr = new Date().toISOString().slice(0, 10);
  let seed = 0; for (let i = 0; i < dateStr.length; i++) seed += dateStr.charCodeAt(i) * (i + 11);
  const maps = ['istanbul', 'sf'], planes = ['b737', 'a320', 'b787'], weathers = ['sunset', 'storm', 'night', 'day'];
  const dm = maps[seed % 2], dp = planes[(seed >> 1) % 3], dw = weathers[(seed >> 2) % 4], wind = 14 + (seed % 12);
  state.dailyConfig = { map: dm, aircraft: dp, weather: dw, wind: wind * (seed % 2 === 0 ? 1 : -1) };
  const el = document.getElementById('txtDailyDesc');
  if (el) el.textContent = `${AIRPORTS[dm].code} ${AIRPORTS[dm].rwyName} • ${FLEET[dp].shortName} • ${wind}kt`;
}

async function startDailyChallenge() {
  if (!state.dailyConfig) return;
  state.isDaily = true; state.map = state.dailyConfig.map; state.aircraft = state.dailyConfig.aircraft;
  state.weather = state.dailyConfig.weather; state.startMode = 'approach'; state.crosswind = state.dailyConfig.wind;
  syncLobbyUI(); await loadAircraftGLB(state.aircraft); launchFlight();
}

function selectMap(m) { state.map = m; state.isDaily = false; syncLobbyUI(); }
async function selectAircraft(a) { state.aircraft = a; state.isDaily = false; syncLobbyUI(); await loadAircraftGLB(a); }
function selectWeather(w) { state.weather = w; state.isDaily = false; syncLobbyUI(); applyMapAtmosphere(); }
function selectStartMode(md) { state.startMode = md; syncLobbyUI(); }

function syncLobbyUI() {
  const ap = AIRPORTS[state.map], fl = FLEET[state.aircraft], dict = I18N[state.lang];
  ['sf', 'istanbul'].forEach(m => {
    const el = document.getElementById('tabMap_' + m);
    if (el) el.className = state.map === m
      ? 'py-1.5 px-2 rounded-lg text-xs font-bold transition bg-orange-500/20 text-orange-300 border border-orange-400/40'
      : 'py-1.5 px-2 rounded-lg text-xs font-bold transition text-slate-400 hover:text-white border border-transparent';
  });
  ['b737', 'a320', 'b787'].forEach(a => document.getElementById('fleet_' + a)?.classList.toggle('active', state.aircraft === a));
  ['sunset', 'day', 'night', 'storm'].forEach(w => document.getElementById('btnW_' + w)?.classList.toggle('active', state.weather === w));
  ['approach', 'runway', 'free'].forEach(md => document.getElementById('btnStart_' + md)?.classList.toggle('active', state.startMode === md));

  document.getElementById('lobbyRegionSubtitle').textContent = dict.regionSubs[state.map];
  document.getElementById('txtFinalSub').textContent = ap.finalSub;
  document.getElementById('txtRunwaySub').textContent = dict.runwaySub;
  document.getElementById('specBadge').textContent = dict.fleetBadges[state.aircraft];
  document.getElementById('specTitle').textContent = fl.name;
  document.getElementById('specDesc').textContent = dict.fleetDescs[state.aircraft];
  document.getElementById('specCruiseVal').textContent = fl.cruise;
  document.getElementById('specMachVal').textContent = fl.mach;
  document.getElementById('specAppVal').textContent = fl.vref;
  document.getElementById('specEngVal').textContent = fl.engines;
  document.getElementById('specThrustVal').textContent = fl.thrust;
  document.getElementById('txtFlyBtnSub').textContent = `${fl.shortName} • ${ap.code} ${ap.rwyName}`;

  const bgEl = document.getElementById('lobbyBackdropImg');
  if (bgEl) {
    bgEl.style.backgroundImage = state.map === 'istanbul'
      ? "url('https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1920&q=85')"
      : "url('https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1920&q=85')";
  }
}

function toggleGear() { state.gearDown = !state.gearDown; playHydraulicServo(); updateSystemsUI(); }
function toggleFlaps() { state.flapsFull = !state.flapsFull; playHydraulicServo(); updateSystemsUI(); }
function toggleInvertPitch() { state.invertPitch = !state.invertPitch; updateSystemsUI(); }
function setCameraMode(m) { state.camMode = m; updateSystemsUI(); }
function cycleCamera() { state.camMode = (state.camMode + 1) % 7; updateSystemsUI(); }
function toggleAutoApproach() {
  state.autoApproach = !state.autoApproach;
  if (state.autoApproach) {
    playHydraulicServo();
    transmitAtc(I18N[state.lang].atcMsgs.approach(AIRPORTS[state.map].rwyName, Math.abs(state.crosswind)));
  }
}
function pauseFlight() { state.paused = true; Object.keys(keys).forEach(k => { keys[k] = false; }); silenceEngineAudio(); }
function resumeFlight() { state.paused = false; clock.getDelta(); updateAudioEngine(); }
function toggleAssist() { state.assist = !state.assist; updateSystemsUI(); }
function toggleMute() {
  state.muted = !state.muted;
  const cls = state.muted ? 'fa-solid fa-volume-xmark text-red-400' : 'fa-solid fa-volume-high';
  ['iconLobbyMute', 'iconHudMute'].forEach(id => { const el = document.getElementById(id); if (el) el.className = cls; });
  updateAudioEngine();
}
function toggleLanguage() { state.lang = state.lang === 'en' ? 'tr' : 'en'; applyLanguage(); }
function applyLanguage() {
  const dict = I18N[state.lang];
  document.getElementById('txtLangCode').textContent = state.lang.toUpperCase();
  document.querySelectorAll('[data-i18n]').forEach(el => { const k = el.getAttribute('data-i18n'); if (dict[k]) el.textContent = dict[k]; });
  const cIn = document.getElementById('inputCallsign'); if (cIn) cIn.placeholder = dict.callsignPlaceholder;
  syncLobbyUI(); updateSystemsUI(); updateInteractiveTutorial();
}

function updateSystemsUI() {
  const d = I18N[state.lang];
  const g = document.getElementById('pillGear');
  if (g) {
    g.textContent = state.gearDown ? d.gearDown : d.gearUp;
    g.className = state.gearDown ? 'px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold' : 'px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold';
  }
  const f = document.getElementById('pillFlaps'); if (f) f.textContent = state.flapsFull ? d.flapFull : d.flapUp;
  const inv = document.getElementById('pillInvert'); if (inv) inv.textContent = state.invertPitch ? d.pitchArcade : d.pitchSim;
  const camEl = document.getElementById('txtCamName'); if (camEl) camEl.textContent = d.cams[state.camMode] || 'FOLLOW';
  document.querySelectorAll('#camBar .cam-btn').forEach(btn => {
    const cm = Number(btn.getAttribute('data-cam')), isAct = cm === state.camMode, lbl = btn.querySelector('.cam-lbl');
    btn.className = isAct ? 'cam-btn active px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 transition flex items-center gap-1.5' : 'cam-btn px-2 py-1.5 rounded-xl text-slate-300 hover:text-white transition flex items-center gap-1.5';
    if (lbl) { lbl.textContent = d.cams[cm] || ''; lbl.classList.toggle('hidden', !isAct); }
  });
  const b = document.getElementById('btnAssistToggle'); if (b) b.textContent = state.assist ? d.assistBtnOn : d.assistBtnOff;
  const h = document.getElementById('hudAssistLabel'); if (h) h.textContent = state.assist ? d.assisted : d.manual;
}

function saveCallsign() { const v = (document.getElementById('inputCallsign')?.value || '').trim().toUpperCase().slice(0, 14); if (v) localStorage.setItem('butter_callsign', v); }
function getCallsign() { return (document.getElementById('inputCallsign')?.value || localStorage.getItem('butter_callsign') || '').trim().toUpperCase() || ('PILOT-' + Math.floor(100 + Math.random() * 900)); }
function showToast(msg) { const t = document.getElementById('toastBox'); if (!t) return; t.textContent = msg; t.classList.remove('hidden'); setTimeout(() => t.classList.add('hidden'), 2600); }
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }

function exposeGlobals() {
  Object.assign(window, {
    selectMap, selectAircraft, selectWeather, selectStartMode,
    launchFlight, retryApproach, returnToLobby, startDailyChallenge,
    toggleGear, toggleFlaps, toggleInvertPitch, cycleCamera, setCameraMode,
    toggleAutoApproach, pauseFlight, resumeFlight, toggleAssist,
    toggleMute, toggleLanguage, downloadScorecardPNG, shareScoreText,
    openLeaderboardModal, closeLeaderboardModal, skipTutorial
  });
}

// ============================================================================
// 11. MAIN RENDER LOOP
// ============================================================================
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (state.paused) return;

  if (state.phase === 'flying' || state.phase === 'rollout') {
    updateFlightPhysics(dt);
    syncCameras(dt);
    updateHud();
    renderer.render(scene, camera);
  }
}

window.addEventListener('DOMContentLoaded', init);
