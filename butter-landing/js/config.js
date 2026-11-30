/* ============================================================================
 * BUTTER LANDING — Configuration, Fleet, Real-World Airports & TR/EN I18N
 * ============================================================================ */

export const FIREBASE_LB_URL = 'https://pratikbase-default-rtdb.firebaseio.com/butter_landing_scores.json';

export const FLEET = {
  b737: {
    id: 'b737',
    name: 'Boeing 737-800',
    shortName: 'B737-800',
    cruise: '842 km/h',
    mach: 'Mach 0.785',
    vref: '142 kt',
    engines: '2 × CFM56',
    thrust: '2 × 121 kN',
    glbUrl: '/butter-landing/models/B737.glb',
    targetWingspan: 36,
    yawOffset: Math.PI / 2,
    minSpeed: 54,
    approachSpeed: 73,
    maxSpeed: 145,
    accel: 24,
    pitchRate: 0.90,
    rollRate: 1.32,
    yawRate: 0.52,
    gearHeight: 2.3
  },
  a320: {
    id: 'a320',
    name: 'Airbus A320neo',
    shortName: 'A320neo',
    cruise: '833 km/h',
    mach: 'Mach 0.780',
    vref: '138 kt',
    engines: '2 × LEAP-1A',
    thrust: '2 × 120 kN',
    glbUrl: '/butter-landing/models/A320.glb',
    targetWingspan: 36,
    yawOffset: Math.PI / 2,
    minSpeed: 52,
    approachSpeed: 71,
    maxSpeed: 142,
    accel: 25,
    pitchRate: 0.95,
    rollRate: 1.40,
    yawRate: 0.56,
    gearHeight: 2.3
  },
  b787: {
    id: 'b787',
    name: 'Boeing 787-9 Dreamliner',
    shortName: 'B787-9',
    cruise: '903 km/h',
    mach: 'Mach 0.850',
    vref: '148 kt',
    engines: '2 × GEnx',
    thrust: '2 × 320 kN',
    glbUrl: '/butter-landing/models/B787.glb',
    targetWingspan: 48,
    yawOffset: Math.PI / 2,
    minSpeed: 58,
    approachSpeed: 77,
    maxSpeed: 158,
    accel: 22,
    pitchRate: 0.78,
    rollRate: 1.10,
    yawRate: 0.45,
    gearHeight: 2.9
  }
};

export const AIRPORTS = {
  istanbul: {
    id: 'istanbul',
    name: { tr: 'İstanbul Havalimanı / Boğaz', en: 'Istanbul Airport / Bosphorus' },
    code: 'IST',
    rwyName: '35L',
    // Exact Istanbul Airport (LTFM / IST) Runway 35L South Threshold — pristine 3600m active runway!
    lat: 41.2416,
    lon: 28.7246,
    headingDeg: 356.5,
    // Bosphorus Strait: Maiden's Tower -> 15 Temmuz Bridge
    cityLat: 41.0155,
    cityLon: 29.0005,
    cityHeadingDeg: 22,
    runwayLength: 3600,
    runwayWidth: 60,
    baseWind: 10
  },
  sf: {
    id: 'sf',
    name: { tr: 'San Francisco Intl', en: 'San Francisco Intl' },
    code: 'SFO',
    rwyName: '28L',
    // Exact SFO Runway 28L Threshold
    lat: 37.6117,
    lon: -122.3579,
    headingDeg: 299.4,
    // Downtown SF Embarcadero -> Golden Gate Bridge
    cityLat: 37.7820,
    cityLon: -122.3880,
    cityHeadingDeg: 318,
    runwayLength: 3200,
    runwayWidth: 60,
    baseWind: 12
  }
};

