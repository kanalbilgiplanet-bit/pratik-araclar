/* ============================================================================
 * BUTTER LANDING 3D — Global Browser Flight & Crosswind Landing Simulator
 * Engine: Three.js WebGL + Procedural Audio + GPWS + Firebase Global Leaderboard
 * ============================================================================ */

const FIREBASE_LB_URL = 'https://pratikbase-default-rtdb.firebaseio.com/butter_landing_scores.json';

// ============================================================================
// 1. I18N DICTIONARY (EN Default for Global SEO + TR Switcher)
// ============================================================================
const I18N = {
  en: {
    subtitle: 'Browser Flight & Crosswind Landing Simulator',
    leaderboard: 'Leaderboard',
    dailyBadge: 'DAILY GLOBAL CHALLENGE',
    playDaily: 'Play Daily Challenge',
    selectMap: 'SELECT MAP / RUNWAY',
    mapCarrier: 'Aircraft Carrier',
    mapCarrierSub: 'Short deck • Pacific',
    mapSF: 'San Francisco',
    mapSFSub: 'Golden Gate • SFO 28R',
    mapIstanbul: 'Istanbul',
    mapIstanbulSub: 'Bosphorus • Bridge',
    selectAircraft: 'SELECT AIRCRAFT',
    planeA320Sub: 'Airliner • Smooth',
    planeF16Sub: 'Fighter • Agile',
    planeKaanSub: '5th Gen • Twin AB',
    selectWeather: 'WEATHER & TIME',
    wSunset: 'Sunset',
    wDay: 'Clear',
    wNight: 'Night',
    wStorm: 'Storm',
    selectMode: 'FLIGHT MODE',
    modeLanding: 'Butter Landing',
    modeLandingSub: 'Final approach score',
    modeFree: 'Free Flight',
    modeFreeSub: 'Fly under bridges!',
    launchBtn: 'FLY NOW',
    hintPitch: 'Pitch',
    hintRoll: 'Roll',
    hintYaw: 'Yaw',
    hintThrottle: 'Throttle',
    hintGear: 'Gear',
    hintCam: 'Cam',
    hudDist: 'RWY DIST',
    btnSaveCard: 'Save Card (PNG)',
    btnShare: 'Share Score',
    btnRetry: 'Fly Again',
    btnMenu: 'Main Menu',
    lbTitle: 'Global Butter Leaderboard',
    lbSub: 'Softest touchdowns worldwide (live)',
    ranks: {
      butter: { tag: 'S+ RANK • TOP 1%', title: 'PURE BUTTER! 🧈', sub: "Passengers didn't even feel the wheels touch down!" },
      smooth: { tag: 'A RANK • CAPTAIN', title: 'SMOOTH LANDING ✨', sub: 'Textbook flare and gentle touchdown. Well flown!' },
      firm: { tag: 'B RANK • COMMERCIAL', title: 'FIRM LANDING 👍', sub: 'Safe and on the numbers. Try flaring a bit earlier for Butter!' },
      hard: { tag: 'C RANK • WAKE UP', title: 'HARD LANDING 😬', sub: 'Overhead bins popped open and passengers woke up!' },
      ryanair: { tag: 'D RANK • MEME TIER', title: 'RYANAIR CERTIFIED 💀', sub: 'Landing gear needs an inspection. Spine check required!' },
      crash: { tag: 'CRASH • FAILED', title: 'TOUCHDOWN FAILED 💥', sub: 'Missed runway, gear up, or extreme impact. Pull up & flare!' }
    }
  },
  tr: {
    subtitle: 'Tarayıcıda 3D Uçuş & Yan Rüzgâr İniş Simülatörü',
    leaderboard: 'Skor Tablosu',
    dailyBadge: 'GÜNÜN KÜRESEL MEYDAN OKUMASI',
    playDaily: 'Günün Görevini Oyna',
    selectMap: 'HARİTA / PİST SEÇ',
    mapCarrier: 'Uçak Gemisi',
    mapCarrierSub: 'Kısa güverte • Pasifik',
    mapSF: 'San Francisco',
    mapSFSub: 'Golden Gate • SFO 28R',
    mapIstanbul: 'İstanbul Boğazı',
    mapIstanbulSub: '15 Temmuz Köprüsü',
    selectAircraft: 'UÇAK SEÇ',
    planeA320Sub: 'Yolcu Uçağı • Dengeli',
    planeF16Sub: 'Savaş Uçağı • Çevik',
    planeKaanSub: '5. Nesil • Çift Motor',
    selectWeather: 'HAVA DURUMU & SAAT',
    wSunset: 'Gün Batımı',
    wDay: 'Açık',
    wNight: 'Gece',
    wStorm: 'Fırtına',
    selectMode: 'UÇUŞ MODU',
    modeLanding: 'Butter İniş',
    modeLandingSub: 'Son yaklaşma puanı',
    modeFree: 'Serbest Uçuş',
    modeFreeSub: 'Köprü altından geç!',
    launchBtn: 'UÇUŞU BAŞLAT',
    hintPitch: 'Yunuslama',
    hintRoll: 'Yatış',
    hintYaw: 'Dümen',
    hintThrottle: 'Gaz',
    hintGear: 'İniş Takımı',
    hintCam: 'Kamera',
    hudDist: 'PİST MESAFE',
    btnSaveCard: 'Kartı İndir (PNG)',
    btnShare: 'Skoru Paylaş',
    btnRetry: 'Tekrar Uç',
    btnMenu: 'Ana Menü',
    lbTitle: 'Global Butter Skor Tablosu',
    lbSub: 'Dünyanın en yumuşak inişleri (canlı)',
    ranks: {
      butter: { tag: 'S+ RÜTBE • İLK %1', title: 'TEREYAĞI GİBİ! 🧈', sub: 'Yolcular tekerlerin piste değdiğini bile hissetmedi!' },
      smooth: { tag: 'A RÜTBE • KAPTAN', title: 'YUMUŞAK İNİŞ ✨', sub: 'Kitap gibi palye ve kusursuz temas. Tebrikler!' },
      firm: { tag: 'B RÜTBE • TİCARİ', title: 'SAĞLAM İNİŞ 👍', sub: 'Güvenli iniş. Butter için teker koymadan az önce burnu kaldır!' },
      hard: { tag: 'C RÜTBE • SERT', title: 'SERT İNİŞ 😬', sub: 'Baş üstü dolapları açıldı, uyuyan yolcular uyandı!' },
      ryanair: { tag: 'D RÜTBE • EFSANE', title: 'RYANAIR ONAYLI 💀', sub: 'İniş takımları servise gidiyor, yolculara bel kontrolü!' },
      crash: { tag: 'KAZA • BAŞARISIZ', title: 'İNİŞ BAŞARISIZ 💥', sub: 'Pist dışı, kapalı teker veya çok sert çarpma. Tekrar dene!' }
    }
  }
};

// ============================================================================
// 2. CONFIGURATION & STATE
// ============================================================================
const AIRCRAFT_SPECS = {
  a320: {
    name: 'A320neo',
    specLabel: 'AIRLINER • 140 KT APPROACH • SMOOTH FLARE',
    minSpeed: 54,
    approachSpeed: 74,
    maxSpeed: 135,
    accel: 24,
    pitchRate: 1.05,
    rollRate: 1.45,
    yawRate: 0.65,
    liftFactor: 0.0155,
    gearHeight: 2.3,
    hasAfterburner: false
  },
  f16: {
    name: 'F-16C Falcon',
    specLabel: 'FIGHTER • MACH 2.0 • AFTERBURNER',
    minSpeed: 62,
    approachSpeed: 84,
    maxSpeed: 210,
    accel: 48,
    pitchRate: 1.65,
    rollRate: 2.45,
    yawRate: 0.9,
    liftFactor: 0.013,
    gearHeight: 1.9,
    hasAfterburner: true
  },
  kaan: {
    name: 'KAAN Stealth',
    specLabel: '5TH GEN STEALTH • TWIN AFTERBURNER',
    minSpeed: 60,
    approachSpeed: 82,
    maxSpeed: 225,
    accel: 54,
    pitchRate: 1.75,
    rollRate: 2.6,
    yawRate: 0.95,
    liftFactor: 0.0135,
    gearHeight: 2.0,
    hasAfterburner: true
  }
};

const MAP_SPECS = {
  carrier: {
    name: 'Pacific Carrier',
    emoji: '🚢',
    difficulty: 'EXTREME • 260m DECK',
    runwayLength: 260,
    runwayWidth: 38,
    deckHeight: 14,
    spawnZ: 1250,
    spawnY: 112,
    baseWind: 14
  },
  sf: {
    name: 'San Francisco Bay',
    emoji: '🌉',
    difficulty: 'CLASSIC • 1100m RWY 28R',
    runwayLength: 1100,
    runwayWidth: 48,
    deckHeight: 2,
    spawnZ: 1450,
    spawnY: 118,
    baseWind: 10
  },
  istanbul: {
    name: 'Istanbul Bosphorus',
    emoji: '🕌',
    difficulty: 'SCENIC • 1050m RWY 35L',
    runwayLength: 1050,
    runwayWidth: 48,
    deckHeight: 2,
    spawnZ: 1450,
    spawnY: 118,
    baseWind: 8
  }
};

