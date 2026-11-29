/* ============================================================================
 * BUTTER LANDING 3D — AAA Photorealistic Browser Flight & Landing Simulator
 * Engine: Three.js r162 (WebGL2) + Sky + FBM Volumetric Clouds + Fresnel Water
 *         + Esri World Imagery Satellite Tiles + AWS Terrarium Real DEM
 *         + UnrealBloomPass + Real CC-BY 4.0 GLB Aircraft (B737, A320, B787)
 * ============================================================================ */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const FIREBASE_LB_URL = 'https://pratikbase-default-rtdb.firebaseio.com/butter_landing_scores.json';
const ESRI_SAT_URL = (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
const TERRARIUM_DEM_URL = (z, x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;

// ============================================================================
// 1. I18N (EN Default for Global Reach + TR Switcher)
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
    startFree: 'City & Coast Free Flight',
    startFreeSub: 'Explore real 3D satellite bay',
    weatherTime: 'ATMOSPHERE & WIND',
    wSunset: 'Sunset',
    wDay: 'Day',
    wNight: 'Night',
    wStorm: 'Storm',
    flyBtn: 'Fly Now',
    selectAircraft: 'SELECT 3D AIRCRAFT (REAL GLB MODELS)',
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
    pauseTitle: 'FLIGHT PAUSED',
    pauseSub: 'Simulation paused automatically while you were away. Your aircraft is safe!',
    pauseResume: 'Resume Flight',
    tagAirliner: 'AIRLINER',
    tagWidebody: 'WIDEBODY',
    subB737: 'Classic narrowbody jet',
    subA320: 'Fly-by-wire smooth',
    subB787: 'Dreamliner heavy jet',
    runwaySub: 'Full takeoff & circuit',
    vrefSub: 'Vref Full Flap',
    regionSubs: {
      sf: 'SAN FRANCISCO BAY • REAL SATELLITE TERRAIN',
      istanbul: 'ISTANBUL MARMARA & BOSPHORUS • REAL SATELLITE'
    },
    atcTowerNames: { sf: '📻 SAN FRANCISCO TOWER', istanbul: '📻 ISTANBUL TOWER' },
    atcMsgs: {
      takeoff: (rwy, w) => `Runway ${rwy}, wind ${w} knots, cleared for takeoff!`,
      airborne: () => `Airborne confirmed. Climb and maintain safe altitude, good flight Captain!`,
      approach: (rwy, w) => `Cleared to land Runway ${rwy}, crosswind ${w} knots. Watch your flare!`,
      city: () => `City overflight approved at 1,000 feet. Enjoy the skyline Captain!`,
      landed: (score) => score >= 85 ? `Textbook butter landing Captain! Welcome to the terminal!` : `Touchdown confirmed, taxi to gate when able.`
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
      { key: 'X / 9', title: 'Advance Throttle to Takeoff Power', sub: 'Hold X (or press 9) until engine N1 reaches 90%+. No Shift needed!' },
      { key: 'S / ↓', title: 'Rotate & Lift Off at 130 KT', sub: 'Gently pull back on S or ↓ to climb smoothly into the sky.' },
      { key: 'G', title: 'Retract Landing Gear', sub: 'You are airborne! Press G and watch the landing gear fold up.' },
      { key: 'MOUSE', title: 'Explore in 360°!', sub: 'Left-click & drag anywhere to orbit the camera around your aircraft!' }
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
    startFree: 'Şehir & Körfez Serbest Uçuş',
    startFreeSub: 'Gerçek 3D uydu haritasını keşfet',
    weatherTime: 'ATMOSFER & RÜZGÂR',
    wSunset: 'Gün Batımı',
    wDay: 'Gündüz',
    wNight: 'Gece',
    wStorm: 'Fırtına',
    flyBtn: 'Uçuşu Başlat',
    selectAircraft: '3D UÇAK SEÇ (GERÇEK GLB MODELLER)',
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
    pauseTitle: 'UÇUŞ DURAKLATILDI',
    pauseSub: 'Başka pencereye geçtiğiniz için uçuş otomatik duraklatıldı. Uçağınız güvende!',
    pauseResume: 'Uçuşa Devam Et',
    tagAirliner: 'YOLCU UÇAĞI',
    tagWidebody: 'GENİŞ GÖVDE',
    subB737: 'Klasik dar gövde jet',
    subA320: 'Akıcı fly-by-wire',
    subB787: 'Uzun menzil Dreamliner',
    runwaySub: 'Tam kalkış ve tur uçuşu',
    vrefSub: 'Tam Flap Yaklaşma',
    regionSubs: {
      sf: 'SAN FRANCISCO KÖRFEZİ • GERÇEK UYDU HARİTASI',
      istanbul: 'İSTANBUL MARMARA & BOĞAZ • GERÇEK UYDU HARİTASI'
    },
    atcTowerNames: { sf: '📻 SAN FRANCISCO KULE', istanbul: '📻 İSTANBUL KULE' },
    atcMsgs: {
      takeoff: (rwy, w) => `Pist ${rwy}, rüzgâr ${w} knot, kalkış serbest kaptan!`,
      airborne: () => `Tırmanış onaylandı, güvenli irtifaya çıkın, iyi uçuşlar kaptan!`,
      approach: (rwy, w) => `Pist ${rwy} iniş serbest, yan rüzgâr ${w} knot. Palye için hazır olun!`,
      city: () => `Şehir üstü serbest uçuş onaylandı, irtifa 1000 feet. İyi seyirler kaptan!`,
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
      { key: 'X / 9', title: 'Kalkış İçin Gazı Aç', sub: 'X tuşuna basılı tut veya 9 tuşuna basıp gazı tam aç! (Shift gerekmez)' },
      { key: 'S / ↓', title: '130 KT Hızda Burnu Kaldır', sub: 'S veya ↓ tuşuna hafifçe basarak yumuşakça havalan.' },
      { key: 'G', title: 'İniş Takımını Topla', sub: 'Havalandın! G tuşuna bas ve tekerlerin gövdeye katlanmasını izle.' },
      { key: 'FARE', title: '360° Serbest Bakış!', sub: 'Fare sol tık basılı tutup etrafı ve İstanbul/SF manzarasını izle!' }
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
// 2. AIRCRAFT & REAL-WORLD AIRPORT CONFIGS
// ============================================================================
const FLEET = {
  b737: {
    name: 'Boeing 737-800',
    shortName: 'B737-800',
    badge: 'COMMERCIAL AIRLINER',
    desc: "The world's most iconic twin-engine narrowbody jet. Balanced roll authority and classic flare feel for sub-50 FPM butter landings.",
    cruise: '842 km/h',
    mach: 'Mach 0.785',
    vref: '142 kt',
    engines: '2 × CFM56',
    thrust: '2 × 121 kN',
    glbUrl: '/butter-landing/models/B737.glb',
    targetWingspan: 36,
    yawOffset: Math.PI / 2, // Align nose to -Z
    minSpeed: 54,
    approachSpeed: 73,
    maxSpeed: 145,
    accel: 24,
    pitchRate: 0.92,
    rollRate: 1.35,
    yawRate: 0.55
  },
  a320: {
    name: 'Airbus A320neo',
    shortName: 'A320neo',
    badge: 'FLY-BY-WIRE AIRLINER',
    desc: 'Ultra-smooth fly-by-wire handling with modern sharklets and quiet CFM LEAP-1A engines. Ideal for precision crosswind approaches.',
    cruise: '833 km/h',
    mach: 'Mach 0.780',
    vref: '138 kt',
    engines: '2 × LEAP-1A',
    thrust: '2 × 120 kN',
    glbUrl: '/butter-landing/models/A320.glb',
    targetWingspan: 36,
    yawOffset: Math.PI / 2, // Fixed: Align nose straight forward to -Z
    minSpeed: 52,
    approachSpeed: 71,
    maxSpeed: 142,
    accel: 25,
    pitchRate: 0.96,
    rollRate: 1.42,
    yawRate: 0.58
  },
  b787: {
    name: 'Boeing 787-9 Dreamliner',
    shortName: 'B787-9',
    badge: 'WIDEBODY LONG-HAUL',
    desc: 'Composite widebody heavy jet with swept raked wings and massive inertia. Mastering a sub-50 FPM touchdown in this giant is pure art.',
    cruise: '903 km/h',
    mach: 'Mach 0.850',
    vref: '148 kt',
    engines: '2 × GEnx',
    thrust: '2 × 320 kN',
    glbUrl: '/butter-landing/models/B787.glb',
    targetWingspan: 46,
    yawOffset: Math.PI / 2, // Fixed: Align nose straight forward to -Z
    minSpeed: 58,
    approachSpeed: 77,
    maxSpeed: 158,
    accel: 22,
    pitchRate: 0.80,
    rollRate: 1.12,
    yawRate: 0.48
  }
};

const AIRPORTS = {
  sf: {
    name: 'San Francisco Intl',
    code: 'SFO',
    rwyName: '28L',
    subtitle: 'SAN FRANCISCO BAY • REAL SATELLITE TERRAIN',
    finalSub: 'SFO RWY 28L • 1.8 km Final',
    lat: 37.6135,
    lon: -122.3571,
    headingDeg: 297,
    runwayLength: 2600,
    runwayWidth: 62,
    baseWind: 11,
    emoji: '🌉'
  },
  istanbul: {
    name: 'Istanbul Atatürk / Bosphorus',
    code: 'ISL',
    rwyName: '05',
    subtitle: 'ISTANBUL MARMARA & BOSPHORUS • REAL SATELLITE',
    finalSub: 'ISL RWY 05 • Marmara Final',
    lat: 40.9718,
    lon: 28.8075,
    headingDeg: 54,
    runwayLength: 2500,
    runwayWidth: 60,
    baseWind: 9,
    emoji: '🕌'
  }
};

// ============================================================================
// 3. APPLICATION STATE
// ============================================================================
const state = {
  lang: 'en',
  map: 'sf',
  aircraft: 'b737',
  weather: 'sunset',
  startMode: 'approach', // 'approach' | 'runway' | 'free'
  assist: true,
  invertPitch: false,
  muted: false,
  isDaily: false,
  paused: false,
  autoApproach: false,

  phase: 'lobby', // 'lobby' | 'flying' | 'rollout' | 'ended'
  camMode: 0,
  camNames: ['FOLLOW', 'COCKPIT', 'WING', 'TOWER', 'ORBIT', 'FLYBY', 'TOP'],

  pos: new THREE.Vector3(0, 115, 1650),
  vel: new THREE.Vector3(0, -2, -73),
  pitch: -0.03,
  roll: 0,
  yaw: 0,
  pitchVel: 0,
  rollVel: 0,
  yawVel: 0,
  speed: 73,
  throttle: 0.62,
  engineN1: 0.62, // Actual spooling turbine power (realistic lag behind throttle lever!)
  gearDown: true,
  flapsFull: true,
  onGround: false,
  crosswind: 11,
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
  gearAnim: 1.0, // 1.0 = fully extended, 0.0 = fully retracted
  camOrbitYaw: 0,
  camOrbitPitch: 0.14,
  camZoom: 42
};

const keys = {};
const joy = { active: false, x: 0, y: 0 };
const mouseOrbit = { dragging: false, lastX: 0, lastY: 0 };

// Three.js Globals
let scene, camera, renderer, composer, bloomPass, clock, pmremGenerator;
let sky, sunVec = new THREE.Vector3(), dirLight, hemiLight;
let cloudDome, waterMesh, rainSystem;
let worldGroup, terrainGroup, aircraftGroup, loadedModelCache = {};
let gearParts = null;
let papiLights3D = [], strobeLights = [], particles = [];
let lobbyOrbit = 0;

// Audio Globals
let audioCtx = null, engineOsc = null, engineGain = null;
const gltfLoader = new GLTFLoader();

// ============================================================================
// 4. INITIALIZATION
// ============================================================================
function detectInitialLanguage() {
  try {
    const lang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (lang.startsWith('tr') || tz === 'Europe/Istanbul' || tz === 'Asia/Istanbul') {
      return 'tr';
    }
  } catch (e) {}
  return 'en';
}

async function init() {
  state.lang = detectInitialLanguage();
  // Default Istanbul for TR visitors, San Francisco for global visitors!
  if (state.lang === 'tr') state.map = 'istanbul';

  const savedCallsign = localStorage.getItem('butter_callsign') || '';
  const cEl = document.getElementById('inputCallsign');
  if (cEl && savedCallsign) cEl.value = savedCallsign;

  setupDailyChallengeBanner();

  const container = document.getElementById('gameCanvasWrap');
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.5, 28000);
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.88;
  container.appendChild(renderer.domElement);

  // Post-Processing: Subtle UnrealBloomPass (high threshold so sky never blows out to white!)
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.22, 0.45, 0.94);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  clock = new THREE.Clock();

  worldGroup = new THREE.Group();
  scene.add(worldGroup);

  terrainGroup = new THREE.Group();
  worldGroup.add(terrainGroup);

  aircraftGroup = new THREE.Group();
  scene.add(aircraftGroup);

  setupPhysicalSkyAndClouds();
  setupInputs();
  applyLanguage();
  syncLobbyUI();

  setLoadingProgress(45, 'Loading real 3D Boeing 737 & satellite terrain...');
  try {
    await Promise.all([
      loadAircraftGLB(state.aircraft),
      buildAirportWorld(state.map)
    ]);
  } catch (err) {
    console.error('Init asset warning:', err);
  }

  setLoadingProgress(100, 'Ready for departure!');
  setTimeout(() => {
    const veil = document.getElementById('loadingVeil');
    if (veil) {
      veil.style.opacity = '0';
      setTimeout(() => veil.classList.add('hidden'), 500);
    }
  }, 300);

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

function onWindowResize() {
  if (!camera || !renderer || !composer) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
}

// ============================================================================
// 5. PHYSICAL SKY (THREE.Sky) + VOLUMETRIC FBM CLOUD DOME + FRESNEL WATER
// ============================================================================
function setupPhysicalSkyAndClouds() {
  // Real Physical Atmospheric Scattering Sky
  sky = new Sky();
  sky.scale.setScalar(22000);
  scene.add(sky);

  // Lights
  hemiLight = new THREE.HemisphereLight(0xbdd7ff, 0x262936, 0.9);
  scene.add(hemiLight);

  dirLight = new THREE.DirectionalLight(0xffe0b2, 2.8);
  scene.add(dirLight);

  // Volumetric-style Animated GLSL FBM Cloud Dome
  const cloudGeo = new THREE.SphereGeometry(14000, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.49);
  const cloudMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0, 0.2, -1) },
      uCloudColor: { value: new THREE.Color(0xfff1e0) },
      uShadowColor: { value: new THREE.Color(0x475569) },
      uCoverage: { value: 0.48 },
      uOpacity: { value: 0.88 }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uCloudColor;
      uniform vec3 uShadowColor;
      uniform float uCoverage;
      uniform float uOpacity;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p = rot * p * 2.04 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        if (dir.y < 0.02) discard;
        vec2 uv = dir.xz / (dir.y + 0.14) * 1.65;
        uv += vec2(uTime * 0.009, uTime * 0.004);

        float n = fbm(uv);
        float n2 = fbm(uv * 2.4 - vec2(uTime * 0.006, 0.0));
        float shape = n * 0.68 + n2 * 0.38;
        float density = smoothstep(0.95 - uCoverage, 0.84, shape);

        // Soft horizon blend
        float horizonFade = smoothstep(0.02, 0.16, dir.y);
        float alpha = clamp(density * 1.25, 0.0, 1.0) * horizonFade * uOpacity;
        if (alpha < 0.01) discard;

        // Crisp sunlit tops & shaded bottoms
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        vec3 col = mix(uShadowColor, uCloudColor, smoothstep(0.28, 0.72, n));
        col += uCloudColor * pow(sunAmt, 5.0) * 0.42;

        gl_FragColor = vec4(col, alpha);
      }
    `
  });
  cloudDome = new THREE.Mesh(cloudGeo, cloudMat);
  scene.add(cloudDome);

  // Realistic Animated Fresnel Ocean/Bay Water Plane (FBM noise ripples - ZERO striping!)
  const waterGeo = new THREE.PlaneGeometry(36000, 36000, 1, 1);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0, 0.2, -1) },
      uSunColor: { value: new THREE.Color(0xffb36b) },
      uDeepColor: { value: new THREE.Color(0x0b2239) },
      uSkyColor: { value: new THREE.Color(0x6482a8) },
      uFogColor: { value: new THREE.Color(0x8899aa) },
      uFogDensity: { value: 0.00009 }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uDeepColor;
      uniform vec3 uSkyColor;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      varying vec3 vWorldPos;

      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
          mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        float dist = length(cameraPosition - vWorldPos);
        // Smoothly damp fine ripples at far distances to prevent aliasing/striping
        float rippleFade = 1.0 - smoothstep(400.0, 4500.0, dist);
        vec2 p = vWorldPos.xz * 0.018;
        float n1 = vnoise(p + vec2(uTime * 0.35, uTime * 0.22));
        float n2 = vnoise(p * 2.3 - vec2(uTime * 0.28, -uTime * 0.19));
        float dx = (n1 - n2) * 0.08 * rippleFade;
        float dz = (n1 + n2 - 1.0) * 0.08 * rippleFade;
        vec3 normal = normalize(vec3(dx, 1.0, dz));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.8);
        vec3 col = mix(uDeepColor, uSkyColor, clamp(fresnel * 0.85 + 0.12, 0.0, 1.0));

        // Soft Sun specular glitter
        vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(normal, halfVec), 0.0), 180.0);
        col += uSunColor * spec * 1.15;

        // Exponential distance fog
        float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = -0.35;
  scene.add(waterMesh);

  applyAtmosphere();
}

function applyAtmosphere() {
  const skyU = sky.material.uniforms;
  const cU = cloudDome.material.uniforms;
  const wU = waterMesh.material.uniforms;

  let elevation = 6; // degrees
  let azimuth = -155;
  let fogColor = 0xc99c7c;
  let fogDensity = 0.000095;

  if (state.weather === 'sunset') {
    elevation = 16.5;
    azimuth = -132;
    skyU['turbidity'].value = 4.2;
    skyU['rayleigh'].value = 1.8;
    skyU['mieCoefficient'].value = 0.004;
    skyU['mieDirectionalG'].value = 0.78;
    dirLight.color.setHex(0xffe4c4);
    dirLight.intensity = 3.2;
    hemiLight.color.setHex(0xbae6fd);
    hemiLight.groundColor.setHex(0x475569);
    hemiLight.intensity = 1.25;
    cU.uCloudColor.value.setHex(0xffffff);
    cU.uShadowColor.value.setHex(0x64748b);
    cU.uCoverage.value = 0.52;
    wU.uSunColor.value.setHex(0xffd5a1);
    wU.uDeepColor.value.setHex(0x163959);
    wU.uSkyColor.value.setHex(0x7aa4c7);
    fogColor = 0xaec6db;
    fogDensity = 0.000042;
    bloomPass.strength = 0.18;
  } else if (state.weather === 'day') {
    elevation = 34;
    azimuth = -135;
    skyU['turbidity'].value = 3.5;
    skyU['rayleigh'].value = 1.4;
    skyU['mieCoefficient'].value = 0.004;
    skyU['mieDirectionalG'].value = 0.78;
    dirLight.color.setHex(0xfffbeb);
    dirLight.intensity = 3.1;
    hemiLight.color.setHex(0xbae6fd);
    hemiLight.groundColor.setHex(0x334155);
    hemiLight.intensity = 1.05;
    cU.uCloudColor.value.setHex(0xffffff);
    cU.uShadowColor.value.setHex(0x7c90a8);
    cU.uCoverage.value = 0.42;
    wU.uSunColor.value.setHex(0xffffff);
    wU.uDeepColor.value.setHex(0x072b4a);
    wU.uSkyColor.value.setHex(0x7dd3fc);
    fogColor = 0xb6d4e8;
    fogDensity = 0.000065;
    bloomPass.strength = 0.25;
  } else if (state.weather === 'night') {
    elevation = -3;
    azimuth = -150;
    skyU['turbidity'].value = 2;
    skyU['rayleigh'].value = 0.6;
    skyU['mieCoefficient'].value = 0.002;
    skyU['mieDirectionalG'].value = 0.7;
    dirLight.color.setHex(0x60a5fa);
    dirLight.intensity = 0.65;
    hemiLight.color.setHex(0x1e3a5f);
    hemiLight.groundColor.setHex(0x050814);
    hemiLight.intensity = 0.48;
    cU.uCloudColor.value.setHex(0x1e293b);
    cU.uShadowColor.value.setHex(0x090f1d);
    cU.uCoverage.value = 0.35;
    wU.uSunColor.value.setHex(0x93c5fd);
    wU.uDeepColor.value.setHex(0x030917);
    wU.uSkyColor.value.setHex(0x0f1d36);
    fogColor = 0x070d1c;
    fogDensity = 0.00011;
    bloomPass.strength = 0.85;
  } else {
    // Storm
    elevation = 14;
    azimuth = -140;
    skyU['turbidity'].value = 14;
    skyU['rayleigh'].value = 0.8;
    skyU['mieCoefficient'].value = 0.015;
    skyU['mieDirectionalG'].value = 0.7;
    dirLight.color.setHex(0x94a3b8);
    dirLight.intensity = 1.25;
    hemiLight.color.setHex(0x64748b);
    hemiLight.groundColor.setHex(0x1e293b);
    hemiLight.intensity = 0.75;
    cU.uCloudColor.value.setHex(0x64748b);
    cU.uShadowColor.value.setHex(0x1e293b);
    cU.uCoverage.value = 0.78;
    wU.uSunColor.value.setHex(0x94a3b8);
    wU.uDeepColor.value.setHex(0x0a1622);
    wU.uSkyColor.value.setHex(0x334155);
    fogColor = 0x3b495c;
    fogDensity = 0.00019;
    bloomPass.strength = 0.55;
  }

  const phi = THREE.MathUtils.degToRad(90 - elevation);
  const theta = THREE.MathUtils.degToRad(azimuth);
  sunVec.setFromSphericalCoords(1, phi, theta);
  skyU['sunPosition'].value.copy(sunVec);
  dirLight.position.copy(sunVec).multiplyScalar(1200);
  cU.uSunDir.value.copy(sunVec);
  wU.uSunDir.value.copy(sunVec);
  wU.uFogColor.value.setHex(fogColor);
  wU.uFogDensity.value = fogDensity;

  scene.fog = new THREE.FogExp2(fogColor, fogDensity);

  // Generate real-time metallic environment reflection map from Sky for PBR aircraft!
  const envScene = new THREE.Scene();
  const skyClone = new Sky();
  skyClone.scale.setScalar(1000);
  Object.keys(skyU).forEach(k => { skyClone.material.uniforms[k].value = skyU[k].value; });
  envScene.add(skyClone);
  const envRT = pmremGenerator.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;

  // Rain streaks in Storm
  if (rainSystem) { scene.remove(rainSystem); rainSystem = null; }
  if (state.weather === 'storm') {
    const rGeo = new THREE.BufferGeometry();
    const rPos = [];
    for (let i = 0; i < 1400; i++) {
      rPos.push((Math.random() - 0.5) * 260, (Math.random() - 0.5) * 160, (Math.random() - 0.5) * 260);
    }
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
    rainSystem = new THREE.Points(rGeo, new THREE.PointsMaterial({ color: 0xcbd5e1, size: 1.2, transparent: true, opacity: 0.6 }));
    scene.add(rainSystem);
  }
}

// ============================================================================
// 6. REAL SATELLITE IMAGERY + REAL AWS TERRARIUM DEM TERRAIN ENGINE
// ============================================================================
function latLonToTileFloat(lat, lon, z) {
  const n = Math.pow(2, z);
  const x = ((lon + 180) / 360) * n;
  const latRad = THREE.MathUtils.degToRad(lat);
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

async function buildAirportWorld(mapKey) {
  // Clear previous terrain
  while (terrainGroup.children.length > 0) terrainGroup.remove(terrainGroup.children[0]);
  papiLights3D = [];

  const ap = AIRPORTS[mapKey];
  const z = 13; // ~3.8 km per tile
  const centerTile = latLonToTileFloat(ap.lat, ap.lon, z);
  const baseTX = Math.floor(centerTile.x);
  const baseTY = Math.floor(centerTile.y);
  const fracX = centerTile.x - baseTX;
  const fracY = centerTile.y - baseTY;

  const metersPerTile = (40075016.686 * Math.cos(THREE.MathUtils.degToRad(ap.lat))) / Math.pow(2, z);

  // Update Live Satellite Minimap image in HUD
  const mmImg = document.getElementById('minimapImg');
  if (mmImg) mmImg.src = ESRI_SAT_URL(13, baseTX, baseTY);

  // Rotated container so real-world runway heading aligns cleanly along local -Z!
  const geoRoot = new THREE.Group();
  geoRoot.rotation.y = THREE.MathUtils.degToRad(ap.headingDeg);
  terrainGroup.add(geoRoot);

  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');

  // Stream a 5×5 grid of real Zoom 13 Satellite + Real Terrarium DEM Elevation tiles (~19 km × 19 km!)
  const radius = 2;
  const tilePromises = [];

  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const tx = baseTX + dx;
      const ty = baseTY + dy;

      const worldX = (dx + 0.5 - fracX) * metersPerTile;
      const worldZ = (dy + 0.5 - fracY) * metersPerTile;

      tilePromises.push(buildSingleSatelliteDemTile(tx, ty, z, worldX, worldZ, metersPerTile, ap.headingDeg, texLoader, geoRoot));
    }
  }

  // Also stream ultra-sharp Zoom 15 satellite tiles (3x3 grid) right over the airport apron & coastline!
  const z15 = 15;
  const c15 = latLonToTileFloat(ap.lat, ap.lon, z15);
  const b15X = Math.floor(c15.x), b15Y = Math.floor(c15.y);
  const f15X = c15.x - b15X, f15Y = c15.y - b15Y;
  const m15 = (40075016.686 * Math.cos(THREE.MathUtils.degToRad(ap.lat))) / Math.pow(2, z15);
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const sTex = texLoader.load(ESRI_SAT_URL(z15, b15X + dx, b15Y + dy));
      sTex.colorSpace = THREE.SRGBColorSpace;
      sTex.anisotropy = 16;
      const hiPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(m15 * 1.002, m15 * 1.002),
        new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.9, metalness: 0.05 })
      );
      hiPlane.rotation.x = -Math.PI / 2;
      hiPlane.position.set((dx + 0.5 - f15X) * m15, 0.12, (dy + 0.5 - f15Y) * m15);
      geoRoot.add(hiPlane);
    }
  }

  // Build High-Res PBR Runway Overlay & Glowing Approach/Edge Lights along local -Z
  buildPhotorealisticRunway(ap);

  // Add Iconic 3D Terminals, 2,200+ Lit 3D City Buildings & Suspension Bridges
  buildAirportTerminalsAndLandmarks(mapKey);

  // Wait for central tiles (non-blocking if any far tile is slow)
  await Promise.race([
    Promise.allSettled(tilePromises),
    new Promise(res => setTimeout(res, 2200))
  ]);
}

async function buildSingleSatelliteDemTile(tx, ty, z, cx, cz, sizeM, headingDeg, texLoader, parentGroup) {
  const segs = 64;
  const geo = new THREE.PlaneGeometry(sizeM * 1.004, sizeM * 1.004, segs, segs);
  geo.rotateX(-Math.PI / 2);

  // Load Esri World Imagery satellite texture
  const satTex = texLoader.load(ESRI_SAT_URL(z, tx, ty));
  satTex.colorSpace = THREE.SRGBColorSpace;
  satTex.anisotropy = 8;

  const mat = new THREE.MeshStandardMaterial({
    map: satTex,
    roughness: 0.92,
    metalness: 0.04
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(cx, 0, cz);
  parentGroup.add(mesh);

  // Fetch AWS Terrarium DEM Elevation PNG with STRICT WATER MASKING so reflective sea shines through!
  try {
    const img = await loadImageCORS(TERRARIUM_DEM_URL(z, tx, ty));
    const dim = segs + 1;
    const c = document.createElement('canvas');
    c.width = dim;
    c.height = dim;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, dim, dim);
    const pixels = ctx.getImageData(0, 0, dim, dim).data;

    // Decode raw heights + strict sea/water mask (elev <= 0.9m = water!)
    const rawH = new Float32Array(dim * dim);
    const isWater = new Uint8Array(dim * dim);
    for (let i = 0; i < dim * dim; i++) {
      const r = pixels[i * 4], g = pixels[i * 4 + 1], b = pixels[i * 4 + 2];
      const e = (r * 256 + g + b / 256) - 32768;
      if (e <= 0.9) {
        isWater[i] = 1;
        rawH[i] = -12.0;
      } else {
        isWater[i] = 0;
        rawH[i] = e;
      }
    }

    // 3x3 smoothing pass ONLY on land vertices (never drags water up over the Fresnel ocean!)
    const smoothH = new Float32Array(dim * dim);
    for (let y = 0; y < dim; y++) {
      for (let x = 0; x < dim; x++) {
        const idx = y * dim + x;
        if (isWater[idx]) {
          smoothH[idx] = -12.0;
          continue;
        }
        let sum = 0, cnt = 0;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const nx = x + ox, ny = y + oy;
            if (nx >= 0 && nx < dim && ny >= 0 && ny < dim && !isWater[ny * dim + nx]) {
              sum += rawH[ny * dim + nx];
              cnt++;
            }
          }
        }
        smoothH[idx] = cnt > 0 ? sum / cnt : rawH[idx];
      }
    }

    const pos = geo.attributes.position;
    const cosH = Math.cos(THREE.MathUtils.degToRad(headingDeg));
    const sinH = Math.sin(THREE.MathUtils.degToRad(headingDeg));

    for (let i = 0; i < pos.count; i++) {
      let elev = smoothH[i];
      const gx = cx + pos.getX(i);
      const gz = cz + pos.getZ(i);
      const localX = gx * cosH + gz * sinH;
      const localZ = -gx * sinH + gz * cosH;

      // Keep runway corridor flat on land (y = 0.0) without overriding bay water
      if (!isWater[i] && Math.abs(localX) < 580 && localZ > -3000 && localZ < 450) {
        const edgeFade = Math.max(0, Math.min(1, (Math.abs(localX) - 260) / 320));
        elev = THREE.MathUtils.lerp(0.0, Math.max(0, elev), edgeFade);
      }

      pos.setY(i, elev);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();

    // Populate real terrain-grounded 4-style 3D city neighborhoods & hillside trees across THIS tile's dry land!
    populateTileUrbanFabric(parentGroup, cx, cz, sizeM, dim, smoothH, isWater, headingDeg, tx, ty, state.map === 'istanbul');
  } catch (e) {}
}

function loadImageCORS(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

// ============================================================================
// 7. HIGH-RESOLUTION PROCEDURAL PBR RUNWAY + SKID MARKS + BLOOM LED LIGHTS
// ============================================================================
function buildPhotorealisticRunway(ap) {
  const rwyW = ap.runwayWidth;
  const rwyL = ap.runwayLength;

  // Generate 1024×2048 realistic weathered asphalt texture with tire skid marks & markings
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 2048;
  const ctx = c.getContext('2d');

  // Base dark asphalt with subtle grain
  ctx.fillStyle = '#23262d';
  ctx.fillRect(0, 0, 1024, 2048);
  for (let i = 0; i < 12000; i++) {
    const v = 30 + Math.random() * 24;
    ctx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
    ctx.fillRect(Math.random() * 1024, Math.random() * 2048, 3, 6);
  }

  // Runway Edge Stripes
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(46, 0, 14, 2048);
  ctx.fillRect(964, 0, 14, 2048);

  // Blast Pad Chevrons at Threshold (bottom of texture = Z=0)
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 10;
  for (let y = 1960; y < 2040; y += 36) {
    ctx.beginPath();
    ctx.moveTo(120, y + 32);
    ctx.lineTo(512, y);
    ctx.lineTo(904, y + 32);
    ctx.stroke();
  }

  // Threshold Piano Keys
  ctx.fillStyle = '#f8fafc';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(105 + i * 54, 1815, 30, 125);
    ctx.fillRect(615 + i * 54, 1815, 30, 125);
  }

  // Runway Number (28L or 05)
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 135px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(ap.rwyName, 512, 1740);

  // Centerline Dashes
  for (let y = 120; y < 1580; y += 110) {
    ctx.fillRect(500, y, 24, 62);
  }

  // Aiming Point Bars (Touchdown Zone)
  ctx.fillRect(210, 1380, 92, 175);
  ctx.fillRect(722, 1380, 92, 175);

  // Realistic Rubber Tire Skid Marks in Touchdown Zone!
  const skidGrad = ctx.createRadialGradient(512, 1420, 40, 512, 1420, 320);
  skidGrad.addColorStop(0, 'rgba(8, 10, 14, 0.72)');
  skidGrad.addColorStop(1, 'rgba(8, 10, 14, 0.0)');
  ctx.fillStyle = skidGrad;
  ctx.fillRect(160, 1050, 704, 680);

  const rwyTex = new THREE.CanvasTexture(c);
  rwyTex.colorSpace = THREE.SRGBColorSpace;
  rwyTex.anisotropy = 16;

  const rwyMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(rwyW, rwyL),
    new THREE.MeshStandardMaterial({ map: rwyTex, roughness: 0.78, metalness: 0.08 })
  );
  rwyMesh.rotation.x = -Math.PI / 2;
  rwyMesh.position.set(0, 0.45, -rwyL / 2);
  terrainGroup.add(rwyMesh);

  // Instanced Glowing Runway Edge, Threshold & Centerline Lights (Triggers Bloom!)
  const bulbGeo = new THREE.SphereGeometry(0.85, 6, 6);
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0xfff5c0 });
  const greenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

  for (let z = 0; z >= -rwyL; z -= 65) {
    const mat = z === 0 ? greenMat : (z <= -rwyL + 70 ? redMat : edgeMat);
    [-1, 1].forEach(side => {
      const m = new THREE.Mesh(bulbGeo, mat);
      m.position.set(side * (rwyW / 2 + 1.5), 1.0, z);
      terrainGroup.add(m);
    });
  }

  // Approach ALSF-2 Lead-In Light Barrels before threshold (Z > 0)
  for (let z = 50; z <= 550; z += 55) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(1.3, 6, 6), edgeMat);
    b.position.set(0, 1.4, z);
    terrainGroup.add(b);
    if (z === 270) {
      for (let x = -22; x <= 22; x += 6) {
        const bar = new THREE.Mesh(new THREE.SphereGeometry(1.1, 6, 6), edgeMat);
        bar.position.set(x, 1.4, z);
        terrainGroup.add(bar);
      }
    }
  }

  // Parallel Taxiway Amber Lights
  for (let z = -100; z >= -rwyL + 100; z -= 90) {
    const tx = new THREE.Mesh(new THREE.SphereGeometry(0.75, 6, 6), amberMat);
    tx.position.set(rwyW / 2 + 52, 0.9, z);
    terrainGroup.add(tx);
  }

  // 4 Dynamic 3D PAPI Lights left of Touchdown Zone
  for (let i = 0; i < 4; i++) {
    const pMat = new THREE.MeshBasicMaterial({ color: i < 2 ? 0xffffff : 0xef4444 });
    const p = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 8), pMat);
    p.position.set(-(rwyW / 2) - 10 - i * 4.5, 1.5, -340);
    terrainGroup.add(p);
    papiLights3D.push(p);
  }
}

// Shared 4-style Urban Facade Textures & Geometries (Cached once for 60 FPS!)
let urbanAssets = null;

function getUrbanAssets(isIst) {
  if (urbanAssets && urbanAssets.isIst === isIst) return urbanAssets;

  const makeFacade = (baseHex, winHex, litHex, rows, cols) => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    const rw = 256 / cols, rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        ctx.fillStyle = Math.random() < 0.22 ? litHex : winHex;
        ctx.fillRect(col * rw + 4, r * rh + 4, rw - 8, rh - 9);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    return t;
  };

  // Style 1: Modern Glass Skyscraper (Maslak/Levent & SF Downtown)
  const glassTex = makeFacade('#334155', '#1e293b', '#fde68a', 12, 8);
  const glassMat = new THREE.MeshStandardMaterial({ map: glassTex, roughness: 0.22, metalness: 0.72 });
  const darkRoof = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });

  // Style 2: Warm Plaster/Stone Mid-Rise Apartments (Muted realistic colors — NOT blinding white!)
  const aptTex = makeFacade(isIst ? '#b8aa96' : '#8f9aa8', '#334155', '#fef08a', 8, 6);
  const aptWall = new THREE.MeshStandardMaterial({ map: aptTex, roughness: 0.82, metalness: 0.05 });
  const clayRoof = new THREE.MeshStandardMaterial({ color: isIst ? 0x8f4331 : 0x525b66, roughness: 0.88 });

  // Style 3: Compact Coastal / Concrete Low-Rise Homes
  const lowTex = makeFacade(isIst ? '#a69888' : '#9ca3af', '#3f4b5b', '#fde68a', 5, 5);
  const lowWall = new THREE.MeshStandardMaterial({ map: lowTex, roughness: 0.86, metalness: 0.04 });
  const slateRoof = new THREE.MeshStandardMaterial({ color: isIst ? 0x6b4f45 : 0x475569, roughness: 0.9 });

  // Style 4: Hillside Trees / Parks
  const treeMat = new THREE.MeshStandardMaterial({ color: isIst ? 0x36532a : 0x2f4f2f, roughness: 0.92 });

  urbanAssets = {
    isIst,
    boxGeo: new THREE.BoxGeometry(1, 1, 1),
    treeGeo: new THREE.ConeGeometry(1, 2.2, 6),
    glassMats: [glassMat, glassMat, darkRoof, darkRoof, glassMat, glassMat],
    aptMats: [aptWall, aptWall, clayRoof, darkRoof, aptWall, aptWall],
    lowMats: [lowWall, lowWall, slateRoof, darkRoof, lowWall, lowWall],
    treeMat
  };
  return urbanAssets;
}

function populateTileUrbanFabric(parentGroup, cx, cz, sizeM, dim, smoothH, isWater, headingDeg, tx, ty, isIst) {
  const assets = getUrbanAssets(isIst);
  const cosH = Math.cos(THREE.MathUtils.degToRad(headingDeg));
  const sinH = Math.sin(THREE.MathUtils.degToRad(headingDeg));

  // Deterministic per-tile RNG
  let seed = Math.abs((tx * 73856093) ^ (ty * 19349663)) % 2147483647 || 12345;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  const glassList = [], aptList = [], lowList = [], treeList = [];
  const half = sizeM / 2;

  // Sample 260 candidate urban spots across EVERY tile's real dry land!
  for (let s = 0; s < 260; s++) {
    const ux = rand(), uz = rand();
    const gx = Math.min(dim - 1, Math.floor(ux * dim));
    const gz = Math.min(dim - 1, Math.floor(uz * dim));
    const idx = gz * dim + gx;

    // Strict check: ONLY place on real dry land (never in the sea!)
    if (isWater[idx]) continue;
    const elev = smoothH[idx];
    if (elev < 1.5) continue;

    const wx = cx + (ux - 0.5) * sizeM;
    const wz = cz + (uz - 0.5) * sizeM;

    // Convert to runway-aligned frame to keep airport runway & apron 100% clear!
    const localX = wx * cosH + wz * sinH;
    const localZ = -wx * sinH + wz * cosH;
    if (Math.abs(localX) < 520 && localZ > -3050 && localZ < 550) continue;

    // Higher hills (> 115m) get more trees & villas; urban coast & ridges get dense mixed buildings
    const distFromCenter = Math.hypot(localX, localZ + 1200);
    if (elev > 115 || rand() < 0.24) {
      treeList.push({ x: wx, y: elev, z: wz, r: 9 + rand() * 14, h: 12 + rand() * 16 });
      continue;
    }

    const rType = rand();
    if (rType < 0.14 && elev < 95 && distFromCenter > 1600) {
      // Modern Glass High-Rise Tower
      const w = 22 + rand() * 26, d = 22 + rand() * 26;
      const h = 42 + Math.pow(rand(), 1.5) * 125;
      glassList.push({ x: wx, y: elev, z: wz, w, h, d, rot: rand() * Math.PI, tint: 0.72 + rand() * 0.25 });
    } else if (rType < 0.56) {
      // Mid-Rise Apartment Block (varied elongated/rectangular shapes & muted urban colors)
      const w = 16 + rand() * 34, d = 14 + rand() * 24;
      const h = 15 + rand() * 30;
      aptList.push({ x: wx, y: elev, z: wz, w, h, d, rot: rand() * Math.PI, tint: 0.72 + rand() * 0.26 });
    } else {
      // Compact Low-Rise Coastal / Neighborhood Building
      const w = 12 + rand() * 22, d = 12 + rand() * 20;
      const h = 8 + rand() * 15;
      lowList.push({ x: wx, y: elev, z: wz, w, h, d, rot: rand() * Math.PI, tint: 0.68 + rand() * 0.28 });
    }
  }

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  const emitBoxes = (list, mats, hueBase) => {
    if (list.length === 0) return;
    const im = new THREE.InstancedMesh(assets.boxGeo, mats, list.length);
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      dummy.position.set(b.x, b.y + b.h / 2 - 2.0, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.rotation.set(0, b.rot, 0);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      col.setHSL(hueBase + (rand() - 0.5) * 0.06, 0.10 + rand() * 0.08, b.tint);
      im.setColorAt(i, col);
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    parentGroup.add(im);
  };

  emitBoxes(glassList, assets.glassMats, 0.58);
  emitBoxes(aptList, assets.aptMats, isIst ? 0.08 : 0.12);
  emitBoxes(lowList, assets.lowMats, isIst ? 0.06 : 0.55);

  if (treeList.length > 0) {
    const tm = new THREE.InstancedMesh(assets.treeGeo, assets.treeMat, treeList.length);
    for (let i = 0; i < treeList.length; i++) {
      const t = treeList[i];
      dummy.position.set(t.x, t.y + t.h * 0.45 - 1.0, t.z);
      dummy.scale.set(t.r, t.h, t.r);
      dummy.rotation.set(0, rand() * Math.PI, 0);
      dummy.updateMatrix();
      tm.setMatrixAt(i, dummy.matrix);
    }
    tm.instanceMatrix.needsUpdate = true;
    parentGroup.add(tm);
  }
}

function buildOttomanMosque(parent, x, y, z, scale = 1.0) {
  const mg = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.72 });
  const domeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.35 });

  // Main prayer hall
  const hall = new THREE.Mesh(new THREE.BoxGeometry(54, 24, 54), stoneMat);
  hall.position.y = 12;
  mg.add(hall);
  // Great Central Dome
  const dome = new THREE.Mesh(new THREE.SphereGeometry(24, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), domeMat);
  dome.position.y = 22;
  mg.add(dome);
  // 4 Slender Minarets
  [[-30, -30], [30, -30], [-30, 30], [30, 30]].forEach(([mx, mz]) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.4, 62, 8), stoneMat);
    shaft.position.set(mx, 31, mz);
    mg.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(2.1, 12, 8), domeMat);
    tip.position.set(mx, 68, mz);
    mg.add(tip);
  });
  mg.position.set(x, y, z);
  mg.scale.setScalar(scale);
  parent.add(mg);
}

function createApronTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1024;
  const ctx = c.getContext('2d');
  // Realistic weathered concrete apron slabs
  ctx.fillStyle = '#474e59';
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.strokeStyle = 'rgba(20, 24, 30, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 1024; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 1024); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(1024, i); ctx.stroke();
  }
  // Parallel Taxiway Yellow Centerline & Gate Lead-In Lines
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(140, 0); ctx.lineTo(140, 1024); ctx.stroke();
  for (let y = 140; y < 940; y += 160) {
    ctx.beginPath(); ctx.moveTo(140, y); ctx.lineTo(680, y); ctx.stroke();
    // Red gate safety clearance box
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.65)';
    ctx.lineWidth = 4;
    ctx.strokeRect(420, y - 55, 290, 110);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 8;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

function createTerminalGlassTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  // Architectural blue-slate curtain wall glass with steel mullions & lit interior concourse
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#1e3a5f');
  grad.addColorStop(0.55, '#3b6ea5');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  // Warm interior departure hall glow band
  ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
  ctx.fillRect(0, 110, 512, 65);
  // Vertical & horizontal steel window mullions
  ctx.fillStyle = '#0f172a';
  for (let x = 0; x < 512; x += 24) ctx.fillRect(x, 0, 3, 256);
  for (let y = 0; y < 256; y += 42) ctx.fillRect(0, y, 512, 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  return tex;
}

function buildDetailedAtcTower(parent, x, z) {
  const tg = new THREE.Group();
  const concMat = new THREE.MeshStandardMaterial({ color: 0xd6d9de, roughness: 0.65, metalness: 0.1 });
  const darkTrim = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 });
  const cabGlass = new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.08, metalness: 0.92, envMapIntensity: 1.6 });

  // Base Operations Building
  const base = new THREE.Mesh(new THREE.BoxGeometry(30, 10, 24), concMat);
  base.position.y = 5;
  tg.add(base);

  // Fluted Tapered Main Concrete Shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 6.8, 52, 16), concMat);
  shaft.position.y = 34;
  tg.add(shaft);

  // Mid-level Technical Deck Collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 6.2, 5, 16), darkTrim);
  collar.position.y = 58;
  tg.add(collar);

  // Observation Balcony Deck
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 10.5, 2.2, 16), concMat);
  deck.position.y = 61.5;
  tg.add(deck);

  // Angled Panoramic Glass Control Cab (flared outward like real modern ATC towers!)
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(12.6, 9.8, 7.2, 12), cabGlass);
  cab.position.y = 66;
  tg.add(cab);

  // Overhanging Roof Cap + White Radar Radome + Antennas + Dual Red Beacons
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(13.8, 12.6, 2.0, 12), concMat);
  roof.position.y = 70.6;
  tg.add(roof);

  const radome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 14, 14), concMat);
  radome.position.set(0, 74.2, 0);
  tg.add(radome);

  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.35, 11, 6), darkTrim);
  ant.position.set(4.5, 76.5, 0);
  tg.add(ant);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  beacon.position.set(4.5, 82.5, 0);
  tg.add(beacon);

  tg.position.set(x, 0, z);
  parent.add(tg);
}

function parkStaticAirlinersAtGates(parent) {
  const gateSpots = [
    { url: '/butter-landing/models/A320.glb', yaw: Math.PI, x: 165, z: -610, span: 35 },
    { url: '/butter-landing/models/B737.glb', yaw: Math.PI, x: 165, z: -730, span: 35 },
    { url: '/butter-landing/models/A320.glb', yaw: Math.PI, x: 165, z: -850, span: 35 },
    { url: '/butter-landing/models/B737.glb', yaw: 0, x: -165, z: -900, span: 35 }
  ];
  gateSpots.forEach(async (spot) => {
    try {
      const gltf = await gltfLoader.loadAsync(spot.url);
      const holder = new THREE.Group();
      const m = gltf.scene;
      m.rotation.y = spot.yaw;
      holder.add(m);
      holder.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(holder);
      const size = new THREE.Vector3(), center = new THREE.Vector3();
      box.getSize(size); box.getCenter(center);
      const sc = spot.span / (Math.max(size.x, size.z) || 1);
      holder.scale.setScalar(sc);
      holder.updateMatrixWorld(true);
      const sb = new THREE.Box3().setFromObject(holder);
      const sc2 = new THREE.Vector3(); sb.getCenter(sc2);
      holder.position.set(spot.x - sc2.x, 0.4 - sb.min.y, spot.z - sc2.z);
      parent.add(holder);
    } catch (e) {}
  });
}

function buildAirportTerminalsAndLandmarks(mapKey) {
  const isIst = mapKey === 'istanbul';

  // 1. CRISP CONCRETE APRON & YELLOW TAXIWAY MARKINGS (Replaces blurry satellite apron!)
  const apronTex = createApronTexture();
  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 1200),
    new THREE.MeshStandardMaterial({ map: apronTex, roughness: 0.85, metalness: 0.05 })
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(200, 0.35, -880);
  terrainGroup.add(apron);

  // 2. REALISTIC GLASS CONCOURSE TERMINALS + 6 PASSENGER JETBRIDGES (KÖRÜK)
  const glassTex = createTerminalGlassTexture();
  const glassWallMat = new THREE.MeshStandardMaterial({ map: glassTex, roughness: 0.18, metalness: 0.72 });
  const roofMatTerm = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.35 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.65 });

  // Main International Concourse (Right side of Runway)
  const mainTerm = new THREE.Mesh(
    new THREE.BoxGeometry(68, 22, 460),
    [glassWallMat, glassWallMat, roofMatTerm, roofMatTerm, glassWallMat, glassWallMat]
  );
  mainTerm.position.set(255, 11, -760);
  terrainGroup.add(mainTerm);

  // Curved Architectural Roof Overhang
  const overhang = new THREE.Mesh(new THREE.BoxGeometry(82, 2.2, 474), steelMat);
  overhang.position.set(255, 22.8, -760);
  terrainGroup.add(overhang);

  // 6 Passenger Jetbridges extending from terminal to parked aircraft gates!
  for (let i = 0; i < 5; i++) {
    const gz = -580 - i * 95;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(34, 3.8, 4.4), steelMat);
    bridge.position.set(206, 7.2, gz);
    terrainGroup.add(bridge);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 7, 8), roofMatTerm);
    pillar.position.set(194, 3.5, gz);
    terrainGroup.add(pillar);
  }

  // Secondary Cargo / Domestic Concourse (Left side)
  const westTerm = new THREE.Mesh(
    new THREE.BoxGeometry(58, 17, 260),
    [glassWallMat, glassWallMat, roofMatTerm, roofMatTerm, glassWallMat, glassWallMat]
  );
  westTerm.position.set(-220, 8.5, -920);
  terrainGroup.add(westTerm);

  // 3. DETAILED MULTI-TIERED GLASS-CAB ATC CONTROL TOWER
  buildDetailedAtcTower(terrainGroup, 195, -1120);

  // 4. REAL PARKED 3D .GLB AIRLINERS AT THE TERMINAL GATES!
  parkStaticAirlinersAtGates(terrainGroup);

  // 5. HERO LANDMARKS & ICONIC SUSPENSION BRIDGES (All surrounding 3D neighborhoods are now auto-placed on real DEM land!)
  const downtownCenter = mapKey === 'sf' ? { x: 1650, z: -4200 } : { x: 1450, z: -3800 };
  if (mapKey === 'sf') {
    const sfTower = new THREE.Mesh(
      new THREE.CylinderGeometry(16, 26, 326, 16),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.75 })
    );
    sfTower.position.set(downtownCenter.x, 163, downtownCenter.z);
    terrainGroup.add(sfTower);

    const pyramid = new THREE.Mesh(
      new THREE.ConeGeometry(28, 260, 4),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4, metalness: 0.2 })
    );
    pyramid.position.set(downtownCenter.x - 240, 130, downtownCenter.z - 280);
    terrainGroup.add(pyramid);

    buildSuspensionBridge(terrainGroup, -1250, -5600, 1400, 0xc2410c, 0.35);
    buildSuspensionBridge(terrainGroup, 2650, -4550, 1600, 0xe2e8f0, -0.45);
  } else {
    // Istanbul 15 Temmuz Şehitler Köprüsü
    buildSuspensionBridge(terrainGroup, 1950, -4600, 1450, 0xf1f5f9, 0.28, true);

    // Iconic Ottoman Mosques (Sultanahmet / Süleymaniye / Çamlıca style!)
    buildOttomanMosque(terrainGroup, 950, 2, -2950, 1.35);
    buildOttomanMosque(terrainGroup, -950, 2, -3200, 1.15);

    // Galata Tower
    const gShaft = new THREE.Mesh(new THREE.CylinderGeometry(11, 12.5, 72, 14), new THREE.MeshStandardMaterial({ color: 0xe7e0d3, roughness: 0.78 }));
    gShaft.position.set(downtownCenter.x - 320, 36, downtownCenter.z + 450);
    terrainGroup.add(gShaft);
    const gCone = new THREE.Mesh(new THREE.ConeGeometry(13, 24, 14), new THREE.MeshStandardMaterial({ color: 0x475569 }));
    gCone.position.set(downtownCenter.x - 320, 84, downtownCenter.z + 450);
    terrainGroup.add(gCone);

    // Maiden's Tower (Kız Kulesi)
    const islet = new THREE.Mesh(new THREE.CylinderGeometry(34, 40, 4, 12), new THREE.MeshStandardMaterial({ color: 0xa8a29e }));
    islet.position.set(1450, 2, -2650);
    terrainGroup.add(islet);
    const kiz = new THREE.Mesh(new THREE.CylinderGeometry(6, 7.5, 28, 10), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
    kiz.position.set(1450, 16, -2650);
    terrainGroup.add(kiz);
  }
}

function buildSuspensionBridge(parent, x, z, spanLen, towerHex, rotY, illuminated = false) {
  const bg = new THREE.Group();
  const tMat = new THREE.MeshStandardMaterial({ color: towerHex, roughness: 0.45, metalness: 0.4 });
  const dMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 5, 28), dMat);
  deck.position.y = 72;
  bg.add(deck);

  // Glowing bridge lights along road deck
  const stripColor = illuminated ? 0xef4444 : 0xfef08a;
  const strip = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 1.6, 29), new THREE.MeshBasicMaterial({ color: stripColor }));
  strip.position.y = 74;
  bg.add(strip);

  const half = spanLen * 0.27;
  [-half, half].forEach(tx => {
    [-12, 12].forEach(tz => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(11, 225, 11), tMat);
      leg.position.set(tx, 112, tz);
      bg.add(leg);
    });
    [70, 140, 205].forEach(ty => {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(11, 9, 28), tMat);
      brace.position.set(tx, ty, 0);
      bg.add(brace);
    });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(3.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    beacon.position.set(tx, 228, 0);
    bg.add(beacon);
  });

  bg.position.set(x, 0, z);
  bg.rotation.y = rotY;
  parent.add(bg);
}

// ============================================================================
// 8. REAL 3D .GLB AIRCRAFT LOADER (B737-800, A320neo, B787-9)
// ============================================================================
async function loadAircraftGLB(key) {
  const spec = FLEET[key];

  // Clear previous aircraft
  while (aircraftGroup.children.length > 0) aircraftGroup.remove(aircraftGroup.children[0]);
  strobeLights = [];

  let model;
  if (loadedModelCache[key]) {
    model = loadedModelCache[key].clone();
  } else {
    const gltf = await gltfLoader.loadAsync(spec.glbUrl);
    model = gltf.scene;

    // Enhance materials for crisp PBR reflections
    model.traverse(obj => {
      if (obj.isMesh && obj.material) {
        obj.material.envMapIntensity = 1.15;
        if (obj.material.roughness !== undefined) {
          obj.material.roughness = Math.min(obj.material.roughness, 0.45);
        }
      }
    });

    // Normalize orientation, scale & pivot so wheels rest on y = 0 and nose faces -Z
    const holder = new THREE.Group();
    model.rotation.y = spec.yawOffset;
    holder.add(model);
    holder.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(holder);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxHoriz = Math.max(size.x, size.z) || 1;
    const scaleFactor = spec.targetWingspan / maxHoriz;
    holder.scale.setScalar(scaleFactor);
    holder.updateMatrixWorld(true);

    const scaledBox = new THREE.Box3().setFromObject(holder);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);

    holder.position.x -= scaledCenter.x;
    holder.position.z -= scaledCenter.z;
    holder.position.y -= scaledBox.min.y; // Wheels sit cleanly at local y = 0!

    const wrapper = new THREE.Group();
    wrapper.add(holder);
    loadedModelCache[key] = wrapper;
    model = wrapper.clone();
  }

  aircraftGroup.add(model);

  // Add crisp, realistic Aviation Navigation, Strobe & Anti-Collision Beacon LEDs
  const halfSpan = spec.targetWingspan * 0.49;
  const redNav = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  redNav.position.set(-halfSpan, 2.8, 1.5);
  aircraftGroup.add(redNav);

  const grnNav = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  grnNav.position.set(halfSpan, 2.8, 1.5);
  aircraftGroup.add(grnNav);

  const strobeL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  strobeL.position.set(-halfSpan, 2.8, 1.8);
  const strobeR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  strobeR.position.set(halfSpan, 2.8, 1.8);
  const beaconTop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2222 }));
  beaconTop.position.set(0, 5.2, 0);

  aircraftGroup.add(strobeL, strobeR, beaconTop);
  strobeLights.push(strobeL, strobeR, beaconTop);

  // Add Real 3D Animated Retractable Landing Gear (Nose + Left/Right Main Bogies!)
  gearParts = buildAnimatedLandingGear(spec.targetWingspan);
  aircraftGroup.add(gearParts.group);

  resetAircraftTransform();
}

function buildAnimatedLandingGear(wingspan) {
  const group = new THREE.Group();
  const strutMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.35, metalness: 0.75 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
  const scale = wingspan / 36;

  // Nose Gear Pivot (folds forward & up into belly on G!)
  const nosePivot = new THREE.Group();
  nosePivot.position.set(0, 2.3 * scale, -11.5 * scale);
  const noseStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.16 * scale, 2.5 * scale, 8), strutMat);
  noseStrut.position.y = -1.25 * scale;
  nosePivot.add(noseStrut);
  [-0.28, 0.28].forEach(wx => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * scale, 0.42 * scale, 0.22 * scale, 12), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx * scale, -2.35 * scale, 0);
    nosePivot.add(tire);
  });
  group.add(nosePivot);

  // Left & Right Main Gear Pivots (fold inward into wing root bays on G!)
  const leftPivot = new THREE.Group();
  leftPivot.position.set(-3.4 * scale, 2.5 * scale, 1.4 * scale);
  const rightPivot = new THREE.Group();
  rightPivot.position.set(3.4 * scale, 2.5 * scale, 1.4 * scale);

  [leftPivot, rightPivot].forEach(pv => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.2 * scale, 2.7 * scale, 8), strutMat);
    strut.position.y = -1.35 * scale;
    pv.add(strut);
    [-0.38, 0.38].forEach(wx => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.58 * scale, 0.58 * scale, 0.3 * scale, 12), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx * scale, -2.45 * scale, 0);
      pv.add(tire);
    });
    group.add(pv);
  });

  return { group, nosePivot, leftPivot, rightPivot };
}

// ============================================================================
// 9. FLIGHT LAUNCH, RESET & PHYSICS
// ============================================================================
function resetAircraftTransform() {
  const ap = AIRPORTS[state.map];
  const fl = FLEET[state.aircraft];

  if (state.phase === 'lobby' || state.startMode === 'runway') {
    // Parked cleanly at Runway Threshold ready for Takeoff!
    state.pos.set(0, 0.5, -45);
    state.speed = 0;
    state.throttle = 0.0;
    state.gearDown = true;
    state.flapsFull = true;
    state.onGround = true;
    state.pitch = 0;
  } else if (state.startMode === 'free') {
    // Spawn directly overlooking 3D Downtown Skyscrapers, Bay Water & Suspension Bridges!
    state.pos.set(1200, 310, -2250);
    state.speed = fl.approachSpeed * 1.35;
    state.throttle = 0.78;
    state.gearDown = false;
    state.flapsFull = false;
    state.onGround = false;
    state.pitch = 0;
  } else {
    // Butter Landing Final Approach (1.7 km out, aligned on 3° glideslope)
    state.pos.set(0, 108, 1650);
    state.speed = fl.approachSpeed;
    state.throttle = 0.62;
    state.gearDown = true;
    state.flapsFull = true;
    state.onGround = false;
    state.pitch = -0.03;
  }

  state.roll = 0;
  state.yaw = 0;
  state.pitchVel = 0;
  state.rollVel = 0;
  state.yawVel = 0;
  state.vel.set(0, state.onGround ? 0 : -2.2, -state.speed);

  if (!state.isDaily) {
    const wMult = state.weather === 'storm' ? 2.1 : (state.weather === 'night' ? 1.2 : 1.0);
    const dir = Math.random() > 0.5 ? 1 : -1;
    state.crosswind = Math.round((ap.baseWind + Math.random() * 5) * wMult) * dir;
  }

  state.rolloutTimer = 0;
  state.lastCalloutAlt = 999;
  state.gearAnim = state.gearDown ? 1.0 : 0.0;
  state.engineN1 = state.throttle;
  state.autoApproach = false;
  state.paused = false;
  state.atcTakeoffSent = false;
  state.atcClimbSent = false;
  state.camOrbitYaw = 0;
  state.camOrbitPitch = 0.14;
  state.camZoom = 42;
  document.getElementById('pauseModal')?.classList.add('hidden');
  document.getElementById('autoApproachCard')?.classList.add('hidden');
  document.getElementById('atcRadioBar')?.classList.add('hidden');

  const mobSlider = document.getElementById('mobThrottleSlider');
  if (mobSlider) mobSlider.value = Math.round(state.throttle * 100);

  aircraftGroup.position.copy(state.pos);
  aircraftGroup.rotation.set(state.pitch, state.yaw, state.roll, 'YXZ');
  updateSystemsUI();
}

function launchFlight() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  saveCallsign();
  initAudio();
  state.phase = 'flying';
  resetAircraftTransform();

  document.getElementById('lobbyOverlay').classList.add('hidden');
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('flightHud').classList.remove('hidden');

  const ap = AIRPORTS[state.map];
  const fl = FLEET[state.aircraft];
  document.getElementById('hudPlaneTag').textContent = fl.shortName;
  document.getElementById('hudAirportName').textContent = ap.name;

  // Start interactive 4-step Flight Instructor
  state.tutStep = 0;
  state.tutSkipped = false;
  updateInteractiveTutorial();
  if (window.innerWidth >= 640 && state.startMode !== 'free') {
    document.getElementById('hudTutorialBar')?.classList.remove('hidden');
  } else {
    document.getElementById('hudTutorialBar')?.classList.add('hidden');
  }

  applyLanguage();
  if (engineGain && !state.muted) engineGain.gain.setTargetAtTime(0.12, audioCtx.currentTime, 0.25);

  // Trigger opening ATC Tower Radio Clearance!
  setTimeout(() => {
    if (state.phase !== 'flying') return;
    const apInfo = AIRPORTS[state.map];
    const w = Math.abs(state.crosswind);
    if (state.startMode === 'approach') transmitAtc(I18N[state.lang].atcMsgs.approach(apInfo.rwyName, w));
    else if (state.startMode === 'free') transmitAtc(I18N[state.lang].atcMsgs.city());
    else { state.atcTakeoffSent = true; transmitAtc(I18N[state.lang].atcMsgs.takeoff(apInfo.rwyName, w)); }
  }, 650);
}

function skipTutorial() {
  state.tutSkipped = true;
  document.getElementById('hudTutorialBar')?.classList.add('hidden');
}

function updateInteractiveTutorial() {
  if (state.tutSkipped || state.startMode === 'free' || window.innerWidth < 640) return;
  const dict = I18N[state.lang];
  const steps = state.startMode === 'runway' ? dict.tutTakeoff : dict.tutApproach;
  if (!steps) return;

  const knots = Math.round(state.speed * 1.94384);
  const altFt = Math.max(0, Math.round((state.pos.y - 0.5) * 3.28084));

  // Auto-advance step based on live flight telemetry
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
  const badge = document.getElementById('tutBadge');
  const keyEl = document.getElementById('tutKey');
  const titleEl = document.getElementById('tutTitle');
  const subEl = document.getElementById('tutSub');
  const skipEl = document.getElementById('tutSkipBtn');
  const dotsEl = document.getElementById('tutDots');

  if (badge) badge.textContent = `${dict.tutHeader} ${state.tutStep + 1}/${steps.length}`;
  if (keyEl) keyEl.textContent = cur.key;
  if (titleEl) titleEl.textContent = cur.title;
  if (subEl) subEl.textContent = cur.sub;
  if (skipEl) skipEl.textContent = dict.tutSkip;
  if (dotsEl) {
    for (let i = 0; i < dotsEl.children.length; i++) {
      dotsEl.children[i].className = i <= state.tutStep
        ? 'w-4 h-1 rounded-full bg-orange-400 transition-all'
        : 'w-4 h-1 rounded-full bg-slate-700 transition-all';
    }
  }

  // Live numeric progress bar for Takeoff throttle/speed & Approach alignment
  const pWrap = document.getElementById('tutProgressWrap');
  const pBar = document.getElementById('tutProgressBar');
  const pVal = document.getElementById('tutProgressVal');
  if (pWrap && pBar && pVal) {
    if (state.startMode === 'runway' && state.tutStep === 0) {
      const pct = Math.min(100, Math.round((state.throttle / 0.85) * 100));
      pWrap.classList.remove('hidden');
      pBar.style.width = pct + '%';
      pVal.textContent = `N1 ${Math.round(21 + state.throttle * 78)}%`;
    } else if (state.startMode === 'runway' && state.tutStep === 1) {
      const pct = Math.min(100, Math.round((knots / 130) * 100));
      pWrap.classList.remove('hidden');
      pBar.style.width = pct + '%';
      pVal.textContent = `${knots} / 130 KT`;
    } else {
      pWrap.classList.add('hidden');
    }
  }
}

function retryApproach() {
  state.phase = 'flying';
  state.tutStep = 0;
  resetAircraftTransform();
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('flightHud').classList.remove('hidden');
  if (window.innerWidth >= 640 && !state.tutSkipped && state.startMode !== 'free') {
    document.getElementById('hudTutorialBar')?.classList.remove('hidden');
    updateInteractiveTutorial();
  }
  if (engineGain && !state.muted) engineGain.gain.setTargetAtTime(0.12, audioCtx.currentTime, 0.15);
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
    // Realistic Jet Turbine Spool-Up / Spool-Down Inertia (~3.5s full spool, never instant!)
    const spoolRate = state.throttle > state.engineN1 ? 0.28 : 0.36;
    state.engineN1 += Math.sign(state.throttle - state.engineN1) * Math.min(Math.abs(state.throttle - state.engineN1), spoolRate * dt);

    if (state.onGround) {
      // Realistic Heavy-Jet Runway Takeoff Mass Acceleration (B737/A320 ~20s to Vr, B787 heavier!)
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

      // Realistic Heavy-Jet Rotation Inertia: Nose lifts smoothly with weight ONLY above Vr (~122 kt = 63 m/s)
      const liftAuth = Math.max(0, Math.min(1, (state.speed - 58) / 14));
      if (liftAuth > 0.15 && pitchIn > 0.05) {
        state.pitchVel += (pitchIn * 0.26 * liftAuth - state.pitchVel) * Math.min(1, 3.0 * dt);
      } else {
        state.pitchVel += (0 - state.pitchVel) * Math.min(1, 4.5 * dt);
      }
      state.pitch = Math.max(0, Math.min(0.24, state.pitch + state.pitchVel * dt));
      if (state.pitch > 0.085 && state.speed > 64) {
        state.onGround = false;
      } else if (pitchIn <= 0.05) {
        state.pitch = THREE.MathUtils.lerp(state.pitch, 0, 3.0 * dt);
      }

      const fwd = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(0, state.yaw, 0, 'YXZ'));
      state.vel.copy(fwd).multiplyScalar(state.speed);
      state.pos.addScaledVector(state.vel, dt);
      state.pos.y = 0.5;
    } else {
      // Auto-Approach Autopilot (İNİŞE GEÇ) — True ILS CAT III Localizer + Glideslope + Crosswind Compensation!
      if (state.autoApproach) {
        const overOrBeforeRwy = state.pos.z > -ap.runwayLength * 0.7;
        const onFinalCone = state.pos.z > -150 && Math.abs(state.pos.x) < 1200;

        let desiredYaw = 0;
        let distToRwy = Math.max(0, state.pos.z + 180);

        if (onFinalCone) {
          // ILS Localizer: smoothly capture X = 0 centerline + cancel crosswind drift!
          const effW = state.crosswind + (state.weather === 'storm' ? state.windGust * 1.7 : state.windGust * 0.4);
          const windDriftMs = effW * 0.14;
          const crabYaw = Math.atan2(windDriftMs, Math.max(40, state.speed));
          const locIntercept = Math.max(-0.48, Math.min(0.48, state.pos.x * 0.0028));
          desiredYaw = locIntercept + crabYaw;
        } else {
          // Outside final cone (e.g. after takeoff / city flight): steer to Final Approach Fix (0, +1600) first!
          const fixX = 0, fixZ = 1650;
          const dx = fixX - state.pos.x, dz = fixZ - state.pos.z;
          desiredYaw = Math.atan2(-dx, -dz);
          distToRwy = Math.hypot(dx, dz) + 1650;
        }

        let yawErr = desiredYaw - state.yaw;
        while (yawErr > Math.PI) yawErr -= Math.PI * 2;
        while (yawErr < -Math.PI) yawErr += Math.PI * 2;

        // Speed-Holding Auto-Throttle PID (144 kt on approach, idle on flare -> ZERO Stall!)
        const inFlare = onFinalCone && state.pos.z < 120 && state.pos.y < 14;
        if (inFlare) {
          state.throttle = THREE.MathUtils.lerp(state.throttle, 0.12, 2.5 * dt);
        } else {
          const targetAirspeed = distToRwy > 900 ? fl.approachSpeed * 1.06 : fl.approachSpeed * 0.98;
          const spdErr = targetAirspeed - state.speed;
          state.throttle = Math.max(0.45, Math.min(0.95, state.throttle + spdErr * 0.03 * dt));
        }

        if (!state.flapsFull && distToRwy < 3800) { state.flapsFull = true; updateSystemsUI(); }
        if (!state.gearDown && distToRwy < 3200) { state.gearDown = true; playHydraulicServo(); updateSystemsUI(); }

        if (Math.abs(rollIn) < 0.05) {
          const targetRoll = Math.max(-0.36, Math.min(0.36, yawErr * 1.8));
          state.roll = THREE.MathUtils.lerp(state.roll, targetRoll, 3.2 * dt);
          // Direct fine yaw damping when aligned on short final so it locks dead-center on X=0!
          if (onFinalCone && Math.abs(state.pos.x) < 120) {
            state.yaw = THREE.MathUtils.lerp(state.yaw, desiredYaw, 2.2 * dt);
            state.pos.x = THREE.MathUtils.lerp(state.pos.x, 0, 0.45 * dt);
          }
        }
        if (Math.abs(pitchIn) < 0.05) {
          const idealAlt = onFinalCone
            ? Math.max(0.5, Math.min(340, (state.pos.z + 180) * 0.062))
            : Math.max(140, Math.min(340, distToRwy * 0.068));
          const altErr = idealAlt - state.pos.y;
          const targetPitch = inFlare
            ? 0.042
            : Math.max(-0.09, Math.min(0.11, altErr * 0.0028 - 0.014));
          state.pitch = THREE.MathUtils.lerp(state.pitch, targetPitch, 2.4 * dt);
        }
      }

      // Airborne Aerodynamics with Realistic Angular Inertia & Damping (Heavy Jet Weight!)
      const inertiaResp = state.aircraft === 'b787' ? 2.6 : 3.4;
      const targetPitchVel = pitchIn * fl.pitchRate * 0.72;
      const targetRollVel = rollIn * fl.rollRate * 0.82;
      const targetYawVel = yawIn * fl.yawRate;

      state.pitchVel += (targetPitchVel - state.pitchVel) * Math.min(1, inertiaResp * dt);
      state.rollVel += (targetRollVel - state.rollVel) * Math.min(1, (inertiaResp + 0.8) * dt);
      state.yawVel += (targetYawVel - state.yawVel) * Math.min(1, 3.5 * dt);

      state.pitch += state.pitchVel * dt;
      state.roll += state.rollVel * dt;
      state.yaw += state.yawVel * dt;

      if (state.assist && !state.autoApproach) {
        if (Math.abs(rollIn) < 0.05) state.roll *= Math.pow(0.24, dt);
        if (Math.abs(pitchIn) < 0.05) state.pitch = THREE.MathUtils.lerp(state.pitch, -0.012, 0.32 * dt);
      }

      state.pitch = Math.max(-0.52, Math.min(0.52, state.pitch));
      state.roll = Math.max(-1.02, Math.min(1.02, state.roll));
      state.yaw += Math.sin(state.roll) * 0.55 * dt;

      // Speed responds smoothly to ACTUAL spooled engineN1 (realistic turbine inertia!)
      const targetSpd = fl.minSpeed * 0.68 + state.engineN1 * (fl.maxSpeed - fl.minSpeed * 0.68);
      let drag = 1.0 + (state.flapsFull ? 0.14 : 0) + (state.gearDown ? 0.08 : 0);
      const massLag = state.aircraft === 'b787' ? 0.015 : 0.020;
      state.speed += ((targetSpd / drag) - state.speed) * (fl.accel * massLag) * dt - Math.sin(state.pitch) * 15.0 * dt;
      state.speed = Math.max(36, Math.min(fl.maxSpeed, state.speed));

      const euler = new THREE.Euler(state.pitch, state.yaw, state.roll, 'YXZ');
      const forward = new THREE.Vector3(0, 0, -1).applyEuler(euler);
      state.vel.copy(forward).multiplyScalar(state.speed);

      const stallRatio = Math.max(0, 1 - (state.speed / fl.minSpeed));
      state.vel.y += (state.flapsFull ? -1.25 : -0.8) - stallRatio * 13.5;

      // Crosswind drift
      state.windGust = Math.sin(clock.elapsedTime * 0.85) * 3.0 + Math.cos(clock.elapsedTime * 1.9) * 1.5;
      const effWind = state.crosswind + (state.weather === 'storm' ? state.windGust * 1.7 : state.windGust * 0.4);
      state.pos.x += effWind * 0.14 * dt;

      state.pos.addScaledVector(state.vel, dt);

      // GPWS Callouts
      const aglFt = Math.max(0, (state.pos.y - 0.5) * 3.28084);
      checkGpwsCallouts(aglFt);

      // Climbout ATC Clearance when passing 80 ft after runway takeoff
      if (!state.atcClimbSent && state.startMode === 'runway' && aglFt > 85) {
        state.atcClimbSent = true;
        transmitAtc(I18N[state.lang].atcMsgs.airborne());
      }

      // Touchdown Detection
      if (state.pos.y <= 0.65) {
        const overRwyX = Math.abs(state.pos.x) <= (ap.runwayWidth / 2 + 4);
        const overRwyZ = state.pos.z <= 40 && state.pos.z >= -(ap.runwayLength + 30);
        if (overRwyX && overRwyZ) {
          handleRunwayTouchdown(ap);
        } else {
          handleCrash(I18N[state.lang].crashReasons.offRunway);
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
    state.pos.y = 0.5;

    if (state.speed > 14 && Math.random() < 0.45) {
      spawnSmokePuff(state.pos.x, 0.9, state.pos.z + 2, 0xf1f5f9);
    }
    if (state.rolloutTimer >= 1.5 || state.speed <= 2) {
      state.phase = 'ended';
      showScorecardModal();
    }
  }

  aircraftGroup.position.copy(state.pos);
  aircraftGroup.rotation.set(state.pitch, state.yaw, state.roll, 'YXZ');

  // Blink Aviation Strobes
  const blink = (Math.floor(clock.elapsedTime * 2.2) % 2 === 0);
  strobeLights.forEach((s, i) => { s.visible = i === 2 ? !blink : blink; });

  // Animate 3D Retractable Landing Gear (smooth 1.6s hydraulic fold!)
  const gearTarget = state.gearDown ? 1.0 : 0.0;
  state.gearAnim += Math.sign(gearTarget - state.gearAnim) * Math.min(Math.abs(gearTarget - state.gearAnim), dt * 0.65);
  if (gearParts) {
    const t = state.gearAnim; // 1 = extended, 0 = folded into belly
    gearParts.group.visible = t > 0.02;
    gearParts.nosePivot.rotation.x = -(1 - t) * (Math.PI * 0.52);
    gearParts.leftPivot.rotation.z = (1 - t) * (Math.PI * 0.52);
    gearParts.rightPivot.rotation.z = -(1 - t) * (Math.PI * 0.52);
  }

  updateParticles(dt);

  if (rainSystem) {
    rainSystem.position.copy(state.pos);
    const arr = rainSystem.geometry.attributes.position.array;
    for (let i = 1; i < arr.length; i += 3) {
      arr[i] -= 130 * dt;
      if (arr[i] < -80) arr[i] = 80;
    }
    rainSystem.geometry.attributes.position.needsUpdate = true;
  }
}

function handleRunwayTouchdown(ap) {
  const fpm = Math.round(Math.abs(Math.min(0, state.vel.y)) * 196.85);
  const gForce = +(1.0 + Math.abs(Math.min(0, state.vel.y)) * 0.14).toFixed(2);
  const centerErr = +Math.abs(state.pos.x).toFixed(1);
  const bankDeg = Math.abs(THREE.MathUtils.radToDeg(state.roll));

  for (let i = 0; i < 12; i++) {
    spawnSmokePuff(state.pos.x + (Math.random() - 0.5) * 4, 0.9, state.pos.z, 0xf8fafc);
  }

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

  let rankKey = 'butter';
  if (fpm <= 58) rankKey = 'butter';
  else if (fpm <= 125) rankKey = 'smooth';
  else if (fpm <= 220) rankKey = 'firm';
  else if (fpm <= 380) rankKey = 'hard';
  else rankKey = 'ryanair';

  state.touchdownFpm = fpm;
  state.touchdownG = gForce;
  state.touchdownCenterErr = centerErr;
  state.touchdownScore = totalScore;
  state.touchdownRankKey = rankKey;

  if (rankKey === 'butter') {
    speakCallout('Butter!');
    showHudAlert(`🧈 PURE BUTTER! -${fpm} FPM`, 'bg-amber-400 text-slate-950');
  } else if (rankKey === 'ryanair') {
    showHudAlert(`💀 RYANAIR CERTIFIED! -${fpm} FPM`, 'bg-red-500 text-white');
  }
  transmitAtc(I18N[state.lang].atcMsgs.landed(totalScore));

  state.phase = 'rollout';
  state.rolloutTimer = 0;
  state.pos.y = 0.5;

  if (totalScore >= 50) {
    submitScoreToFirebase({
      callsign: getCallsign(),
      score: totalScore,
      fpm,
      gForce,
      map: state.map,
      aircraft: state.aircraft,
      weather: state.weather,
      rank: rankKey,
      ts: Date.now()
    });
  }
}

function handleCrash(reason) {
  state.phase = 'ended';
  state.touchdownFpm = Math.round(Math.abs(state.vel.y) * 196.85);
  state.touchdownG = +(1.0 + Math.abs(state.vel.y) * 0.25).toFixed(2);
  state.touchdownCenterErr = +Math.abs(state.pos.x).toFixed(1);
  state.touchdownScore = 0;
  state.touchdownRankKey = 'crash';

  for (let i = 0; i < 18; i++) {
    spawnSmokePuff(state.pos.x + (Math.random() - 0.5) * 7, Math.max(1, state.pos.y), state.pos.z + (Math.random() - 0.5) * 7, 0xf97316);
  }
  playCrashSound();
  silenceEngineAudio();
  showScorecardModal(reason);
}

// ============================================================================
// 10. CAMERA & SCROLLING TAPE AVIATION HUD
// ============================================================================
function updateCamera(dt) {
  if (state.phase === 'lobby') {
    // Cinematic Low-Angle Hero Showcase framing gleaming 3D aircraft, runway lights, ATC tower & sky!
    lobbyOrbit += dt * 0.11;
    const focus = new THREE.Vector3(0, 5.2, -52);
    const sweep = Math.sin(lobbyOrbit) * 0.55; // Smooth sweeping hero arc around nose & wing!
    camera.position.set(
      Math.sin(sweep + 0.52) * 34,
      5.8 + Math.sin(lobbyOrbit * 0.7) * 1.4,
      focus.z - Math.cos(sweep + 0.52) * 36
    );
    camera.lookAt(focus);
    return;
  }

  const euler = new THREE.Euler(state.pitch, state.yaw, state.roll, 'YXZ');

  if (state.camMode === 0) {
    // 0: Cinematic Follow Cam with 360° Left-Click Mouse Orbit & Scroll Zoom!
    aircraftGroup.visible = true;
    const camYaw = state.yaw + state.camOrbitYaw;
    const camPitch = state.pitch * 0.25 + state.camOrbitPitch;
    const dist = state.camZoom;
    const off = new THREE.Vector3(
      Math.sin(camYaw) * Math.cos(camPitch) * dist,
      Math.sin(camPitch) * dist + 4.5,
      Math.cos(camYaw) * Math.cos(camPitch) * dist
    );
    camera.position.lerp(state.pos.clone().add(off), Math.min(1, dt * 10));
    const lookOff = Math.abs(state.camOrbitYaw) > 0.08
      ? new THREE.Vector3(0, 2.5, 0)
      : new THREE.Vector3(0, 3.2, -55).applyEuler(euler);
    camera.lookAt(state.pos.clone().add(lookOff));
  } else if (state.camMode === 1) {
    // 1: Cockpit View
    aircraftGroup.visible = false;
    camera.position.copy(state.pos).add(new THREE.Vector3(0, 4.2, -14).applyEuler(euler));
    camera.quaternion.setFromEuler(euler);
  } else if (state.camMode === 2) {
    // 2: Passenger Wing Window View
    aircraftGroup.visible = true;
    camera.position.copy(state.pos).add(new THREE.Vector3(-22, 4.5, 6).applyEuler(euler));
    camera.lookAt(state.pos.clone().add(new THREE.Vector3(0, 1.5, -60).applyEuler(euler)));
  } else if (state.camMode === 3) {
    // 3: Airport Control Tower View
    aircraftGroup.visible = true;
    camera.position.set(145, 68, -1060);
    camera.lookAt(state.pos);
  } else if (state.camMode === 4) {
    // 4: Auto Cinematic 360° Orbit Cam
    aircraftGroup.visible = true;
    const a = clock.elapsedTime * 0.35;
    camera.position.set(state.pos.x + Math.sin(a) * 48, state.pos.y + 12, state.pos.z + Math.cos(a) * 48);
    camera.lookAt(state.pos.clone().add(new THREE.Vector3(0, 2.5, 0)));
  } else if (state.camMode === 5) {
    // 5: Dramatic Flyby Cam (ahead & to the side looking back at the jet!)
    aircraftGroup.visible = true;
    const ahead = new THREE.Vector3(18, 5, -52).applyEuler(euler);
    camera.position.lerp(state.pos.clone().add(ahead), Math.min(1, dt * 3.5));
    camera.lookAt(state.pos);
  } else {
    // 6: Top-Down Satellite Overview Cam
    aircraftGroup.visible = true;
    camera.position.set(state.pos.x, state.pos.y + 135, state.pos.z + 18);
    camera.lookAt(state.pos);
  }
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
    ctx.beginPath();
    ctx.moveTo(w - 10, y);
    ctx.lineTo(w, y);
    ctx.stroke();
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
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';

  const pxPerDeg = 2.4;
  const cardinals = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
  const startDeg = Math.floor((hdgDeg - 55) / 10) * 10;
  const endDeg = Math.ceil((hdgDeg + 55) / 10) * 10;

  for (let d = startDeg; d <= endDeg; d += 10) {
    const x = w / 2 + (d - hdgDeg) * pxPerDeg;
    if (x < -10 || x > w + 10) continue;
    const norm = ((d % 360) + 360) % 360;
    const isMajor = norm % 30 === 0;
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x, isMajor ? h - 7 : h - 4);
    ctx.stroke();
    if (isMajor) {
      ctx.fillStyle = cardinals[norm] ? '#fb923c' : '#cbd5e1';
      ctx.fillText(cardinals[norm] || String(norm / 10).padStart(2, '0'), x, h - 10);
    }
  }
}

function updateHud() {
  if (state.phase !== 'flying' && state.phase !== 'rollout') return;
  const ap = AIRPORTS[state.map];
  const fl = FLEET[state.aircraft];

  const knots = Math.round(state.speed * 1.94384);
  const mach = (state.speed / 340).toFixed(2);
  const altFt = Math.max(0, Math.round((state.pos.y - 0.5) * 3.28084));
  const fpm = Math.round(state.vel.y * 196.85);
  const hdg = Math.round(((ap.headingDeg - THREE.MathUtils.radToDeg(state.yaw)) % 360 + 360) % 360);
  const distM = Math.max(0, state.pos.z);

  document.getElementById('hudSpeedBox').textContent = knots;
  document.getElementById('hudMachBox').textContent = `M ${mach}`;
  document.getElementById('hudAltBox').textContent = altFt;
  document.getElementById('hudVsiBox').textContent = `${fpm > 0 ? '+' : ''}${fpm} fpm`;
  document.getElementById('hudRaBox').textContent = `RA ${altFt}`;
  document.getElementById('hudHeadingBox').textContent = `${String(hdg).padStart(3, '0')}°`;
  const dict = I18N[state.lang];
  document.getElementById('hudRwyMeta').textContent = `${ap.code} ${ap.rwyName} • ${distM >= 1000 ? (distM / 1000).toFixed(1) + ' km' : Math.round(distM) + ' m'} • ${dict.windShort} ${Math.abs(state.crosswind)}kt`;

  // Scrolling Speed, Altitude & Compass Canvas Tapes
  drawScrollingTape('speedTapeCanvas', knots, 20, 1.4, '#cbd5e1');
  drawScrollingTape('altTapeCanvas', altFt, 100, 0.28, '#cbd5e1');
  drawCompassTape(hdg);

  // Dual N1% SVG Engine Gauges (Reads ACTUAL spooled engineN1 for realistic turbine spin-up!)
  const n1 = Math.round(21 + state.engineN1 * 78);
  const dashOffset = 113 - (n1 / 100) * 113;
  ['1', '2'].forEach(i => {
    const arc = document.getElementById('n1Arc' + i);
    const val = document.getElementById('n1Val' + i);
    if (arc) {
      arc.style.strokeDashoffset = dashOffset;
      arc.style.stroke = n1 > 92 ? '#fb923c' : '#34d399';
    }
    if (val) val.textContent = n1;
  });
  document.getElementById('hudThrText').textContent = `${dict.thrShort} ${Math.round(state.throttle * 100)}%`;

  // Show/Update 1-Click Auto-Approach ("İNİŞE GEÇ") & Live Guidance Card
  const btnAp = document.getElementById('btnAutoApproach');
  const cardAp = document.getElementById('autoApproachCard');
  if (btnAp && cardAp) {
    if (!state.onGround && state.phase === 'flying') {
      if (state.autoApproach) {
        btnAp.classList.add('hidden');
        cardAp.classList.remove('hidden');
        const aimZ = state.pos.z > 200 ? -120 : -500;
        const dx = 0 - state.pos.x, dz = aimZ - state.pos.z;
        const desiredYaw = Math.atan2(-dx, -dz);
        let yawErr = desiredYaw - state.yaw;
        while (yawErr > Math.PI) yawErr -= Math.PI * 2;
        while (yawErr < -Math.PI) yawErr += Math.PI * 2;
        const degErr = THREE.MathUtils.radToDeg(yawErr);
        const arrowEl = document.getElementById('apDirArrow');
        const txtEl = document.getElementById('apDirText');
        const metaEl = document.getElementById('apMetaText');
        const thrBadge = document.getElementById('apAutoThrBadge');
        if (arrowEl) arrowEl.style.transform = `rotate(${Math.max(-90, Math.min(90, -degErr * 2))}deg)`;
        if (txtEl) txtEl.textContent = degErr < -6 ? dict.apTurnRight : (degErr > 6 ? dict.apTurnLeft : dict.apAligned);
        if (thrBadge) thrBadge.textContent = dict.apAutoThr;
        const remKm = (Math.hypot(dx, dz) / 1000).toFixed(1);
        if (metaEl) metaEl.textContent = `${remKm} km • ${knots} kt`;
      } else {
        cardAp.classList.add('hidden');
        btnAp.classList.remove('hidden');
        btnAp.textContent = dict.autoApproachBtn;
      }
    } else {
      btnAp.classList.add('hidden');
      cardAp.classList.add('hidden');
    }
  }

  // Live Step-by-Step Flight Instructor
  updateInteractiveTutorial();

  // Update Minimap Dot
  const dot = document.getElementById('minimapPlaneDot');
  if (dot) {
    const px = 50 + Math.max(-42, Math.min(42, (state.pos.x / 1800) * 50));
    const py = 50 + Math.max(-42, Math.min(42, ((state.pos.z + 600) / 2600) * 50));
    dot.style.left = px + '%';
    dot.style.top = py + '%';
    dot.style.transform = `translate(-50%,-50%) rotate(${-THREE.MathUtils.radToDeg(state.yaw)}deg)`;
  }

  // PAPI Glideslope
  const distToAim = Math.max(20, state.pos.z + 340);
  const slopeDeg = THREE.MathUtils.radToDeg(Math.atan2(Math.max(0, state.pos.y), distToAim));
  let whites = 2;
  if (slopeDeg > 4.6) whites = 4;
  else if (slopeDeg > 3.7) whites = 3;
  else if (slopeDeg >= 2.5) whites = 2;
  else if (slopeDeg >= 1.7) whites = 1;
  else whites = 0;

  const papiEl = document.getElementById('hudPapiLights');
  if (papiEl) {
    for (let i = 0; i < 4; i++) {
      const isW = i < whites;
      papiEl.children[i].className = isW
        ? 'w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_8px_#fff]'
        : 'w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]';
      if (papiLights3D[i]) papiLights3D[i].material.color.setHex(isW ? 0xffffff : 0xef4444);
    }
  }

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

// ============================================================================
// 11. PARTICLES, AUDIO & GPWS CALLOUTS
// ============================================================================
function spawnSmokePuff(x, y, z, color) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.6, 6, 6),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.72 })
  );
  mesh.position.set(x, y, z);
  scene.add(mesh);
  particles.push({ mesh, life: 1.0, vy: 1.8 + Math.random() * 2.5 });
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt * 0.85;
    p.mesh.position.y += p.vy * dt;
    p.mesh.scale.multiplyScalar(1 + dt * 1.7);
    p.mesh.material.opacity = Math.max(0, p.life * 0.65);
    if (p.life <= 0) { scene.remove(p.mesh); particles.splice(i, 1); }
  }
}

// 5-Layer Procedural Boeing/Airbus Jet Audio Engine (Web Audio API — Zero MP3s!)
let audioNodes = null;

function createNoiseBuffer(ctx, seconds = 2.0, pink = true) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    if (pink) {
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.06) * 2.2;
    } else {
      data[i] = white;
    }
  }
  return buf;
}

function initAudio() {
  if (audioCtx) { if (audioCtx.state === 'suspended') audioCtx.resume(); return; }
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const masterGain = audioCtx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(audioCtx.destination);
    engineGain = masterGain;

    const pinkBuf = createNoiseBuffer(audioCtx, 2.5, true);
    const whiteBuf = createNoiseBuffer(audioCtx, 2.0, false);

    // Layer 1: Jet Exhaust Roar (Deep filtered pink noise)
    const roarSrc = audioCtx.createBufferSource();
    roarSrc.buffer = pinkBuf; roarSrc.loop = true;
    const roarFilter = audioCtx.createBiquadFilter();
    roarFilter.type = 'lowpass'; roarFilter.frequency.value = 260;
    const roarGain = audioCtx.createGain();
    roarGain.gain.value = 0.25;
    roarSrc.connect(roarFilter); roarFilter.connect(roarGain); roarGain.connect(masterGain);
    roarSrc.start();

    // Layer 2: Dual Turbine Fan Whine (N1% pitch sweep)
    const fanOsc1 = audioCtx.createOscillator();
    const fanOsc2 = audioCtx.createOscillator();
    fanOsc1.type = 'triangle'; fanOsc2.type = 'sine';
    fanOsc1.frequency.value = 420; fanOsc2.frequency.value = 426;
    const fanFilter = audioCtx.createBiquadFilter();
    fanFilter.type = 'bandpass'; fanFilter.frequency.value = 720; fanFilter.Q.value = 2.4;
    const fanGain = audioCtx.createGain();
    fanGain.gain.value = 0.03;
    fanOsc1.connect(fanFilter); fanOsc2.connect(fanFilter);
    fanFilter.connect(fanGain); fanGain.connect(masterGain);
    fanOsc1.start(); fanOsc2.start();

    // Layer 3: Airspeed Wind Rush (Bandpass white noise scaled by IAS)
    const windSrc = audioCtx.createBufferSource();
    windSrc.buffer = whiteBuf; windSrc.loop = true;
    const windFilter = audioCtx.createBiquadFilter();
    windFilter.type = 'bandpass'; windFilter.frequency.value = 950; windFilter.Q.value = 0.9;
    const windGain = audioCtx.createGain();
    windGain.gain.value = 0.01;
    windSrc.connect(windFilter); windFilter.connect(windGain); windGain.connect(masterGain);
    windSrc.start();

    // Layer 4: Runway Tire / Asphalt Contact Rumble (Active only onGround / rollout)
    const rumbleSrc = audioCtx.createBufferSource();
    rumbleSrc.buffer = pinkBuf; rumbleSrc.loop = true;
    const rumbleFilter = audioCtx.createBiquadFilter();
    rumbleFilter.type = 'lowpass'; rumbleFilter.frequency.value = 75;
    const rumbleGain = audioCtx.createGain();
    rumbleGain.gain.value = 0;
    rumbleSrc.connect(rumbleFilter); rumbleFilter.connect(rumbleGain); rumbleGain.connect(masterGain);
    rumbleSrc.start();

    engineOsc = fanOsc1;
    audioNodes = { masterGain, roarFilter, roarGain, fanOsc1, fanOsc2, fanFilter, fanGain, windFilter, windGain, rumbleGain };
  } catch (e) {}
}

function playHydraulicServo() {
  if (!audioCtx || state.muted) return;
  try {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(185, audioCtx.currentTime);
    osc.frequency.linearRampToValueAtTime(240, audioCtx.currentTime + 0.35);
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 340; bp.Q.value = 3.0;
    g.gain.setValueAtTime(0.06, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.42);
    osc.connect(bp); bp.connect(g); g.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.42);
  } catch (e) {}
}

function silenceEngineAudio() {
  if (audioCtx && engineGain) {
    try {
      engineGain.gain.cancelScheduledValues(audioCtx.currentTime);
      engineGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.04);
    } catch (e) {}
  }
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
}

function updateAudioEngine() {
  if (!audioCtx || !audioNodes) return;
  const now = audioCtx.currentTime;
  if (state.muted || state.paused || (state.phase !== 'flying' && state.phase !== 'rollout')) {
    audioNodes.masterGain.gain.setTargetAtTime(0, now, 0.05);
    return;
  }

  audioNodes.masterGain.gain.setTargetAtTime(0.62, now, 0.15);
  const thr = state.engineN1; // Driven by actual spooling turbine N1!
  const knots = state.speed * 1.94384;

  // 1. Jet Exhaust Roar swells dramatically above 70% N1
  audioNodes.roarFilter.frequency.setTargetAtTime(150 + thr * 520, now, 0.12);
  audioNodes.roarGain.gain.setTargetAtTime(0.10 + Math.pow(thr, 1.4) * 0.42, now, 0.12);

  // 2. Dual Turbine Fan Whine
  const fanFreq = 320 + thr * 980;
  audioNodes.fanOsc1.frequency.setTargetAtTime(fanFreq, now, 0.12);
  audioNodes.fanOsc2.frequency.setTargetAtTime(fanFreq * 1.015, now, 0.12);
  audioNodes.fanFilter.frequency.setTargetAtTime(fanFreq * 1.15, now, 0.12);
  audioNodes.fanGain.gain.setTargetAtTime(0.015 + thr * 0.045, now, 0.12);

  // 3. Airspeed Wind Rush
  const windLevel = Math.max(0, Math.min(0.24, (knots - 60) / 850));
  audioNodes.windFilter.frequency.setTargetAtTime(650 + knots * 4.5, now, 0.15);
  audioNodes.windGain.gain.setTargetAtTime(windLevel, now, 0.15);

  // 4. Runway Contact Rumble
  const onRwy = (state.onGround || state.phase === 'rollout') && state.speed > 5;
  audioNodes.rumbleGain.gain.setTargetAtTime(onRwy ? Math.min(0.45, state.speed * 0.008) : 0, now, 0.08);
}

function playTireScreech(intensity) {
  if (!audioCtx || state.muted) return;
  try {
    const len = audioCtx.sampleRate * 0.28;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.4));
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1400;
    const g = audioCtx.createGain(); g.gain.value = 0.18 + intensity * 0.22;
    src.connect(bp); bp.connect(g); g.connect(audioCtx.destination);
    src.start();
  } catch (e) {}
}

function playCrashSound() {
  if (!audioCtx || state.muted) return;
  try {
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(22, audioCtx.currentTime + 0.55);
    g.gain.setValueAtTime(0.32, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.55);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.55);
  } catch (e) {}
}

function checkGpwsCallouts(aglFt) {
  for (const t of [100, 50, 30, 20, 10]) {
    if (aglFt <= t && state.lastCalloutAlt > t) {
      state.lastCalloutAlt = t;
      speakCallout(t === 20 ? 'Twenty. Retard!' : String(t));
      break;
    }
  }
}

function playRadioSquelch() {
  if (!audioCtx || state.muted) return;
  try {
    const len = Math.floor(audioCtx.sampleRate * 0.14);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) * 0.55;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 2100; bp.Q.value = 1.8;
    const g = audioCtx.createGain(); g.gain.value = 0.22;
    src.connect(bp); bp.connect(g); g.connect(audioCtx.destination);
    src.start();
  } catch (e) {}
}

let atcHideTimer = null;
function transmitAtc(msg) {
  if (!msg) return;
  const bar = document.getElementById('atcRadioBar');
  const spk = document.getElementById('atcSpeaker');
  const txt = document.getElementById('atcMessage');
  const towerName = (I18N[state.lang].atcTowerNames && I18N[state.lang].atcTowerNames[state.map]) || '📻 ATC TOWER';
  if (bar && spk && txt) {
    spk.textContent = towerName;
    txt.textContent = `"${msg}"`;
    bar.classList.remove('hidden');
    clearTimeout(atcHideTimer);
    atcHideTimer = setTimeout(() => bar.classList.add('hidden'), 5200);
  }
  playRadioSquelch();
  if (!state.muted && 'speechSynthesis' in window) {
    try {
      const u = new SpeechSynthesisUtterance(msg);
      u.lang = state.lang === 'tr' ? 'tr-TR' : 'en-US';
      u.rate = 1.08; u.pitch = 0.92; u.volume = 0.78;
      u.onend = () => playRadioSquelch();
      window.speechSynthesis.speak(u);
    } catch (e) {}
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
// 12. SCORECARD MODAL, PNG EXPORT & FIREBASE GLOBAL LEADERBOARD
// ============================================================================
function showScorecardModal(reason) {
  silenceEngineAudio();
  const fullDict = I18N[state.lang];
  const dict = fullDict.ranks[state.touchdownRankKey];
  const emojis = { butter: '🧈', smooth: '✨', firm: '👍', hard: '😬', ryanair: '💀', crash: '💥' };
  document.getElementById('resEmoji').textContent = emojis[state.touchdownRankKey] || '✈️';
  document.getElementById('resRankTag').textContent = dict.tag;
  document.getElementById('resHeadline').textContent = dict.title;
  document.getElementById('resSubline').textContent = reason ? `${dict.sub} (${reason})` : dict.sub;
  document.getElementById('resFpm').textContent = `-${state.touchdownFpm} fpm`;
  document.getElementById('resGForce').textContent = `${state.touchdownG} G`;
  document.getElementById('resTotalScore').textContent = `${state.touchdownScore} / 100`;

  const ap = AIRPORTS[state.map];
  const fl = FLEET[state.aircraft];
  document.getElementById('resMetaMap').textContent = `${ap.emoji} ${ap.code} ${ap.rwyName} • ${fl.shortName}`;
  document.getElementById('resMetaCenter').textContent = `${fullDict.centerline}: ${state.touchdownCenterErr}m`;
  document.getElementById('resLeaderboardStatus').classList.toggle('hidden', state.touchdownScore < 50);

  document.getElementById('flightHud').classList.add('hidden');
  document.getElementById('scoreModal').classList.remove('hidden');
}

function downloadScorecardPNG() {
  const canvas = document.getElementById('scorecardCanvas');
  const ctx = canvas.getContext('2d');
  const W = 1080, H = 1350;
  canvas.width = W; canvas.height = H;

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#060913'); grad.addColorStop(0.55, '#0f172a'); grad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 10; ctx.strokeRect(42, 42, W - 84, H - 84);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fb923c'; ctx.font = '900 44px Inter, sans-serif';
  ctx.fillText('🧈 BUTTER LANDING 3D', W / 2, 145);
  ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillText('PHOTOREALISTIC FLIGHT TELEMETRY SCORECARD', W / 2, 195);
  ctx.fillStyle = '#38bdf8'; ctx.font = '800 32px "JetBrains Mono", monospace';
  ctx.fillText(`PILOT: ${getCallsign()}`, W / 2, 275);

  const dict = I18N[state.lang].ranks[state.touchdownRankKey];
  ctx.fillStyle = '#ffffff'; ctx.font = '900 70px Inter, sans-serif';
  ctx.fillText(dict.title, W / 2, 420);
  ctx.fillStyle = '#fb923c'; ctx.font = 'bold 30px "JetBrains Mono", monospace';
  ctx.fillText(dict.tag, W / 2, 480);

  [
    { label: 'TOUCHDOWN RATE', val: `-${state.touchdownFpm} FPM`, color: '#fbbf24' },
    { label: 'IMPACT G-FORCE', val: `${state.touchdownG} G`, color: '#38bdf8' },
    { label: 'FINAL SCORE', val: `${state.touchdownScore} / 100`, color: '#34d399' }
  ].forEach((b, idx) => {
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
  ctx.fillText('Can you beat my FPM? Play free in browser:', W / 2, 1210);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 34px "JetBrains Mono", monospace';
  ctx.fillText('pratikbase.com/butter-landing', W / 2, 1265);

  const link = document.createElement('a');
  link.download = `Butter-Landing-${state.touchdownFpm}fpm.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('Scorecard PNG downloaded!');
}