export const I18N = {
  en: {
    eyebrow: 'PHOTOREALISTIC FLIGHT SIMULATOR',
    dailyBadge: 'DAILY CHALLENGE',
    leaderboard: 'Leaderboard',
    specCruise: 'CRUISE',
    specRange: 'APPROACH',
    specEngines: 'ENGINES',
    startPoint: 'MISSION & START POINT',
    startFinal: 'Butter Landing Approach',
    startRunway: 'Runway Takeoff',
    startFree: 'City & Bay Free Flight',
    startFreeSub: {
      istanbul: 'Fly over real Bosphorus & skyline',
      sf: 'Fly over Downtown SF & Golden Gate'
    },
    finalSub: {
      istanbul: 'IST RWY 35L • Final Approach',
      sf: 'SFO RWY 28L • Bay Final'
    },
    runwaySub: 'Full takeoff & circuit',
    weatherTime: 'ATMOSPHERE & WIND',
    wSunset: 'Sunset',
    wDay: 'Day',
    wNight: 'Night',
    wStorm: 'Storm',
    flyBtn: 'Start Flight',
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
    pitchArcade: 'PITCH: EASY',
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
    vrefSub: 'Vref Full Flap',
    regionSubs: {
      sf: 'SAN FRANCISCO BAY • REAL SATELLITE & OSM BUILDINGS',
      istanbul: 'ISTANBUL BOSPHORUS & MARMARA • REAL SATELLITE & OSM'
    },
    atcTowerNames: {
      sf: '📻 SAN FRANCISCO TOWER',
      istanbul: '📻 ISTANBUL TOWER'
    },
    atcMsgs: {
      takeoff: (city, rwy, w) => `Runway ${rwy}, wind ${w} knots, cleared for takeoff!`,
      airborne: () => `Airborne confirmed. Climb safely, have a great flight Captain!`,
      approach: (city, rwy, w) => `Cleared to land Runway ${rwy}, crosswind ${w} knots. Watch your flare!`,
      city: (city) => city === 'istanbul'
        ? `Istanbul Bosphorus overflight approved at 1,000 feet. Enjoy the view Captain!`
        : `San Francisco Bay & Downtown overflight approved at 1,000 feet. Enjoy the view Captain!`,
      landed: (score) => score >= 85
        ? `Textbook butter landing Captain! Welcome to the terminal!`
        : `Touchdown confirmed, taxi to gate.`
    },
    fleetBadges: {
      b737: 'COMMERCIAL AIRLINER',
      a320: 'FLY-BY-WIRE AIRLINER',
      b787: 'WIDEBODY LONG-HAUL'
    },
    fleetDescs: {
      b737: "The world's most iconic twin-engine narrowbody jet. Balanced roll authority and classic flare feel for sub-50 FPM butter landings.",
      a320: 'Ultra-smooth fly-by-wire handling with modern sharklets and quiet LEAP-1A engines. Ideal for precision crosswind approaches.',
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
    tutHeader: 'FLIGHT GUIDE',
    tutSkip: 'Hide',
    tutApproach: [
      { key: 'A / D', title: 'Align with Runway Centerline', sub: 'Counter crosswind with A/D or touch joystick.' },
      { key: 'X / Z', title: 'Control Speed & Glideslope', sub: 'Keep 2 White + 2 Red PAPI lights at ~140 KT.' },
      { key: 'S / ↓', title: 'Gentle Flare before Touchdown', sub: 'Below 50 ft cut throttle & pull nose up slightly.' },
      { key: '✓', title: 'Touchdown & Braking!', sub: 'Hold centerline while autobrakes stop you smoothly.' }
    ],
    tutTakeoff: [
      { key: '9 / X', title: 'Advance Throttle to Takeoff Power', sub: 'Press 9, hold X, or tap TOGA for full takeoff thrust.' },
      { key: 'S / ↓', title: 'Rotate & Lift Off at 130 KT', sub: 'Gently pull back on S or ↓ to lift off smoothly.' },
      { key: 'G', title: 'Retract Landing Gear', sub: 'You are airborne! Press G to fold landing gear.' },
      { key: 'DRAG', title: 'Explore Real Cities!', sub: 'Drag anywhere on screen to orbit 360° around your jet.' }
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
    startPoint: 'GÖREV & BAŞLANGIÇ NOKTASI',
    startFinal: 'Butter İniş Yaklaşması',
    startRunway: 'Pistten Kalkış',
    startFree: 'Şehir & Boğaz Serbest Uçuş',
    startFreeSub: {
      istanbul: 'Gerçek İstanbul Boğazı ve köprüler',
      sf: 'San Francisco Körfezi ve gökdelenler'
    },
    finalSub: {
      istanbul: 'IST Pist 35L • Son Yaklaşma',
      sf: 'SFO Pist 28L • Körfez Yaklaşması'
    },
    runwaySub: 'Tam kalkış ve tur uçuşu',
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
    vrefSub: 'Tam Flap Yaklaşma',
    regionSubs: {
      sf: 'SAN FRANCISCO KÖRFEZİ • GERÇEK UYDU & OSM ŞEHİR',
      istanbul: 'İSTANBUL BOĞAZI & MARMARA • GERÇEK UYDU & OSM'
    },
    atcTowerNames: {
      sf: '📻 SAN FRANCISCO KULE',
      istanbul: '📻 İSTANBUL KULE'
    },
    atcMsgs: {
      takeoff: (city, rwy, w) => `Pist ${rwy}, rüzgâr ${w} knot, kalkış serbest kaptan!`,
      airborne: () => `Tırmanış onaylandı, güvenli irtifaya çıkın, iyi uçuşlar kaptan!`,
      approach: (city, rwy, w) => `Pist ${rwy} iniş serbest, yan rüzgâr ${w} knot. Palye için hazır olun!`,
      city: (city) => city === 'istanbul'
        ? `İstanbul Boğazı ve şehir üstü uçuş onaylandı, iyi seyirler kaptan!`
        : `San Francisco Körfezi ve şehir üstü uçuş onaylandı, iyi seyirler kaptan!`,
      landed: (score) => score >= 85
        ? `Tereyağı gibi harika iniş kaptan! Terminale hoş geldiniz!`
        : `Teker koyuldu kaptan, taksi yolundan kapıya bekleniyorsunuz.`
    },
    fleetBadges: {
      b737: 'YOLCU UÇAĞI',
      a320: 'FLY-BY-WIRE YOLCU',
      b787: 'GENİŞ GÖVDE JET'
    },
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
    tutHeader: 'UÇUŞ REHBERİ',
    tutSkip: 'Gizle',
    tutApproach: [
      { key: 'A / D', title: 'Pist Ortasına Hizalan', sub: 'A/D veya dokunmatik kolla pisti ortala.' },
      { key: 'X / Z', title: 'Hızı ve Süzülüşü Dengele', sub: '2 Beyaz + 2 Kırmızı PAPI koru (~140 KT).' },
      { key: 'S / ↓', title: 'Palye Yap! Burnu Hafif Kaldır', sub: '50 ft altında gazı kıs, S ile burnu hafif kaldır.' },
      { key: '✓', title: 'Teker Koyuldu & Frenleme!', sub: 'Otomatik frenler uçağı durdururken pist ortasında kal.' }
    ],
    tutTakeoff: [
      { key: '9 / X', title: 'Kalkış İçin Gazı Aç', sub: '9 tuşuna bas, X basılı tut veya TOGA butonuna dokun.' },
      { key: 'S / ↓', title: '130 KT Hızda Burnu Kaldır', sub: 'S veya ↓ ile yumuşakça burnu kaldırıp havalan.' },
      { key: 'G', title: 'İniş Takımını Topla', sub: 'Havalandın! G tuşu veya TEKER butonuyla topla.' },
      { key: 'SÜRÜKLE', title: 'Gerçek Şehri Keşfet!', sub: 'Ekranda parmağınla/fareyle sürükleyip 360° bak.' }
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