const state = {
  lang: 'en',
  map: 'carrier',
  aircraft: 'a320',
  weather: 'sunset',
  mode: 'landing', // 'landing' | 'free'
  assist: true,
  invertPitch: false, // false = Sim (S/Down pulls nose up), true = Arcade (W/Up pulls nose up)
  muted: false,
  isDaily: false,

  phase: 'lobby', // 'lobby' | 'flying' | 'rollout' | 'ended'
  camMode: 0, // 0: Chase, 1: Cockpit HUD, 2: Wing, 3: Tower
  camNames: ['CHASE', 'COCKPIT', 'WING', 'TOWER'],

  // Flight physics state
  pos: new THREE.Vector3(0, 120, 1250),
  vel: new THREE.Vector3(0, 0, -75),
  pitch: -0.04,
  roll: 0,
  yaw: 0,
  speed: 74, // m/s
  throttle: 0.62,
  gearDown: true,
  flapsFull: true,
  crosswind: 10, // knots (+ pushes right, - pushes left)
  windGust: 0,

  // Scoring & Telemetry
  touchdownRecorded: false,
  touchdownFpm: 0,
  touchdownG: 1.0,
  touchdownCenterErr: 0,
  touchdownScore: 0,
  touchdownRankKey: 'butter',
  rolloutTimer: 0,
  bridgeBonusAwarded: false,
  lastCalloutAlt: 999,
  lastResultData: null
};

// Input tracking
const keys = {};
const joy = { active: false, x: 0, y: 0 };

// Three.js Globals
let scene, camera, renderer, clock;
let worldGroup, aircraftGroup, oceanMesh, rainSystem, afterburnerMeshes = [], gearGroup;
let papiLights3D = [];
let particles = [];
let lobbyOrbitAngle = 0;

// Web Audio Globals
let audioCtx = null;
let engineOsc = null, engineGain = null, windNoise = null, windGain = null;

// ============================================================================
// 3. INITIALIZATION & THREE.JS SCENE SETUP
// ============================================================================
function init() {
  // Load saved pilot callsign
  const savedCallsign = localStorage.getItem('butter_callsign') || '';
  const callsignEl = document.getElementById('inputCallsign');
  if (callsignEl && savedCallsign) callsignEl.value = savedCallsign;

  // Detect browser language (default EN for global reach, auto TR only if user toggles)
  setupDailyChallengeBanner();

  // Setup Three.js
  const container = document.getElementById('gameCanvasWrap');
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.5, 9000);
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  clock = new THREE.Clock();

  worldGroup = new THREE.Group();
  scene.add(worldGroup);

  aircraftGroup = new THREE.Group();
  scene.add(aircraftGroup);

  // Build initial world & aircraft for live lobby preview
  rebuildScene();
  setupInputs();
  applyLanguage();

  window.addEventListener('resize', onWindowResize);
  animate();
}

function onWindowResize() {
  if (!camera || !renderer) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// ============================================================================
// 4. PROCEDURAL 3D WORLDS (CARRIER, SAN FRANCISCO, ISTANBUL) & ATMOSPHERE
// ============================================================================
function rebuildScene() {
  // Clear old world & aircraft
  while (worldGroup.children.length > 0) worldGroup.remove(worldGroup.children[0]);
  while (aircraftGroup.children.length > 0) aircraftGroup.remove(aircraftGroup.children[0]);
  papiLights3D = [];
  afterburnerMeshes = [];
  rainSystem = null;

  setupAtmosphere();
  buildOcean();

  if (state.map === 'carrier') buildCarrierWorld();
  else if (state.map === 'sf') buildSanFranciscoWorld();
  else buildIstanbulWorld();

  buildAircraftModel(state.aircraft);
  resetAircraftTransform();
}

function setupAtmosphere() {
  let skyColor, fogColor, fogDensity, sunColor, sunIntensity, ambIntensity, sunPos;

  if (state.weather === 'sunset') {
    skyColor = 0x1e1b38;
    fogColor = 0xd97742;
    fogDensity = 0.00028;
    sunColor = 0xff9e44;
    sunIntensity = 2.2;
    ambIntensity = 0.9;
    sunPos = new THREE.Vector3(-400, 140, -1800);
  } else if (state.weather === 'day') {
    skyColor = 0x38bdf8;
    fogColor = 0xbae6fd;
    fogDensity = 0.00022;
    sunColor = 0xfffbeb;
    sunIntensity = 2.4;
    ambIntensity = 1.1;
    sunPos = new THREE.Vector3(600, 900, -1000);
  } else if (state.weather === 'night') {
    skyColor = 0x040712;
    fogColor = 0x070d20;
    fogDensity = 0.00038;
    sunColor = 0x60a5fa;
    sunIntensity = 0.55;
    ambIntensity = 0.35;
    sunPos = new THREE.Vector3(-300, 500, -1200);
  } else {
    // Storm
    skyColor = 0x1e293b;
    fogColor = 0x334155;
    fogDensity = 0.00055;
    sunColor = 0x94a3b8;
    sunIntensity = 1.1;
    ambIntensity = 0.65;
    sunPos = new THREE.Vector3(200, 400, -1200);
  }

  scene.background = new THREE.Color(skyColor);
  scene.fog = new THREE.FogExp2(fogColor, fogDensity);

  const hemi = new THREE.HemisphereLight(skyColor, 0x0f172a, ambIntensity);
  worldGroup.add(hemi);

  const dirLight = new THREE.DirectionalLight(sunColor, sunIntensity);
  dirLight.position.copy(sunPos);
  worldGroup.add(dirLight);

  // Sun / Moon Disc
  if (state.weather !== 'storm') {
    const discGeo = new THREE.SphereGeometry(state.weather === 'night' ? 45 : 90, 24, 24);
    const discMat = new THREE.MeshBasicMaterial({
      color: state.weather === 'night' ? 0xe2e8f0 : (state.weather === 'sunset' ? 0xfbbf24 : 0xffffff),
      fog: false
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.copy(sunPos).multiplyScalar(2.4);
    worldGroup.add(disc);
  }

  // Stars at Night
  if (state.weather === 'night') {
    const starGeo = new THREE.BufferGeometry();
    const starVerts = [];
    for (let i = 0; i < 650; i++) {
      const r = 3800;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45;
      starVerts.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) + 120, r * Math.sin(phi) * Math.sin(theta));
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 6, fog: false }));
    worldGroup.add(stars);
  }

  // Procedural Clouds
  const cloudCount = state.weather === 'storm' ? 45 : 28;
  const cloudMat = new THREE.MeshLambertMaterial({
    color: state.weather === 'night' ? 0x1e293b : (state.weather === 'storm' ? 0x475569 : (state.weather === 'sunset' ? 0xfdba74 : 0xffffff)),
    transparent: true,
    opacity: state.weather === 'storm' ? 0.72 : 0.55
  });
  for (let i = 0; i < cloudCount; i++) {
    const cg = new THREE.Group();
    const puffs = 3 + Math.floor(Math.random() * 3);
    for (let p = 0; p < puffs; p++) {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(28 + Math.random() * 26, 8, 8), cloudMat);
      mesh.position.set((p - 1) * 30, Math.random() * 12, Math.random() * 20);
      mesh.scale.set(1.4, 0.55, 1.0);
      cg.add(mesh);
    }
    cg.position.set((Math.random() - 0.5) * 4200, 260 + Math.random() * 260, (Math.random() - 0.5) * 4500 - 400);
    worldGroup.add(cg);
  }

  // Rain streaks in Storm
  if (state.weather === 'storm') {
    const rainGeo = new THREE.BufferGeometry();
    const rainPos = [];
    for (let i = 0; i < 1200; i++) {
      rainPos.push((Math.random() - 0.5) * 260, (Math.random() - 0.5) * 160, (Math.random() - 0.5) * 260);
    }
    rainGeo.setAttribute('position', new THREE.Float32BufferAttribute(rainPos, 3));
    const rainMat = new THREE.PointsMaterial({ color: 0xcbd5e1, size: 1.4, transparent: true, opacity: 0.65 });
    rainSystem = new THREE.Points(rainGeo, rainMat);
    worldGroup.add(rainSystem);
  }
}

function buildOcean() {
  const oceanGeo = new THREE.PlaneGeometry(16000, 16000, 40, 40);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanColor = state.weather === 'night' ? 0x051024 : (state.weather === 'storm' ? 0x0f1f2e : (state.weather === 'sunset' ? 0x1e3a5f : 0x0369a1));
  const oceanMat = new THREE.MeshStandardMaterial({
    color: oceanColor,
    roughness: 0.28,
    metalness: 0.45
  });
  oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.y = 0;
  worldGroup.add(oceanMesh);
}