function shareScoreText() {
  const ap = AIRPORTS[state.map], fl = FLEET[state.aircraft];
  const dict = I18N[state.lang].ranks[state.touchdownRankKey];
  const text = `🧈 Butter Landing 3D: ${state.touchdownScore}/100 (-${state.touchdownFpm} fpm • ${dict.title}) landing ${fl.shortName} at ${ap.code} ${ap.rwyName}! Play free: https://pratikbase.com/butter-landing/`;
  if (navigator.share) navigator.share({ title: 'Butter Landing 3D', text, url: 'https://pratikbase.com/butter-landing/' }).catch(() => {});
  else if (navigator.clipboard) { navigator.clipboard.writeText(text); showToast('Score copied to clipboard!'); }
}

async function submitScoreToFirebase(entry) {
  try { await fetch(FIREBASE_LB_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entry) }); } catch (e) {}
}

async function openLeaderboardModal() {
  const modal = document.getElementById('leaderboardModal');
  const list = document.getElementById('leaderboardList');
  modal.classList.remove('hidden');
  list.innerHTML = '<div class="text-center py-8 text-xs text-slate-400">Loading global pilots...</div>';
  try {
    const res = await fetch(FIREBASE_LB_URL);
    const data = await res.json();
    if (!data) { list.innerHTML = '<div class="text-center py-8 text-xs text-slate-400">No landings yet. Claim #1!</div>'; return; }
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
  } catch (e) { list.innerHTML = '<div class="text-center py-8 text-xs text-red-400">Could not load leaderboard.</div>'; }
}