// Helper: Runway markings + Approach Lights + Dynamic 3D PAPI Lights
function buildRunwayVisuals(width, length, yLevel, isCarrier) {
  const rwyGroup = new THREE.Group();

  // Main Asphalt Deck
  const deckGeo = new THREE.BoxGeometry(width, 1.2, length);
  const deckMat = new THREE.MeshStandardMaterial({ color: isCarrier ? 0x262b33 : 0x1f242c, roughness: 0.85 });
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.set(0, yLevel - 0.6, -length / 2);
  rwyGroup.add(deck);

  // Centerline Dashes
  const dashMat = new THREE.MeshBasicMaterial({ color: isCarrier ? 0xfbbf24 : 0xf8fafc });
  const dashCount = Math.floor(length / 28);
  for (let i = 0; i < dashCount; i++) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 14), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, yLevel + 0.05, -18 - i * 28);
    rwyGroup.add(dash);
  }

  // Threshold Piano Keys (Touchdown Start)
  const keyMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (let k = -3; k <= 3; k++) {
    if (k === 0) continue;
    const key = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 12), keyMat);
    key.rotation.x = -Math.PI / 2;
    key.position.set(k * (width * 0.11), yLevel + 0.06, -9);
    rwyGroup.add(key);
  }

  // Touchdown Zone Target Markers (Aiming Point)
  const aimZ = isCarrier ? -48 : -110;
  [-1, 1].forEach(side => {
    const aim = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 22), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    aim.rotation.x = -Math.PI / 2;
    aim.position.set(side * (width * 0.25), yLevel + 0.06, aimZ);
    rwyGroup.add(aim);
  });

  // Runway Edge Lights (Glowing spheres - especially awesome at Sunset/Night/Storm)
  const edgeStep = isCarrier ? 24 : 55;
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const threshMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const endMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  for (let z = 0; z >= -length; z -= edgeStep) {
    [-1, 1].forEach(side => {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.9, 6, 6), z === 0 ? threshMat : (z <= -length + edgeStep ? endMat : edgeMat));
      bulb.position.set(side * (width / 2 - 0.8), yLevel + 0.6, z);
      rwyGroup.add(bulb);
    });
  }

  // Approach Lead-in Rabbit Lights (before threshold Z > 0)
  if (!isCarrier) {
    for (let z = 35; z <= 350; z += 45) {
      const lead = new THREE.Mesh(new THREE.SphereGeometry(1.4, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
      lead.position.set(0, yLevel + 1.2, z);
      rwyGroup.add(lead);
    }
  }

  // 4 Dynamic 3D PAPI Lights on left side of runway
  for (let i = 0; i < 4; i++) {
    const pMat = new THREE.MeshBasicMaterial({ color: i < 2 ? 0xffffff : 0xef4444 });
    const pLight = new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 8), pMat);
    pLight.position.set(-(width / 2) - 5 - i * 3.5, yLevel + 1.2, aimZ);
    rwyGroup.add(pLight);
    papiLights3D.push(pLight);
  }

  worldGroup.add(rwyGroup);
}

// MAP 1: PACIFIC AIRCRAFT CARRIER (USS BUTTER)
function buildCarrierWorld() {
  const spec = MAP_SPECS.carrier;
  buildRunwayVisuals(spec.runwayWidth, spec.runwayLength, spec.deckHeight, true);

  // Carrier Hull
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7, metalness: 0.3 });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(36, 14, 265), hullMat);
  hull.position.set(0, 6.5, -130);
  worldGroup.add(hull);

  // Carrier Island (Control Tower on starboard right side)
  const island = new THREE.Mesh(new THREE.BoxGeometry(10, 22, 42), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 }));
  island.position.set(22, 24, -140);
  worldGroup.add(island);

  // Bridge Windows (Glowing cyan/amber)
  const win = new THREE.Mesh(new THREE.BoxGeometry(10.4, 3.2, 16), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  win.position.set(22, 30, -132);
  worldGroup.add(win);

  // Radar Mast
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.2, 18, 8), new THREE.MeshStandardMaterial({ color: 0x64748b }));
  mast.position.set(22, 42, -142);
  worldGroup.add(mast);

  // 4 Arrestor Wires across the landing zone
  const wireMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
  for (let w = 0; w < 4; w++) {
    const wire = new THREE.Mesh(new THREE.BoxGeometry(34, 0.25, 0.5), wireMat);
    wire.position.set(0, spec.deckHeight + 0.12, -32 - w * 14);
    worldGroup.add(wire);
  }

  // Escort Destroyer Ship in distance
  const escGroup = new THREE.Group();
  const escHull = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 110), hullMat);
  escHull.position.y = 4;
  escGroup.add(escHull);
  const escTower = new THREE.Mesh(new THREE.BoxGeometry(10, 14, 22), new THREE.MeshStandardMaterial({ color: 0x64748b }));
  escTower.position.set(0, 14, -5);
  escGroup.add(escTower);
  escGroup.position.set(-280, 0, -240);
  worldGroup.add(escGroup);

  // White Sea Wake behind Carrier
  const wake = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 420),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.22 })
  );
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(0, 0.25, 210);
  worldGroup.add(wake);
}

// MAP 2: SAN FRANCISCO BAY (GOLDEN GATE & SFO 28R)
function buildSanFranciscoWorld() {
  const spec = MAP_SPECS.sf;
  buildRunwayVisuals(spec.runwayWidth, spec.runwayLength, spec.deckHeight, false);

  // Airport Peninsula Landmass
  const landMat = new THREE.MeshStandardMaterial({ color: 0x2d4a3e, roughness: 0.92 });
  const airportLand = new THREE.Mesh(new THREE.BoxGeometry(420, 4, 1300), landMat);
  airportLand.position.set(0, -0.5, -580);
  worldGroup.add(airportLand);

  // ICONIC GOLDEN GATE BRIDGE (Positioned right ahead & slightly left so you can see it on approach or fly under in Free Flight!)
  const bridgeGroup = new THREE.Group();
  const ggRed = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.55 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x334155 });

  // Road deck (high enough to fly under: Y = 68!)
  const road = new THREE.Mesh(new THREE.BoxGeometry(920, 4, 24), deckMat);
  road.position.y = 68;
  bridgeGroup.add(road);

  // 2 Art-Deco Towers
  [-210, 210].forEach(tx => {
    [-10, 10].forEach(tz => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(10, 185, 10), ggRed);
      leg.position.set(tx, 92, tz);
      bridgeGroup.add(leg);
    });
    // Cross braces
    [55, 115, 165].forEach(ty => {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 26), ggRed);
      brace.position.set(tx, ty, 0);
      bridgeGroup.add(brace);
    });
    // Beacon red light on top
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(3, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    beacon.position.set(tx, 188, 0);
    bridgeGroup.add(beacon);
  });

  bridgeGroup.position.set(-420, 0, -1650);
  bridgeGroup.rotation.y = 0.25;
  worldGroup.add(bridgeGroup);

  // Marin Headlands & Coastal Hills
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.95 });
  const hills = [
    [-900, 95, -1800, 420], [-1150, 130, -1400, 500], [720, 85, -1500, 380], [-750, 65, -600, 320]
  ];
  hills.forEach(([x, h, z, r]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h * 2, 7), hillMat);
    cone.position.set(x, h * 0.4, z);
    worldGroup.add(cone);
  });

  // Downtown SF Skyline (Right side of bay)
  buildCitySkyline(380, -1250, 34);
}

// MAP 3: ISTANBUL BOSPHORUS (15 TEMMUZ BRIDGE, MAIDEN'S TOWER, GALATA)
function buildIstanbulWorld() {
  const spec = MAP_SPECS.istanbul;
  buildRunwayVisuals(spec.runwayWidth, spec.runwayLength, spec.deckHeight, false);

  // European & Asian Coastal Landmasses
  const landMat = new THREE.MeshStandardMaterial({ color: 0x2f483b, roughness: 0.92 });
  const runwayLand = new THREE.Mesh(new THREE.BoxGeometry(360, 4, 1250), landMat);
  runwayLand.position.set(0, -0.5, -560);
  worldGroup.add(runwayLand);

  // Asian Side Landmass
  const asiaLand = new THREE.Mesh(new THREE.BoxGeometry(1100, 18, 2800), landMat);
  asiaLand.position.set(850, 6, -1200);
  worldGroup.add(asiaLand);

  // 15 TEMMUZ ŞEHİTLER KÖPRÜSÜ (Illuminated Bosphorus Suspension Bridge)
  const bridgeGroup = new THREE.Group();
  const towerMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
  const glowColor = state.weather === 'night' || state.weather === 'sunset' ? 0xef4444 : 0xcbd5e1;

  const road = new THREE.Mesh(new THREE.BoxGeometry(880, 4, 24), new THREE.MeshStandardMaterial({ color: 0x334155 }));
  road.position.y = 64;
  bridgeGroup.add(road);

  // Glowing bridge deck strip
  const strip = new THREE.Mesh(new THREE.BoxGeometry(880, 1.5, 25), new THREE.MeshBasicMaterial({ color: glowColor }));
  strip.position.y = 65;
  bridgeGroup.add(strip);

  [-220, 220].forEach(tx => {
    [-11, 11].forEach(tz => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(9, 170, 9), towerMat);
      leg.position.set(tx, 85, tz);
      bridgeGroup.add(leg);
    });
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(9, 8, 28), towerMat);
    topBar.position.set(tx, 162, 0);
    bridgeGroup.add(topBar);
  });

  bridgeGroup.position.set(280, 0, -1550);
  worldGroup.add(bridgeGroup);

  // MAIDEN'S TOWER (Kız Kulesi) on its own islet in the Bosphorus
  const kizGroup = new THREE.Group();
  const islet = new THREE.Mesh(new THREE.CylinderGeometry(28, 34, 4, 10), new THREE.MeshStandardMaterial({ color: 0x78716c }));
  islet.position.y = 1.5;
  kizGroup.add(islet);
  const kizBase = new THREE.Mesh(new THREE.BoxGeometry(16, 12, 16), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
  kizBase.position.y = 9;
  kizGroup.add(kizBase);
  const kizTower = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.5, 22, 8), new THREE.MeshStandardMaterial({ color: 0xfde68a }));
  kizTower.position.y = 22;
  kizGroup.add(kizTower);
  const kizRoof = new THREE.Mesh(new THREE.ConeGeometry(5.5, 10, 8), new THREE.MeshStandardMaterial({ color: 0x991b1b }));
  kizRoof.position.y = 37;
  kizGroup.add(kizRoof);
  kizGroup.position.set(260, 0, -520);
  worldGroup.add(kizGroup);

  // GALATA TOWER on European side
  const galata = new THREE.Group();
  const gBody = new THREE.Mesh(new THREE.CylinderGeometry(9, 10, 62, 12), new THREE.MeshStandardMaterial({ color: 0xd6d3d1 }));
  gBody.position.y = 31;
  galata.add(gBody);
  const gRoof = new THREE.Mesh(new THREE.ConeGeometry(10.5, 20, 12), new THREE.MeshStandardMaterial({ color: 0x334155 }));
  gRoof.position.y = 72;
  galata.add(gRoof);
  galata.position.set(-290, 0, -950);
  worldGroup.add(galata);

  // Istanbul Skylines
  buildCitySkyline(-420, -1100, 26);
  buildCitySkyline(520, -900, 22);
}