function closeLeaderboardModal() { document.getElementById('leaderboardModal').classList.add('hidden'); }

// ============================================================================
// 13. INPUTS, LOBBY ACTIONS & HELPERS
// ============================================================================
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
      // Single-tap X boosts throttle immediately (and holding ramps smoothly); Z reduces!
      if ((e.code === 'KeyX' || lowKey === 'x') && !e.repeat) {
        state.throttle = state.onGround && state.throttle < 0.85 ? 0.95 : Math.min(1, state.throttle + 0.12);
      }
      if ((e.code === 'KeyZ' || lowKey === 'z') && !e.repeat) {
        state.throttle = Math.max(0, state.throttle - 0.12);
      }
      // Alt+1..7 instant camera presets
      if (e.altKey && e.code.startsWith('Digit')) {
        const idx = parseInt(e.code.replace('Digit', ''), 10);
        const camMap = { 1: 1, 2: 0, 3: 2, 4: 4, 5: 5, 6: 3, 7: 6 };
        if (camMap[idx] !== undefined) { e.preventDefault(); setCameraMode(camMap[idx]); return; }
      }
      // Instant 0-9 throttle presets (No Shift spamming -> No Windows Sticky Keys!)
      if (!e.altKey && e.code.startsWith('Digit') && document.activeElement?.tagName !== 'INPUT') {
        const d = parseInt(e.code.replace('Digit', ''), 10);
        if (!isNaN(d)) {
          state.throttle = d === 0 ? 0 : (d === 9 ? 1.0 : d / 9);
          const sl = document.getElementById('mobThrottleSlider');
          if (sl) sl.value = Math.round(state.throttle * 100);
        }
      }
    } else if (state.phase === 'ended' && e.code === 'Space') {
      e.preventDefault(); retryApproach();
    }
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    const lowKey = (e.key || '').toLowerCase();
    if (lowKey) keys[lowKey] = false;
  });

  // Silent Auto-Pause & Seamless Auto-Resume (NO popup modal when switching tabs/windows!)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.phase === 'flying') pauseFlight();
    else if (!document.hidden && state.phase === 'flying' && state.paused) resumeFlight();
  });
  window.addEventListener('blur', () => {
    if (state.phase === 'flying') pauseFlight();
  });
  window.addEventListener('focus', () => {
    if (state.phase === 'flying' && state.paused) resumeFlight();
  });

  // Left-Click Mouse Drag 360° Free Orbit Camera + Wheel Zoom + Double-Click Snap Back
  const canvasWrap = document.getElementById('gameCanvasWrap');
  if (canvasWrap) {
    canvasWrap.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || state.phase === 'lobby') return;
      mouseOrbit.dragging = true;
      mouseOrbit.lastX = e.clientX;
      mouseOrbit.lastY = e.clientY;
    });
    window.addEventListener('mousemove', (e) => {
      if (!mouseOrbit.dragging) return;
      const dx = e.clientX - mouseOrbit.lastX;
      const dy = e.clientY - mouseOrbit.lastY;
      mouseOrbit.lastX = e.clientX;
      mouseOrbit.lastY = e.clientY;
      state.camOrbitYaw -= dx * 0.0065;
      state.camOrbitPitch = Math.max(-0.25, Math.min(1.15, state.camOrbitPitch + dy * 0.005));
    });
    window.addEventListener('mouseup', () => { mouseOrbit.dragging = false; });
    canvasWrap.addEventListener('dblclick', () => {
      state.camOrbitYaw = 0;
      state.camOrbitPitch = 0.14;
      state.camZoom = 42;
    });
    canvasWrap.addEventListener('wheel', (e) => {
      if (state.phase === 'lobby') return;
      state.camZoom = Math.max(22, Math.min(95, state.camZoom + e.deltaY * 0.04));
    }, { passive: true });
  }

  const zone = document.getElementById('joystickZone');
  const knob = document.getElementById('joystickKnob');
  if (zone && knob) {
    const maxR = 42;
    const move = (cx, cy) => {
      const r = zone.getBoundingClientRect();
      let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
      joy.x = dx / maxR; joy.y = dy / maxR;
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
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
  let seed = 0;
  for (let i = 0; i < dateStr.length; i++) seed += dateStr.charCodeAt(i) * (i + 11);
  const maps = ['sf', 'istanbul'], planes = ['b737', 'a320', 'b787'], weathers = ['sunset', 'storm', 'night', 'day'];
  const dm = maps[seed % maps.length], dp = planes[(seed >> 1) % planes.length], dw = weathers[(seed >> 2) % weathers.length];
  const wind = 14 + (seed % 12);
  state.dailyConfig = { map: dm, aircraft: dp, weather: dw, wind: wind * (seed % 2 === 0 ? 1 : -1) };
  const el = document.getElementById('txtDailyDesc');
  if (el) el.textContent = `${AIRPORTS[dm].code} ${AIRPORTS[dm].rwyName} • ${FLEET[dp].shortName} • ${wind}kt Wind`;
}

async function startDailyChallenge() {
  if (!state.dailyConfig) return;
  state.isDaily = true;
  state.map = state.dailyConfig.map;
  state.aircraft = state.dailyConfig.aircraft;
  state.weather = state.dailyConfig.weather;
  state.startMode = 'approach';
  state.crosswind = state.dailyConfig.wind;
  syncLobbyUI();
  applyAtmosphere();
  await Promise.all([loadAircraftGLB(state.aircraft), buildAirportWorld(state.map)]);
  launchFlight();
}

async function selectMap(m) {
  state.map = m; state.isDaily = false;
  syncLobbyUI();
  await buildAirportWorld(m);
}

async function selectAircraft(a) {
  state.aircraft = a; state.isDaily = false;
  syncLobbyUI();
  await loadAircraftGLB(a);
}

function selectWeather(w) {
  state.weather = w; state.isDaily = false;
  syncLobbyUI();
  applyAtmosphere();
}

function selectStartMode(md) {
  state.startMode = md;
  syncLobbyUI();
  resetAircraftTransform();
}

function syncLobbyUI() {
  const ap = AIRPORTS[state.map], fl = FLEET[state.aircraft];
  ['sf', 'istanbul'].forEach(m => {
    const el = document.getElementById('tabMap_' + m);
    if (el) el.className = state.map === m
      ? 'py-1.5 px-2 rounded-lg text-xs font-bold transition bg-orange-500/20 text-orange-300 border border-orange-400/40'
      : 'py-1.5 px-2 rounded-lg text-xs font-bold transition text-slate-400 hover:text-white border border-transparent';
  });
  ['b737', 'a320', 'b787'].forEach(a => document.getElementById('fleet_' + a)?.classList.toggle('active', state.aircraft === a));
  ['sunset', 'day', 'night', 'storm'].forEach(w => document.getElementById('btnW_' + w)?.classList.toggle('active', state.weather === w));
  ['approach', 'runway', 'free'].forEach(md => document.getElementById('btnStart_' + md)?.classList.toggle('active', state.startMode === md));

  const dict = I18N[state.lang];
  document.getElementById('lobbyRegionSubtitle').textContent = (dict.regionSubs && dict.regionSubs[state.map]) || ap.subtitle;
  document.getElementById('txtFinalSub').textContent = ap.finalSub;
  const rwySubEl = document.getElementById('txtRunwaySub');
  if (rwySubEl && dict.runwaySub) rwySubEl.textContent = dict.runwaySub;
  document.getElementById('specBadge').textContent = (dict.fleetBadges && dict.fleetBadges[state.aircraft]) || fl.badge;
  document.getElementById('specTitle').textContent = fl.name;
  document.getElementById('specDesc').textContent = (dict.fleetDescs && dict.fleetDescs[state.aircraft]) || fl.desc;
  document.getElementById('specCruiseVal').textContent = fl.cruise;
  document.getElementById('specMachVal').textContent = fl.mach;
  document.getElementById('specAppVal').textContent = fl.vref;
  document.getElementById('specEngVal').textContent = fl.engines;
  document.getElementById('specThrustVal').textContent = fl.thrust;
  document.getElementById('txtFlyBtnSub').textContent = `${fl.shortName} • ${ap.code} ${ap.rwyName}`;

  // Switch cinematic lobby twilight backdrop dynamically per region (Istanbul Bosphorus vs San Francisco Golden Gate!)
  const bgEl = document.getElementById('lobbyBackdropImg');
  if (bgEl) {
    bgEl.style.backgroundImage = state.map === 'istanbul'
      ? "url('https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1920&q=85')"
      : "url('https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1920&q=85')";
  }
}

function toggleGear() { state.gearDown = !state.gearDown; playHydraulicServo(); updateSystemsUI(); }
function toggleFlaps() { state.flapsFull = !state.flapsFull; playHydraulicServo(); updateSystemsUI(); }
function toggleInvertPitch() {
  state.invertPitch = !state.invertPitch;
  updateSystemsUI();
}
function updateSystemsUI() {
  const d = I18N[state.lang];
  const g = document.getElementById('pillGear');
  if (g) {
    g.textContent = state.gearDown ? d.gearDown : d.gearUp;
    g.className = state.gearDown ? 'px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold' : 'px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold';
  }
  const f = document.getElementById('pillFlaps');
  if (f) f.textContent = state.flapsFull ? d.flapFull : d.flapUp;
  const inv = document.getElementById('pillInvert');
  if (inv) inv.textContent = state.invertPitch ? d.pitchArcade : d.pitchSim;
  const camEl = document.getElementById('txtCamName');
  if (camEl) camEl.textContent = d.cams[state.camMode] || 'FOLLOW';
  // Sync 7-icon desktop camera bar (expand active pill with localized name!)
  document.querySelectorAll('#camBar .cam-btn').forEach(btn => {
    const cm = Number(btn.getAttribute('data-cam'));
    const isAct = cm === state.camMode;
    const lbl = btn.querySelector('.cam-lbl');
    btn.className = isAct
      ? 'cam-btn active px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 transition flex items-center gap-1.5'
      : 'cam-btn px-2 py-1.5 rounded-xl text-slate-300 hover:text-white transition flex items-center gap-1.5';
    if (lbl) {
      lbl.textContent = d.cams[cm] || '';
      lbl.classList.toggle('hidden', !isAct);
    }
  });
  const b = document.getElementById('btnAssistToggle');
  if (b) b.textContent = state.assist ? d.assistBtnOn : d.assistBtnOff;
  const h = document.getElementById('hudAssistLabel');
  if (h) h.textContent = state.assist ? d.assisted : d.manual;
}
function setCameraMode(m) {
  state.camMode = m;
  updateSystemsUI();
}
function cycleCamera() {
  state.camMode = (state.camMode + 1) % 7;
  updateSystemsUI();
}
function toggleAutoApproach() {
  state.autoApproach = !state.autoApproach;
  if (state.autoApproach) {
    playHydraulicServo();
    const ap = AIRPORTS[state.map];
    transmitAtc(I18N[state.lang].atcMsgs.approach(ap.rwyName, Math.abs(state.crosswind)));
  }
}
function pauseFlight() {
  state.paused = true;
  Object.keys(keys).forEach(k => { keys[k] = false; });
  silenceEngineAudio();
}
function resumeFlight() {
  state.paused = false;
  clock.getDelta(); // Flush elapsed time so dt never jumps
  updateAudioEngine();
}
function toggleAssist() {
  state.assist = !state.assist;
  updateSystemsUI();
}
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
  const cIn = document.getElementById('inputCallsign');
  if (cIn) cIn.placeholder = dict.callsignPlaceholder;
  syncLobbyUI();
  updateSystemsUI();
  updateInteractiveTutorial();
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
// 14. MAIN RENDER LOOP
// ============================================================================
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (state.paused) return;
  const t = clock.elapsedTime;

  if (cloudDome) cloudDome.material.uniforms.uTime.value = t;
  if (waterMesh) waterMesh.material.uniforms.uTime.value = t;

  if (state.phase === 'flying' || state.phase === 'rollout') {
    updateFlightPhysics(dt);
    updateHud();
  }
  updateCamera(dt);
  composer.render();
}

window.addEventListener('DOMContentLoaded', init);