function buildCitySkyline(centerX, centerZ, count) {
  const bldgMat = new THREE.MeshStandardMaterial({
    color: state.weather === 'night' ? 0x1e293b : 0x475569,
    roughness: 0.65
  });
  const litMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });

  for (let i = 0; i < count; i++) {
    const w = 18 + Math.random() * 24;
    const h = 30 + Math.random() * 115;
    const d = 18 + Math.random() * 24;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bldgMat);
    const bx = centerX + (Math.random() - 0.5) * 420;
    const bz = centerZ + (Math.random() - 0.5) * 650;
    mesh.position.set(bx, h / 2, bz);
    worldGroup.add(mesh);

    if (state.weather === 'night' || state.weather === 'sunset') {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w * 0.85, 2, d * 0.85), litMat);
      cap.position.set(bx, h + 1, bz);
      worldGroup.add(cap);
    }
  }
}

// ============================================================================
// 5. PROCEDURAL 3D AIRCRAFT MODELS (A320neo, F-16C, KAAN Stealth)
// ============================================================================
function buildAircraftModel(type) {
  const g = new THREE.Group();
  afterburnerMeshes = [];

  if (type === 'a320') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.2 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });

    // Fuselage
    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.05, 15, 14), bodyMat);
    fuse.rotation.x = Math.PI / 2;
    g.add(fuse);

    // Nose cone
    const nose = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 14), bodyMat);
    nose.scale.set(1, 1, 1.9);
    nose.position.z = -7.4;
    g.add(nose);

    // Cockpit windshield
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 1.2), darkMat);
    glass.position.set(0, 0.55, -7.2);
    g.add(glass);

    // Main Swept Wings
    const wing = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.28, 2.8), bodyMat);
    wing.position.set(0, -0.25, -0.5);
    g.add(wing);

    // Winglets
    [-8.75, 8.75].forEach(wx => {
      const wl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.3, 1.4), accentMat);
      wl.position.set(wx, 0.35, -0.2);
      g.add(wl);
    });

    // Twin Underwing Turbofans
    [-3.4, 3.4].forEach(ex => {
      const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.58, 2.6, 12), accentMat);
      eng.rotation.x = Math.PI / 2;
      eng.position.set(ex, -0.95, -1.2);
      g.add(eng);
    });

    // Tail Stabilizers
    const hTail = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.2, 1.6), bodyMat);
    hTail.position.set(0, 0.3, 6.8);
    g.add(hTail);

    const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 2.5), accentMat);
    vTail.position.set(0, 2.1, 6.4);
    g.add(vTail);
  } else if (type === 'f16') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.45 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.15, metalness: 0.7 });
    const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8 });

    // Sleek Fighter Fuselage
    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 12.5, 12), bodyMat);
    fuse.rotation.x = Math.PI / 2;
    g.add(fuse);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.4, 12), bodyMat);
    nose.rotation.x = -Math.PI / 2;
    nose.position.z = -7.9;
    g.add(nose);

    // Bubble Canopy
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.58, 12, 12), canopyMat);
    canopy.scale.set(0.85, 0.75, 2.6);
    canopy.position.set(0, 0.58, -3.5);
    g.add(canopy);

    // Delta Wings
    const wing = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.18, 3.6), bodyMat);
    wing.position.set(0, 0, 0.4);
    g.add(wing);

    // Tail Fin
    const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.1, 2.4), bodyMat);
    vTail.position.set(0, 1.7, 4.8);
    g.add(vTail);

    // Rear Nozzle + Afterburner Flame
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.4, 12), nozzleMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.z = 6.6;
    g.add(nozzle);

    const abFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.52, 4.8, 10),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
    );
    abFlame.rotation.x = Math.PI / 2;
    abFlame.position.z = 9.4;
    g.add(abFlame);
    afterburnerMeshes.push(abFlame);
  } else {
    // KAAN 5th Gen Stealth Fighter (Twin Cant Tail + Twin Afterburner)
    const stealthMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.55 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.8 });

    const fuse = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 13.5), stealthMat);
    g.add(fuse);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.15, 4.2, 4), stealthMat);
    nose.rotation.x = -Math.PI / 2;
    nose.rotation.z = Math.PI / 4;
    nose.position.z = -8.8;
    g.add(nose);

    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 12), canopyMat);
    canopy.scale.set(1.0, 0.7, 2.8);
    canopy.position.set(0, 0.65, -3.4);
    g.add(canopy);

    // Stealth Trapezoid Wings
    const wing = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.2, 4.4), stealthMat);
    wing.position.set(0, 0, 0.6);
    g.add(wing);

    // Twin V-Tail Fins
    [-1.1, 1.1].forEach((tx, idx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.7, 2.4), stealthMat);
      fin.position.set(tx, 1.5, 5.2);
      fin.rotation.z = idx === 0 ? 0.35 : -0.35;
      g.add(fin);

      // Twin Afterburners
      const ab = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 4.4, 10),
        new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 })
      );
      ab.rotation.x = Math.PI / 2;
      ab.position.set(tx * 0.65, 0, 8.8);
      g.add(ab);
      afterburnerMeshes.push(ab);
    });
  }

  // Navigation Wingtip Lights (Red Left, Green Right)
  const span = type === 'a320' ? 8.8 : (type === 'kaan' ? 6.1 : 5.1);
  const redNav = new THREE.Mesh(new THREE.SphereGeometry(0.26, 6, 6), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  redNav.position.set(-span, 0, 0);
  g.add(redNav);

  const grnNav = new THREE.Mesh(new THREE.SphereGeometry(0.26, 6, 6), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  grnNav.position.set(span, 0, 0);
  g.add(grnNav);

  // Landing Gear Assembly (Toggleable with G)
  gearGroup = new THREE.Group();
  const strutMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
  const gH = AIRCRAFT_SPECS[type].gearHeight;

  [
    [0, -4.5], // Nose gear
    [-2.0, 1.0], // Left main
    [2.0, 1.0]   // Right main
  ].forEach(([gx, gz]) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, gH, 6), strutMat);
    strut.position.set(gx, -gH / 2, gz);
    gearGroup.add(strut);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.35, 10), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(gx, -gH, gz);
    gearGroup.add(wheel);
  });
  g.add(gearGroup);

  aircraftGroup.add(g);
}

// ============================================================================
// 6. FLIGHT LAUNCH, RESET & DAILY CHALLENGE
// ============================================================================
function resetAircraftTransform() {
  const mSpec = MAP_SPECS[state.map];
  const aSpec = AIRCRAFT_SPECS[state.aircraft];

  if (state.mode === 'free') {
    state.pos.set(0, mSpec.deckHeight + 170, mSpec.spawnZ + 250);
    state.speed = aSpec.approachSpeed * 1.35;
    state.throttle = 0.80;
    state.gearDown = false;
    state.flapsFull = false;
  } else {
    state.pos.set(0, mSpec.spawnY, mSpec.spawnZ);
    state.speed = aSpec.approachSpeed;
    state.throttle = 0.62;
    state.gearDown = true;
    state.flapsFull = true;
  }

  state.pitch = -0.04;
  state.roll = 0;
  state.yaw = 0;
  state.vel.set(0, -2.5, -state.speed);

  // Compute Wind
  if (!state.isDaily) {
    const windMult = state.weather === 'storm' ? 2.1 : (state.weather === 'night' ? 1.2 : 1.0);
    const dir = Math.random() > 0.5 ? 1 : -1;
    state.crosswind = Math.round((mSpec.baseWind + Math.random() * 6) * windMult) * dir;
  }

  state.touchdownRecorded = false;
  state.rolloutTimer = 0;
  state.bridgeBonusAwarded = false;
  state.lastCalloutAlt = 999;

  updateGearFlapsUI();
  if (gearGroup) gearGroup.visible = state.gearDown;

  const mobSlider = document.getElementById('mobThrottleSlider');
  if (mobSlider) mobSlider.value = Math.round(state.throttle * 100);

  aircraftGroup.position.copy(state.pos);
  aircraftGroup.rotation.set(state.pitch, state.yaw, state.roll, 'YXZ');
}

function launchFlight() {
  saveCallsign();
  initAudio();
  state.phase = 'flying';
  resetAircraftTransform();

  document.getElementById('lobbyOverlay').classList.add('hidden');
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('flightHud').classList.remove('hidden');

  if (engineGain && !state.muted) {
    engineGain.gain.setTargetAtTime(0.14, audioCtx.currentTime, 0.25);
  }
}

function retryApproach() {
  state.phase = 'flying';
  resetAircraftTransform();
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('flightHud').classList.remove('hidden');
  if (engineGain && !state.muted) {
    engineGain.gain.setTargetAtTime(0.14, audioCtx.currentTime, 0.15);
  }
}

function returnToLobby() {
  state.phase = 'lobby';
  state.isDaily = false;
  document.getElementById('flightHud').classList.add('hidden');
  document.getElementById('scoreModal').classList.add('hidden');
  document.getElementById('lobbyOverlay').classList.remove('hidden');
  if (engineGain) {
    engineGain.gain.setTargetAtTime(0.0, audioCtx.currentTime, 0.2);
  }
  resetAircraftTransform();
}

function setupDailyChallengeBanner() {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const elDate = document.getElementById('txtDailyDate');
  if (elDate) elDate.textContent = dateStr;

  // Deterministic seed from date
  let seed = 0;
  for (let i = 0; i < dateStr.length; i++) seed += dateStr.charCodeAt(i) * (i + 7);
  const maps = ['carrier', 'sf', 'istanbul'];
  const planes = ['a320', 'f16', 'kaan'];
  const weathers = ['sunset', 'storm', 'night', 'day'];

  const dMap = maps[seed % maps.length];
  const dPlane = planes[(seed >> 1) % planes.length];
  const dWeather = weathers[(seed >> 2) % weathers.length];
  const dWind = 14 + (seed % 14);

  state.dailyConfig = { map: dMap, aircraft: dPlane, weather: dWeather, wind: dWind * (seed % 2 === 0 ? 1 : -1) };

  const desc = document.getElementById('txtDailyDesc');
  if (desc) {
    desc.textContent = `${MAP_SPECS[dMap].emoji} ${MAP_SPECS[dMap].name} • ${AIRCRAFT_SPECS[dPlane].name} • ${dWind}kt Crosswind`;
  }
}

function startDailyChallenge() {
  if (!state.dailyConfig) return;
  state.isDaily = true;
  state.map = state.dailyConfig.map;
  state.aircraft = state.dailyConfig.aircraft;
  state.weather = state.dailyConfig.weather;
  state.mode = 'landing';
  state.crosswind = state.dailyConfig.wind;
  syncLobbySelectionUI();
  rebuildScene();
  launchFlight();
}

// ============================================================================
// 7. PHYSICS & MAIN LOOP (60 FPS AERODYNAMICS + CROSSWIND + TOUCHDOWN)
// ============================================================================
function updateFlightPhysics(dt) {
  const aSpec = AIRCRAFT_SPECS[state.aircraft];
  const mSpec = MAP_SPECS[state.map];

  // 1. Read Controls (Keyboard + Mobile Virtual Joystick)
  let pitchIn = 0;
  let rollIn = 0;
  let yawIn = 0;

  const pullUpKey = state.invertPitch ? (keys['KeyW'] || keys['ArrowUp']) : (keys['KeyS'] || keys['ArrowDown']);
  const pushDownKey = state.invertPitch ? (keys['KeyS'] || keys['ArrowDown']) : (keys['KeyW'] || keys['ArrowUp']);

  if (pullUpKey) pitchIn += 1;
  if (pushDownKey) pitchIn -= 1;
  if (keys['KeyA'] || keys['ArrowLeft']) rollIn += 1;
  if (keys['KeyD'] || keys['ArrowRight']) rollIn -= 1;
  if (keys['KeyQ']) yawIn += 1;
  if (keys['KeyE']) yawIn -= 1;

  if (keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyR']) {
    state.throttle = Math.min(1, state.throttle + 0.55 * dt);
  }
  if (keys['ControlLeft'] || keys['ControlRight'] || keys['KeyF']) {
    state.throttle = Math.max(0, state.throttle - 0.55 * dt);
  }

  // Merge Mobile Joystick
  if (joy.active) {
    rollIn -= joy.x;
    pitchIn += state.invertPitch ? -joy.y : joy.y;
  }

  // Clamp inputs
  pitchIn = Math.max(-1, Math.min(1, pitchIn));
  rollIn = Math.max(-1, Math.min(1, rollIn));

  if (state.phase === 'flying') {
    // 2. Angular Rotation
    state.pitch += pitchIn * aSpec.pitchRate * dt;
    state.roll += rollIn * aSpec.rollRate * dt;
    state.yaw += yawIn * aSpec.yawRate * dt;

    // Gentle Auto-Stabilizer when ASSIST ON
    if (state.assist) {
      if (Math.abs(rollIn) < 0.05) state.roll *= Math.pow(0.18, dt);
      if (Math.abs(pitchIn) < 0.05) {
        // Gently damp extreme pitch
        state.pitch = THREE.MathUtils.lerp(state.pitch, -0.02, 0.35 * dt);
      }
    }

    // Limits
    state.pitch = Math.max(-0.75, Math.min(0.75, state.pitch));
    state.roll = Math.max(-1.25, Math.min(1.25, state.roll));

    // Bank-to-Turn realistic coupling
    state.yaw += Math.sin(state.roll) * 0.65 * dt;

    // 3. Thrust, Drag & Speed
    const targetSpeed = aSpec.minSpeed * 0.65 + state.throttle * (aSpec.maxSpeed - aSpec.minSpeed * 0.65);
    let dragFactor = 1.0;
    if (state.flapsFull) dragFactor += 0.22;
    if (state.gearDown) dragFactor += 0.12;
    // Climbing slows down, diving speeds up
    const gravitySpeedDelta = -Math.sin(state.pitch) * 18.0 * dt;
    state.speed += ((targetSpeed / dragFactor) - state.speed) * (aSpec.accel * 0.025) * dt + gravitySpeedDelta;
    state.speed = Math.max(28, Math.min(aSpec.maxSpeed, state.speed));

    // 4. Forward Vector & Lift / Gravity
    const euler = new THREE.Euler(state.pitch, state.yaw, state.roll, 'YXZ');
    const forward = new THREE.Vector3(0, 0, -1).applyEuler(euler);

    // Base velocity along nose
    state.vel.copy(forward).multiplyScalar(state.speed);

    // Subtle gravity sink when slow (realistic flare & stall feel)
    const stallRatio = Math.max(0, 1 - (state.speed / aSpec.minSpeed));
    const naturalSink = state.flapsFull ? -1.4 : -0.9;
    state.vel.y += naturalSink - stallRatio * 14.0;

    // 5. Dynamic Crosswind Drift & Gusts
    const timeSec = clock.elapsedTime;
    state.windGust = Math.sin(timeSec * 0.9) * 3.5 + Math.cos(timeSec * 2.1) * 1.8;
    const effectiveWindKnots = state.crosswind + (state.weather === 'storm' ? state.windGust * 1.8 : state.windGust * 0.5);
    const windMs = effectiveWindKnots * 0.16; // Balanced playable drift
    state.pos.x += windMs * dt;

    // Apply velocity
    state.pos.addScaledVector(state.vel, dt);

    // Afterburner visual scale
    afterburnerMeshes.forEach(ab => {
      const active = aSpec.hasAfterburner && state.throttle > 0.82;
      ab.visible = active;
      if (active) {
        const flicker = 0.85 + Math.random() * 0.35;
        ab.scale.set(1, flicker * (0.7 + state.throttle * 0.5), 1);
      }
    });

    // Update Audio Engine Pitch
    updateAudioEngine();

    // Check GPWS Voice Callouts (100, 50, 40, 30, 20, 10, RETARD)
    const aglMeters = Math.max(0, state.pos.y - mSpec.deckHeight - aSpec.gearHeight);
    const aglFeet = aglMeters * 3.28084;
    checkGpwsCallouts(aglFeet);

    // Check Bridge Fly-Under Bonus in Free Flight (SF / Istanbul)
    if (state.mode === 'free' && !state.bridgeBonusAwarded && state.pos.y > 5 && state.pos.y < 60 && state.pos.z < -1500 && state.pos.z > -1720) {
      state.bridgeBonusAwarded = true;
      showHudAlert('🌉 BRIDGE FLY-UNDER! +500', 'bg-amber-400 text-slate-950');
      playChime(880, 0.25);
    }

    // 6. Check Touchdown / Water Crash
    const wheelY = state.pos.y - (state.gearDown ? aSpec.gearHeight : 0.9);
    const overRunwayX = Math.abs(state.pos.x) <= (mSpec.runwayWidth / 2 + 2.5);
    const overRunwayZ = state.pos.z <= 28 && state.pos.z >= -(mSpec.runwayLength + 18);

    if (overRunwayX && overRunwayZ && wheelY <= mSpec.deckHeight + 0.35) {
      handleRunwayTouchdown(mSpec, aSpec);
    } else if (wheelY <= 0.4) {
      // Water or off-runway crash
      handleCrash('Water / Off-Runway Impact');
    }
  } else if (state.phase === 'rollout') {
    // Smooth Braking Rollout on Runway
    state.rolloutTimer += dt;
    state.pitch = THREE.MathUtils.lerp(state.pitch, 0, 4.5 * dt);
    state.roll = THREE.MathUtils.lerp(state.roll, 0, 5.0 * dt);
    state.speed = Math.max(0, state.speed - (state.map === 'carrier' ? 58 : 34) * dt);
    state.pos.z -= state.speed * dt;
    state.pos.y = mSpec.deckHeight + aSpec.gearHeight;

    if (state.speed > 12 && Math.random() < 0.45) {
      spawnSmokePuff(state.pos.x, mSpec.deckHeight + 0.5, state.pos.z + 1.5, 0xe2e8f0);
    }

    if (state.rolloutTimer >= 1.45 || state.speed <= 2) {
      state.phase = 'ended';
      showScorecardModal();
    }
  }

  // Sync Aircraft 3D Mesh
  aircraftGroup.position.copy(state.pos);
  aircraftGroup.rotation.set(state.pitch, state.yaw, state.roll, 'YXZ');

  // Update Particles
  updateParticles(dt);

  // Update Rain position around plane
  if (rainSystem) {
    rainSystem.position.copy(state.pos);
    const posArr = rainSystem.geometry.attributes.position.array;
    for (let i = 1; i < posArr.length; i += 3) {
      posArr[i] -= 130 * dt;
      if (posArr[i] < -80) posArr[i] = 80;
    }
    rainSystem.geometry.attributes.position.needsUpdate = true;
  }
}

function handleRunwayTouchdown(mSpec, aSpec) {
  state.touchdownRecorded = true;
  const fpm = Math.round(Math.abs(Math.min(0, state.vel.y)) * 196.85);
  const gForce = +(1.0 + Math.abs(Math.min(0, state.vel.y)) * 0.14).toFixed(2);
  const centerErr = +Math.abs(state.pos.x).toFixed(1);
  const bankDeg = Math.abs(THREE.MathUtils.radToDeg(state.roll));

  // Spawn tire touchdown smoke
  for (let i = 0; i < 10; i++) {
    spawnSmokePuff(state.pos.x + (Math.random() - 0.5) * 3, mSpec.deckHeight + 0.6, state.pos.z, 0xf8fafc);
  }

  // Fail conditions: Gear Up, extreme bank (> 24 deg), or extreme smash (> 650 fpm)
  if (!state.gearDown || bankDeg > 24 || fpm > 650) {
    handleCrash(!state.gearDown ? 'Gear Up Belly Crash' : (fpm > 650 ? `${fpm} FPM Impact` : 'Wing Strike'));
    return;
  }

  // Play Tire Screech
  playTireScreech(Math.min(1, fpm / 350));

  // Calculate Score (0 - 100)
  let fpmScore = Math.max(0, 100 - Math.max(0, fpm - 25) * 0.17);
  let centerPenalty = Math.min(20, centerErr * 1.1);
  let weatherBonus = (state.weather === 'storm' ? 6 : (state.weather === 'night' ? 3 : 0)) + (state.assist ? 0 : 4);
  let totalScore = Math.round(Math.max(10, Math.min(100, fpmScore - centerPenalty + weatherBonus)));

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
    playChime(1046.5, 0.35);
    showHudAlert(`🧈 PURE BUTTER! -${fpm} FPM`, 'bg-amber-400 text-slate-950');
  } else if (rankKey === 'ryanair') {
    showHudAlert(`💀 RYANAIR CERTIFIED! -${fpm} FPM`, 'bg-red-500 text-white');
  }

  // Transition to short celebratory rollout
  state.phase = 'rollout';
  state.rolloutTimer = 0;
  state.pos.y = mSpec.deckHeight + aSpec.gearHeight;

  // Save to Global Firebase Leaderboard if score >= 50
  if (totalScore >= 50) {
    submitScoreToFirebase({
      callsign: getCallsign(),
      score: totalScore,
      fpm: fpm,
      gForce: gForce,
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
    spawnSmokePuff(state.pos.x + (Math.random() - 0.5) * 6, Math.max(1, state.pos.y), state.pos.z + (Math.random() - 0.5) * 6, 0xf97316);
  }
  playCrashSound();
  if (engineGain) engineGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.1);
  showScorecardModal(reason);
}

// ============================================================================
// 8. PARTICLES & CAMERA MODES
// ============================================================================
function spawnSmokePuff(x, y, z, hexColor) {
  const mat = new THREE.MeshBasicMaterial({ color: hexColor, transparent: true, opacity: 0.75 });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1.1, 6, 6), mat);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  particles.push({ mesh, life: 1.0, vy: 1.5 + Math.random() * 2.5 });
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt * 0.9;
    p.mesh.position.y += p.vy * dt;
    p.mesh.scale.multiplyScalar(1 + dt * 1.8);
    p.mesh.material.opacity = Math.max(0, p.life * 0.7);
    if (p.life <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
    }
  }
}

function updateCamera(dt) {
  if (state.phase === 'lobby') {
    lobbyOrbitAngle += dt * 0.16;
    const mSpec = MAP_SPECS[state.map];
    const target = new THREE.Vector3(0, mSpec.deckHeight + 18, -mSpec.runwayLength * 0.25);
    camera.position.set(
      Math.sin(lobbyOrbitAngle) * 210,
      mSpec.deckHeight + 62 + Math.sin(lobbyOrbitAngle * 0.7) * 14,
      target.z + Math.cos(lobbyOrbitAngle) * 240
    );
    camera.lookAt(target);
    return;
  }

  const euler = new THREE.Euler(state.pitch, state.yaw, state.roll, 'YXZ');

  if (state.camMode === 0) {
    // Chase Cam
    aircraftGroup.visible = true;
    const offset = new THREE.Vector3(0, 6.2, 22).applyEuler(new THREE.Euler(state.pitch * 0.35, state.yaw, 0, 'YXZ'));
    camera.position.lerp(state.pos.clone().add(offset), Math.min(1, dt * 8));
    const lookTarget = state.pos.clone().add(new THREE.Vector3(0, 1.2, -35).applyEuler(euler));
    camera.lookAt(lookTarget);
  } else if (state.camMode === 1) {
    // Cockpit HUD Cam
    aircraftGroup.visible = false;
    const noseOffset = new THREE.Vector3(0, 1.3, -4.5).applyEuler(euler);
    camera.position.copy(state.pos).add(noseOffset);
    camera.quaternion.setFromEuler(euler);
  } else if (state.camMode === 2) {
    // Dramatic Wing Cam
    aircraftGroup.visible = true;
    const wingOffset = new THREE.Vector3(-12, 2.2, 5).applyEuler(euler);
    camera.position.copy(state.pos).add(wingOffset);
    camera.lookAt(state.pos.clone().add(new THREE.Vector3(0, 0, -45).applyEuler(euler)));
  } else {
    // Control Tower Cam
    aircraftGroup.visible = true;
    const mSpec = MAP_SPECS[state.map];
    camera.position.set(mSpec.runwayWidth + 28, mSpec.deckHeight + 28, -mSpec.runwayLength * 0.35);
    camera.lookAt(state.pos);
  }
}

// ============================================================================
// 9. HUD & PAPI GLIDESLOPE UPDATES
// ============================================================================
function updateHud() {
  if (state.phase !== 'flying' && state.phase !== 'rollout') return;
  const mSpec = MAP_SPECS[state.map];
  const aSpec = AIRCRAFT_SPECS[state.aircraft];

  const knots = Math.round(state.speed * 1.94384);
  const aglFt = Math.max(0, Math.round((state.pos.y - mSpec.deckHeight - aSpec.gearHeight) * 3.28084));
  const fpm = Math.round(state.vel.y * 196.85);
  const hdg = Math.round(((360 - THREE.MathUtils.radToDeg(state.yaw)) % 360 + 360) % 360);
  const distM = Math.max(0, state.pos.z);

  document.getElementById('hudSpeed').textContent = knots;
  document.getElementById('hudAlt').textContent = aglFt;

  const fpmEl = document.getElementById('hudFpm');
  fpmEl.textContent = (fpm > 0 ? '+' : '') + fpm;
  fpmEl.className = 'text-xs sm:text-sm font-bold leading-none ' + (fpm < -500 ? 'text-red-400' : (Math.abs(fpm) <= 100 ? 'text-amber-300' : 'text-white'));

  document.getElementById('hudThrottle').textContent = Math.round(state.throttle * 100) + '%';
  document.getElementById('hudThrottleBar').style.width = Math.round(state.throttle * 100) + '%';
  document.getElementById('hudHeading').textContent = `HDG ${String(hdg).padStart(3, '0')}°`;
  document.getElementById('hudRwyDist').textContent = distM >= 1000 ? (distM / 1000).toFixed(2) + ' km' : Math.round(distM) + ' m';
  document.getElementById('hudPitchDeg').textContent = Math.round(THREE.MathUtils.radToDeg(state.pitch)) + '°';

  // Wind indicator
  const absWind = Math.abs(Math.round(state.crosswind));
  document.getElementById('hudWindVal').textContent = `${absWind} KT`;
  const arrow = document.getElementById('hudWindArrow');
  if (arrow) arrow.style.transform = state.crosswind >= 0 ? 'rotate(0deg)' : 'rotate(180deg)';

  // PAPI Glideslope Calculation (Ideal 3.5-degree slope to aiming point)
  const aimZ = state.map === 'carrier' ? -48 : -110;
  const distToAim = Math.max(10, state.pos.z - aimZ);
  const slopeAngleDeg = THREE.MathUtils.radToDeg(Math.atan2(Math.max(0, state.pos.y - mSpec.deckHeight), distToAim));

  // How many white lights (0=too low, 2=perfect, 4=too high)
  let whiteCount = 2;
  if (slopeAngleDeg > 5.2) whiteCount = 4;
  else if (slopeAngleDeg > 4.2) whiteCount = 3;
  else if (slopeAngleDeg >= 2.8) whiteCount = 2;
  else if (slopeAngleDeg >= 1.9) whiteCount = 1;
  else whiteCount = 0;

  // Update HUD PAPI dots & 3D runway PAPI spheres
  const hudPapi = document.getElementById('hudPapiLights');
  if (hudPapi) {
    const spans = hudPapi.children;
    for (let i = 0; i < 4; i++) {
      const isWhite = i < whiteCount;
      spans[i].className = isWhite
        ? 'w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_8px_#fff]'
        : 'w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]';
      if (papiLights3D[i]) {
        papiLights3D[i].material.color.setHex(isWhite ? 0xffffff : 0xef4444);
      }
    }
  }

  // Stall Warning
  if (state.phase === 'flying' && state.speed < aSpec.minSpeed * 0.92 && aglFt > 25) {
    showHudAlert('⚠️ STALL — ADD THROTTLE', 'bg-red-600 text-white');
  }
}

let alertTimeout = null;
function showHudAlert(text, classes) {
  const el = document.getElementById('hudAlertBanner');
  if (!el) return;
  el.textContent = text;
  el.className = `absolute top-20 sm:top-24 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full font-mono-hud font-black text-xs sm:text-sm tracking-widest uppercase shadow-xl ${classes}`;
  el.classList.remove('hidden');
  clearTimeout(alertTimeout);
  alertTimeout = setTimeout(() => el.classList.add('hidden'), 1800);
}

// ============================================================================
// 10. PROCEDURAL WEB AUDIO ENGINE & GPWS VOICE CALLOUTS
// ============================================================================
function initAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return;
  }
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    // Continuous Jet Turbine Oscillator
    engineOsc = audioCtx.createOscillator();
    engineGain = audioCtx.createGain();
    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 90;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;

    engineGain.gain.value = 0;
    engineOsc.connect(filter);
    filter.connect(engineGain);
    engineGain.connect(audioCtx.destination);
    engineOsc.start();
  } catch (e) {}
}

function updateAudioEngine() {
  if (!audioCtx || !engineOsc || !engineGain) return;
  if (state.muted) {
    engineGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.1);
    return;
  }
  const baseFreq = state.aircraft === 'a320' ? 75 : 110;
  engineOsc.frequency.setTargetAtTime(baseFreq + state.throttle * 145, audioCtx.currentTime, 0.1);
  engineGain.gain.setTargetAtTime(0.06 + state.throttle * 0.11, audioCtx.currentTime, 0.1);
}

function playTireScreech(intensity) {
  if (!audioCtx || state.muted) return;
  try {
    const bufferSize = audioCtx.sampleRate * 0.28;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1400;
    const gain = audioCtx.createGain();
    gain.gain.value = 0.18 + intensity * 0.22;
    src.connect(bp);
    bp.connect(gain);
    gain.connect(audioCtx.destination);
    src.start();
  } catch (e) {}
}

function playCrashSound() {
  if (!audioCtx || state.muted) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(24, audioCtx.currentTime + 0.55);
    gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.55);
  } catch (e) {}
}

function playChime(freq, dur) {
  if (!audioCtx || state.muted) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}

function checkGpwsCallouts(aglFeet) {
  const thresholds = [100, 50, 30, 20, 10];
  for (const t of thresholds) {
    if (aglFeet <= t && state.lastCalloutAlt > t) {
      state.lastCalloutAlt = t;
      if (t === 20) speakCallout('Twenty. Retard!');
      else speakCallout(String(t));
      break;
    }
  }
}

function speakCallout(text) {
  if (state.muted || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 1.15;
    u.pitch = 0.85;
    u.volume = 0.75;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

// ============================================================================
// 11. SCORECARD MODAL, VIRAL PNG GENERATOR & FIREBASE GLOBAL LEADERBOARD
// ============================================================================
function showScorecardModal(crashReason) {
  const dict = I18N[state.lang].ranks[state.touchdownRankKey];
  const emojis = { butter: '🧈', smooth: '✨', firm: '👍', hard: '😬', ryanair: '💀', crash: '💥' };

  document.getElementById('resEmoji').textContent = emojis[state.touchdownRankKey] || '✈️';
  document.getElementById('resRankTag').textContent = dict.tag;
  document.getElementById('resHeadline').textContent = dict.title;
  document.getElementById('resSubline').textContent = crashReason ? `${dict.sub} (${crashReason})` : dict.sub;

  document.getElementById('resFpm').textContent = `-${state.touchdownFpm} fpm`;
  document.getElementById('resGForce').textContent = `${state.touchdownG} G`;
  document.getElementById('resTotalScore').textContent = `${state.touchdownScore} / 100`;

  const mSpec = MAP_SPECS[state.map];
  const aSpec = AIRCRAFT_SPECS[state.aircraft];
  document.getElementById('resMetaMap').textContent = `${mSpec.emoji} ${mSpec.name} • ${aSpec.name}`;
  document.getElementById('resMetaCenter').textContent = `Centerline: ${state.touchdownCenterErr}m`;

  const lbStatus = document.getElementById('resLeaderboardStatus');
  if (lbStatus) {
    if (state.touchdownScore >= 50) lbStatus.classList.remove('hidden');
    else lbStatus.classList.add('hidden');
  }

  document.getElementById('flightHud').classList.add('hidden');
  document.getElementById('scoreModal').classList.remove('hidden');
}

function downloadScorecardPNG() {
  const canvas = document.getElementById('scorecardCanvas');
  const ctx = canvas.getContext('2d');
  const W = 1080, H = 1350;
  canvas.width = W;
  canvas.height = H;

  // Deep Aviation Gradient Background
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#070b1a');
  grad.addColorStop(0.55, '#0f172a');
  grad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Gold Border Frame
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 10;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  // Header Brand
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 44px Inter, sans-serif';
  ctx.fillText('🧈 BUTTER LANDING 3D', W / 2, 145);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillText('OFFICIAL FLIGHT TELEMETRY SCORECARD', W / 2, 195);

  // Pilot Callsign
  ctx.fillStyle = '#38bdf8';
  ctx.font = '800 32px "JetBrains Mono", monospace';
  ctx.fillText(`PILOT: ${getCallsign()}`, W / 2, 275);

  // Main Rank Headline
  const dict = I18N[state.lang].ranks[state.touchdownRankKey];
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 72px Inter, sans-serif';
  ctx.fillText(dict.title, W / 2, 420);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 30px "JetBrains Mono", monospace';
  ctx.fillText(dict.tag, W / 2, 480);

  // Telemetry Cards
  const boxes = [
    { label: 'TOUCHDOWN RATE', val: `-${state.touchdownFpm} FPM`, color: '#fbbf24' },
    { label: 'IMPACT G-FORCE', val: `${state.touchdownG} G`, color: '#38bdf8' },
    { label: 'FINAL SCORE', val: `${state.touchdownScore} / 100`, color: '#34d399' }
  ];

  boxes.forEach((b, idx) => {
    const by = 560 + idx * 165;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(120, by, W - 240, 135);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(120, by, W - 240, 135);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillText(b.label, W / 2, by + 44);

    ctx.fillStyle = b.color;
    ctx.font = '900 54px "JetBrains Mono", monospace';
    ctx.fillText(b.val, W / 2, by + 108);
  });

  // Flight Details
  const mSpec = MAP_SPECS[state.map];
  const aSpec = AIRCRAFT_SPECS[state.aircraft];
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 28px Inter, sans-serif';
  ctx.fillText(`${mSpec.name}  •  ${aSpec.name}  •  ${Math.abs(state.crosswind)}kt Crosswind`, W / 2, 1130);

  // Footer CTA
  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 30px "JetBrains Mono", monospace';
  ctx.fillText('Can you beat my FPM? Play free in browser:', W / 2, 1210);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 34px "JetBrains Mono", monospace';
  ctx.fillText('pratikbase.com/butter-landing', W / 2, 1265);

  try {
    const link = document.createElement('a');
    link.download = `Butter-Landing-${state.touchdownFpm}fpm.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('Scorecard PNG downloaded!');
  } catch (e) {
    showToast('Could not export image.');
  }
}

function shareScoreText() {
  const mSpec = MAP_SPECS[state.map];
  const aSpec = AIRCRAFT_SPECS[state.aircraft];
  const dict = I18N[state.lang].ranks[state.touchdownRankKey];
  const text = `🧈 Butter Landing 3D: I just scored ${state.touchdownScore}/100 (-${state.touchdownFpm} fpm • ${dict.title}) landing ${aSpec.name} at ${mSpec.name}! Can you beat my touchdown? https://pratikbase.com/butter-landing/`;

  if (navigator.share) {
    navigator.share({ title: 'Butter Landing 3D', text, url: 'https://pratikbase.com/butter-landing/' }).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(text);
    showToast('Score copied! Paste on X / Reddit / WhatsApp.');
  }
}

async function submitScoreToFirebase(entry) {
  try {
    await fetch(FIREBASE_LB_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    });
  } catch (e) {}
}

async function openLeaderboardModal() {
  const modal = document.getElementById('leaderboardModal');
  const listEl = document.getElementById('leaderboardList');
  modal.classList.remove('hidden');
  listEl.innerHTML = '<div class="text-center py-8 text-xs text-slate-400">Loading global pilots...</div>';

  try {
    const res = await fetch(FIREBASE_LB_URL);
    const data = await res.json();
    if (!data) {
      listEl.innerHTML = '<div class="text-center py-8 text-xs text-slate-400">No landings recorded yet. Be the first #1 pilot!</div>';
      return;
    }
    const items = Object.values(data)
      .filter(x => x && typeof x.score === 'number')
      .sort((a, b) => b.score - a.score || a.fpm - b.fpm)
      .slice(0, 20);

    listEl.innerHTML = items.map((item, idx) => {
      const mInfo = MAP_SPECS[item.map] || { emoji: '✈️', name: item.map };
      const medal = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : `#${idx + 1}`));
      return `
        <div class="flex items-center justify-between bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2 text-xs">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="font-mono-hud font-black text-amber-400 w-7 shrink-0">${medal}</span>
            <div class="truncate">
              <div class="font-bold text-white font-mono-hud truncate">${escapeHtml(item.callsign || 'PILOT')}</div>
              <div class="text-[10px] text-slate-400 truncate">${mInfo.emoji} ${mInfo.name} • ${(item.aircraft || '').toUpperCase()}</div>
            </div>
          </div>
          <div class="text-right font-mono-hud shrink-0 ml-2">
            <div class="font-black text-emerald-400">${item.score} pts</div>
            <div class="text-[10px] text-amber-300">-${item.fpm} fpm</div>
          </div>
        </div>
      `;
    }).join('');
  } catch (e) {
    listEl.innerHTML = '<div class="text-center py-8 text-xs text-red-400">Could not load leaderboard.</div>';
  }
}

function closeLeaderboardModal() {
  document.getElementById('leaderboardModal').classList.add('hidden');
}

// ============================================================================
// 12. INPUT HANDLERS (KEYBOARD + MOBILE JOYSTICK + THROTTLE)
// ============================================================================
function setupInputs() {
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (state.phase === 'flying') {
      if (e.code === 'KeyG') toggleGear();
      if (e.code === 'KeyB') toggleFlaps();
      if (e.code === 'KeyC') cycleCamera();
      if (e.code === 'Escape') returnToLobby();
      if (e.code === 'Space') { e.preventDefault(); retryApproach(); }
    } else if (state.phase === 'ended' && e.code === 'Space') {
      e.preventDefault();
      retryApproach();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  // Mobile Virtual Joystick
  const zone = document.getElementById('joystickZone');
  const knob = document.getElementById('joystickKnob');
  if (zone && knob) {
    const maxR = 42;
    const handleMove = (clientX, clientY) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joy.x = dx / maxR;
      joy.y = dy / maxR;
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
    };

    zone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      joy.active = true;
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });

    zone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (joy.active) handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });

    const resetJoy = () => {
      joy.active = false;
      joy.x = 0;
      joy.y = 0;
      knob.style.transform = 'translate(0px, 0px)';
    };
    zone.addEventListener('touchend', resetJoy);
    zone.addEventListener('touchcancel', resetJoy);
  }

  // Mobile Throttle Slider
  const slider = document.getElementById('mobThrottleSlider');
  if (slider) {
    slider.addEventListener('input', (e) => {
      state.throttle = Number(e.target.value) / 100;
    });
  }
}

// ============================================================================
// 13. UI CONTROLS & HELPERS
// ============================================================================
function selectMap(m) {
  state.map = m;
  state.isDaily = false;
  syncLobbySelectionUI();
  rebuildScene();
}

function selectAircraft(a) {
  state.aircraft = a;
  state.isDaily = false;
  syncLobbySelectionUI();
  rebuildScene();
}

function selectWeather(w) {
  state.weather = w;
  state.isDaily = false;
  syncLobbySelectionUI();
  rebuildScene();
}

function selectMode(mode) {
  state.mode = mode;
  syncLobbySelectionUI();
}

function syncLobbySelectionUI() {
  ['carrier', 'sf', 'istanbul'].forEach(m => {
    const el = document.getElementById('cardMap_' + m);
    if (el) el.classList.toggle('active', state.map === m);
  });
  ['a320', 'f16', 'kaan'].forEach(a => {
    const el = document.getElementById('cardPlane_' + a);
    if (el) el.classList.toggle('active', state.aircraft === a);
  });
  ['sunset', 'day', 'night', 'storm'].forEach(w => {
    const el = document.getElementById('btnWeather_' + w);
    if (el) el.classList.toggle('active', state.weather === w);
  });
  ['landing', 'free'].forEach(md => {
    const el = document.getElementById('btnMode_' + md);
    if (el) el.classList.toggle('active', state.mode === md);
  });
  document.getElementById('txtMapDifficulty').textContent = MAP_SPECS[state.map].difficulty;
  document.getElementById('txtAircraftSpec').textContent = AIRCRAFT_SPECS[state.aircraft].specLabel;
}

function toggleGear() {
  state.gearDown = !state.gearDown;
  if (gearGroup) gearGroup.visible = state.gearDown;
  updateGearFlapsUI();
  playChime(state.gearDown ? 520 : 340, 0.12);
}

function toggleFlaps() {
  state.flapsFull = !state.flapsFull;
  updateGearFlapsUI();
  playChime(state.flapsFull ? 600 : 420, 0.1);
}

function toggleInvertPitch() {
  state.invertPitch = !state.invertPitch;
  const el = document.getElementById('pillInvert');
  if (el) el.textContent = state.invertPitch ? 'PITCH: ARCADE' : 'PITCH: SIM';
}

function updateGearFlapsUI() {
  const gEl = document.getElementById('pillGear');
  const mG = document.getElementById('mobBtnGear');
  if (gEl) {
    gEl.textContent = state.gearDown ? 'GEAR: DOWN (G)' : 'GEAR: UP (G)';
    gEl.className = 'hud-glass px-3 py-1.5 rounded-lg text-[11px] font-mono-hud font-bold ' + (state.gearDown ? 'text-emerald-400 border-emerald-500/40' : 'text-amber-400 border-amber-500/40');
  }
  if (mG) mG.className = 'px-2.5 py-1.5 rounded-lg hud-glass text-[10px] font-mono-hud font-bold ' + (state.gearDown ? 'text-emerald-400' : 'text-amber-400');

  const fEl = document.getElementById('pillFlaps');
  if (fEl) fEl.textContent = state.flapsFull ? 'FLAPS: FULL (B)' : 'FLAPS: UP (B)';
}

function cycleCamera() {
  state.camMode = (state.camMode + 1) % 4;
  const el = document.getElementById('txtCamName');
  if (el) el.textContent = state.camNames[state.camMode];
}

function toggleAssist() {
  state.assist = !state.assist;
  const btn = document.getElementById('btnAssistToggle');
  const txt = document.getElementById('txtAssistState');
  if (txt) txt.textContent = state.assist ? 'ASSIST ON' : 'MANUAL';
  if (btn) {
    btn.className = state.assist
      ? 'px-2.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold shrink-0'
      : 'px-2.5 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-bold shrink-0';
  }
}

function toggleMute() {
  state.muted = !state.muted;
  const cls = state.muted ? 'fa-solid fa-volume-xmark text-red-400' : 'fa-solid fa-volume-high';
  ['iconLobbyMute', 'iconHudMute'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.className = cls;
  });
  updateAudioEngine();
}

function toggleLanguage() {
  state.lang = state.lang === 'en' ? 'tr' : 'en';
  applyLanguage();
}

function applyLanguage() {
  const dict = I18N[state.lang];
  document.getElementById('txtLangCode').textContent = state.lang.toUpperCase();
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
}

function saveCallsign() {
  const val = (document.getElementById('inputCallsign')?.value || '').trim().toUpperCase().slice(0, 14);
  if (val) localStorage.setItem('butter_callsign', val);
}

function getCallsign() {
  const val = (document.getElementById('inputCallsign')?.value || localStorage.getItem('butter_callsign') || '').trim().toUpperCase();
  return val || ('PILOT-' + Math.floor(100 + Math.random() * 900));
}

function showToast(msg) {
  const t = document.getElementById('toastBox');
  if (!t) return;
  t.textContent = msg;
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 2800);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

// ============================================================================
// 14. RENDER LOOP
// ============================================================================
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (state.phase === 'flying' || state.phase === 'rollout') {
    updateFlightPhysics(dt);
    updateHud();
  }
  updateCamera(dt);
  renderer.render(scene, camera);
}

window.addEventListener('DOMContentLoaded', init);
