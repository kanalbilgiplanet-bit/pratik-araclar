/* ============================================================================
 * BUTTER LANDING — Single-Scene 3D World Engine
 * MapLibre GL JS (Esri Satellite + AWS Terrarium DEM + OpenFreeMap OSM 3D)
 * + Three.js CustomLayerInterface INSIDE MapLibre's own WebGL context & depth!
 * ============================================================================ */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { AIRPORTS, FLEET } from './config.js';

const gltfLoader = new GLTFLoader();
const rotX90 = new THREE.Matrix4().makeRotationX(Math.PI / 2);

let map = null;
let threeScene = null;
let threeCamera = null;
let threeRenderer = null;
let aircraftRoot = null;
let aircraftModelSlot = null;
let shadowMesh = null;
let dirLight = null;
let hemiLight = null;
let gearParts = null;
let strobeLights = [];

const modelCache = {};
let activeModelKey = null;
let loadRequestId = 0;

// Shared reference to live flight state updated by physics.js
let stateRef = null;

function buildRunwayGeoJSON() {
  const asphaltFeatures = [];
  const markingFeatures = [];

  Object.values(AIRPORTS).forEach(ap => {
    const hRad = THREE.MathUtils.degToRad(ap.headingDeg);
    const cosLat = Math.cos(THREE.MathUtils.degToRad(ap.lat));
    const pt = (rightM, fwdM) => {
      const northM = fwdM * Math.cos(hRad) - rightM * Math.sin(hRad);
      const eastM = fwdM * Math.sin(hRad) + rightM * Math.cos(hRad);
      return [ap.lon + eastM / (111320 * cosLat), ap.lat + northM / 111320];
    };
    const hw = ap.runwayWidth / 2;
    const len = ap.runwayLength;

    asphaltFeatures.push({
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [[pt(-hw, -25), pt(hw, -25), pt(hw, len), pt(-hw, len), pt(-hw, -25)]]
      }
    });

    // Edge stripes
    markingFeatures.push(
      { type: 'Feature', geometry: { type: 'LineString', coordinates: [pt(-hw + 2.2, 0), pt(-hw + 2.2, len)] } },
      { type: 'Feature', geometry: { type: 'LineString', coordinates: [pt(hw - 2.2, 0), pt(hw - 2.2, len)] } }
    );

    // Piano-key threshold bars
    [-20, -14, -8, 8, 14, 20].forEach(rx => {
      markingFeatures.push({
        type: 'Feature',
        geometry: { type: 'LineString', coordinates: [pt(rx, 10), pt(rx, 46)] }
      });
    });

    // Aiming blocks
    [-12, 12].forEach(rx => {
      markingFeatures.push({
        type: 'Feature',
        geometry: { type: 'LineString', coordinates: [pt(rx, 280), pt(rx, 340)] }
      });
    });

    // Dashed centerline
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

function buildLandingGear(wingspan) {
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
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * sc, 0.42 * sc, 0.22 * sc, 10), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx * sc, -2.35 * sc, 0);
    nosePivot.add(tire);
  });
  group.add(nosePivot);

  const leftPivot = new THREE.Group();
  leftPivot.position.set(-3.4 * sc, 2.5 * sc, 1.4 * sc);
  const rightPivot = new THREE.Group();
  rightPivot.position.set(3.4 * sc, 2.5 * sc, 1.4 * sc);

  [leftPivot, rightPivot].forEach(pv => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * sc, 0.2 * sc, 2.7 * sc, 8), strutMat);
    strut.position.y = -1.35 * sc;
    pv.add(strut);
    [-0.38, 0.38].forEach(wx => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.58 * sc, 0.58 * sc, 0.3 * sc, 10), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx * sc, -2.45 * sc, 0);
      pv.add(tire);
    });
    group.add(pv);
  });

  return { group, nosePivot, leftPivot, rightPivot };
}

function buildContactShadow() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(0,0,0,0.62)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(38, 42), mat);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

async function fetchAndNormalizeGLB(key) {
  if (modelCache[key]) return modelCache[key];
  const spec = FLEET[key];
  const gltf = await gltfLoader.loadAsync(spec.glbUrl);
  const raw = gltf.scene;

  raw.traverse(obj => {
    if (obj.isMesh && obj.material && obj.material.roughness !== undefined) {
      obj.material.roughness = Math.min(obj.material.roughness, 0.45);
    }
  });

  const holder = new THREE.Group();
  raw.rotation.y = spec.yawOffset;
  holder.add(raw);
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
  // Shift so bottom of fuselage sits at y = 1.6m above gear tires (tires at y = 0)
  holder.position.set(-sc.x, -sb.min.y + 1.1, -sc.z);

  const wrapper = new THREE.Group();
  wrapper.add(holder);
  modelCache[key] = wrapper;
  return wrapper;
}

/**
 * Safe async aircraft loader: NEVER clears the current aircraft until the new GLB
 * is completely loaded & ready (prevents disappearing plane on slow/offline switch!).
 */
export async function loadAircraftModel(key) {
  if (!aircraftModelSlot) return;
  if (activeModelKey === key && aircraftModelSlot.children.length > 0) return;
  const reqId = ++loadRequestId;

  try {
    const cached = await fetchAndNormalizeGLB(key);
    if (reqId !== loadRequestId) return; // superseded by newer selection

    const spec = FLEET[key];
    const cloned = cached.clone();

    // Only swap AFTER new model is ready!
    while (aircraftModelSlot.children.length > 0) {
      aircraftModelSlot.remove(aircraftModelSlot.children[0]);
    }
    strobeLights = [];

    aircraftModelSlot.add(cloned);

    // Wingtip Nav & Strobe LEDs
    const halfSpan = spec.targetWingspan * 0.49;
    const redNav = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    redNav.position.set(-halfSpan, 3.6, 1.5);
    const grnNav = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    grnNav.position.set(halfSpan, 3.6, 1.5);
    const strobeL = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    strobeL.position.set(-halfSpan, 3.6, 1.8);
    const strobeR = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    strobeR.position.set(halfSpan, 3.6, 1.8);
    const beaconTop = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2222 }));
    beaconTop.position.set(0, 6.2, 0);

    aircraftModelSlot.add(redNav, grnNav, strobeL, strobeR, beaconTop);
    strobeLights.push(strobeL, strobeR, beaconTop);

    gearParts = buildLandingGear(spec.targetWingspan);
    aircraftModelSlot.add(gearParts.group);

    activeModelKey = key;
  } catch (err) {
    console.warn('[ButterLanding] Aircraft GLB switch skipped (keeping current model):', err);
  }
}

export function preloadAllAircraft() {
  ['b737', 'a320', 'b787'].forEach(k => {
    if (!modelCache[k]) fetchAndNormalizeGLB(k).catch(() => {});
  });
}

export function queryGroundElevation(lon, lat) {
  if (!map) return 0;
  try {
    const e = map.queryTerrainElevation([lon, lat], { exaggerated: true });
    if (typeof e === 'number' && Number.isFinite(e)) return Math.max(0, e);
  } catch (err) {}
  return 0;
}

export function applyWorldAtmosphere(weather) {
  const mc = document.getElementById('mapContainer');
  if (mc) {
    if (weather === 'sunset') mc.style.background = 'linear-gradient(to bottom, #1e3a5f 0%, #3d6b99 28%, #e5a97c 58%, #0c1424 100%)';
    else if (weather === 'day') mc.style.background = 'linear-gradient(to bottom, #0284c7 0%, #38bdf8 32%, #bae6fd 62%, #0c1424 100%)';
    else if (weather === 'night') mc.style.background = 'linear-gradient(to bottom, #020617 0%, #0f172a 45%, #1e293b 70%, #020617 100%)';
    else mc.style.background = 'linear-gradient(to bottom, #1e293b 0%, #475569 38%, #64748b 65%, #0f172a 100%)';
  }
  if (!map || !map.isStyleLoaded()) return;
  if (weather === 'sunset') {
    map.setSky({
      'sky-color': '#2b5876',
      'sky-horizon-blend': 0.55,
      'horizon-color': '#f5c396',
      'horizon-fog-blend': 0.5,
      'fog-color': '#d4b8a0',
      'fog-ground-blend': 0.35
    });
    map.setPaintProperty('satellite-layer', 'raster-brightness-max', 0.96);
    map.setPaintProperty('water-tint', 'fill-color', '#1b476e');
    if (dirLight) { dirLight.color.setHex(0xffe0b8); dirLight.intensity = 3.1; }
    if (hemiLight) { hemiLight.color.setHex(0xbae6fd); hemiLight.intensity = 1.3; }
  } else if (weather === 'day') {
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
    if (dirLight) { dirLight.color.setHex(0xffffff); dirLight.intensity = 3.3; }
    if (hemiLight) { hemiLight.color.setHex(0xe0f2fe); hemiLight.intensity = 1.4; }
  } else if (weather === 'night') {
    map.setSky({
      'sky-color': '#050918',
      'sky-horizon-blend': 0.5,
      'horizon-color': '#1e293b',
      'horizon-fog-blend': 0.6,
      'fog-color': '#0b1326',
      'fog-ground-blend': 0.45
    });
    map.setPaintProperty('satellite-layer', 'raster-brightness-max', 0.34);
    map.setPaintProperty('water-tint', 'fill-color', '#061124');
    if (dirLight) { dirLight.color.setHex(0x60a5fa); dirLight.intensity = 1.2; }
    if (hemiLight) { hemiLight.color.setHex(0x1e3a5f); hemiLight.intensity = 0.85; }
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
    if (dirLight) { dirLight.color.setHex(0x94a3b8); dirLight.intensity = 1.8; }
    if (hemiLight) { hemiLight.color.setHex(0x64748b); hemiLight.intensity = 1.0; }
  }
}

export function initWorld(state, onReady) {
  stateRef = state;
  const ap = AIRPORTS[state.map];
  const rwyGeo = buildRunwayGeoJSON();
  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

  map = new maplibregl.Map({
    container: 'mapContainer',
    interactive: false,
    attributionControl: false,
    maxPitch: 85,
    maxZoom: 22,
    antialias: true,
    pixelRatio: isTouch ? Math.min(window.devicePixelRatio || 1, 1.5) : Math.min(window.devicePixelRatio || 1, 2),
    center: [ap.cityLon, ap.cityLat],
    zoom: 15.2,
    pitch: 70,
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
        {
          id: 'water-tint',
          type: 'fill',
          source: 'openmaptiles',
          'source-layer': 'water',
          paint: { 'fill-color': '#18446b', 'fill-opacity': 0.45 }
        },
        {
          id: 'runway-asphalt-layer',
          type: 'fill',
          source: 'runwayAsphalt',
          paint: { 'fill-color': '#1d232a', 'fill-opacity': 0.95 }
        },
        {
          id: 'runway-markings-layer',
          type: 'line',
          source: 'runwayMarkings',
          paint: {
            'line-color': '#f8fafc',
            'line-width': ['interpolate', ['linear'], ['zoom'], 14, 1.2, 18, 3.2, 20, 6.2],
            'line-opacity': 0.92
          }
        },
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

  // SINGLE-SCENE 3D CUSTOM LAYER: Three.js rendered directly inside MapLibre's WebGL context!
  const aircraftCustomLayer = {
    id: 'aircraft-3d-layer',
    type: 'custom',
    renderingMode: '3d',

    onAdd(mapInstance, gl) {
      threeCamera = new THREE.Camera();
      threeScene = new THREE.Scene();

      hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x334155, 1.35);
      threeScene.add(hemiLight);

      dirLight = new THREE.DirectionalLight(0xffe4c4, 3.1);
      dirLight.position.set(120, 180, 100);
      threeScene.add(dirLight);

      aircraftRoot = new THREE.Group();
      aircraftModelSlot = new THREE.Group();
      aircraftRoot.add(aircraftModelSlot);
      threeScene.add(aircraftRoot);

      shadowMesh = buildContactShadow();
      threeScene.add(shadowMesh);

      threeRenderer = new THREE.WebGLRenderer({
        canvas: mapInstance.getCanvas(),
        context: gl,
        antialias: true
      });
      threeRenderer.autoClear = false;

      // Load initial aircraft immediately
      loadAircraftModel(stateRef.aircraft).then(() => {
        if (onReady) onReady();
        preloadAllAircraft();
      });
    },

    render(gl, args) {
      if (!stateRef || !threeRenderer || !aircraftRoot) return;

      const matrix = (Array.isArray(args) || ArrayBuffer.isView(args))
        ? args
        : args.defaultProjectionData.mainMatrix;

      const ap = AIRPORTS[stateRef.map];
      const isLobby = stateRef.phase === 'lobby';
      const renderLon = isLobby ? ap.cityLon : stateRef.lon;
      const renderLat = isLobby ? ap.cityLat : stateRef.lat;
      const renderAgl = isLobby ? 220 : Math.max(0, stateRef.aglM);
      const renderHdg = isLobby ? ap.cityHeadingDeg : stateRef.headingDeg;

      // Flat-plane altitude (no bumpy pre-2018 SRTM DEM hills across runways!)
      const merc = maplibregl.MercatorCoordinate.fromLngLat([renderLon, renderLat], 0);
      const scale = merc.meterInMercatorCoordinateUnits();
      const tz = (renderAgl + 0.6) * scale;

      // Hide exterior plane only in Cockpit camera mode (camMode === 1)
      aircraftRoot.visible = isLobby || (stateRef.camMode !== 1);
      aircraftRoot.position.set(0, 0, 0);
      aircraftRoot.rotation.set(
        isLobby ? 0.03 : stateRef.pitch,
        -THREE.MathUtils.degToRad(renderHdg),
        isLobby ? -0.12 : stateRef.roll,
        'YXZ'
      );

      // Ground contact shadow right below aircraft when close to runway (< 55m AGL)
      if (shadowMesh) {
        const showShadow = !isLobby && aircraftRoot.visible && renderAgl < 55;
        shadowMesh.visible = showShadow;
        if (showShadow) {
          shadowMesh.position.set(0, -renderAgl - 0.35, 0);
          shadowMesh.rotation.set(-Math.PI / 2, 0, THREE.MathUtils.degToRad(renderHdg));
          shadowMesh.material.opacity = Math.max(0, 1 - renderAgl / 55);
        }
      }

      // Animate retractable landing gear
      if (gearParts) {
        const t = isLobby ? 0 : stateRef.gearAnim;
        gearParts.group.visible = t > 0.02;
        gearParts.nosePivot.rotation.x = -(1 - t) * (Math.PI * 0.52);
        gearParts.leftPivot.rotation.z = (1 - t) * (Math.PI * 0.52);
        gearParts.rightPivot.rotation.z = -(1 - t) * (Math.PI * 0.52);
      }

      // Blink navigation strobes
      const blink = (Math.floor(performance.now() * 0.0022) % 2 === 0);
      strobeLights.forEach((s, i) => { s.visible = i === 2 ? !blink : blink; });

      const m = new THREE.Matrix4().fromArray(matrix);
      const l = new THREE.Matrix4()
        .makeTranslation(merc.x, merc.y, tz)
        .scale(new THREE.Vector3(scale, -scale, scale))
        .multiply(rotX90);

      threeCamera.projectionMatrix.copy(m).multiply(l);

      threeRenderer.resetState();
      threeRenderer.render(threeScene, threeCamera);
      map.triggerRepaint();
    }
  };

  map.on('style.load', () => {
    // 0.001 exaggeration keeps runways 100% laser-flat while enabling MapLibre's native atmospheric setSky!
    map.setTerrain({ source: 'terrainSource', exaggeration: 0.001 });
    applyWorldAtmosphere(stateRef.weather);
    map.addLayer(aircraftCustomLayer);
  });

  window.addEventListener('resize', () => {
    if (map) map.resize();
  });
}

/**
 * Exact Web Mercator trigonometry to keep the real-world 3D aircraft at a constant
 * MSFS chase distance (~85m) at EVERY altitude from 0 ft on the runway to 5,000 ft!
 */
export function syncWorldCamera(state, elapsedSec) {
  if (!map) return;

  // Lobby scenic rotating aerial showcase orbiting around the live 3D aircraft over Istanbul/SF!
  if (state.phase === 'lobby') {
    const ap = AIRPORTS[state.map];
    const bearing = (ap.cityHeadingDeg + 32 + elapsedSec * 9) % 360;
    const pitch = 74;
    const agl = 220;
    const pitchRad = THREE.MathUtils.degToRad(pitch);
    const aheadM = agl * Math.tan(pitchRad) + 8;
    const totalCamDistM = 95 + agl / Math.cos(pitchRad);

    const hPx = Math.max(480, window.innerHeight || 800);
    const camToScreenPx = hPx / (2 * Math.tan(THREE.MathUtils.degToRad(36.87) / 2));
    const cosLat = Math.cos(THREE.MathUtils.degToRad(ap.cityLat));
    const rawZoom = Math.log2((40075016.686 * cosLat) / (512 * (totalCamDistM / camToScreenPx)));

    const bRad = THREE.MathUtils.degToRad(bearing);
    const centerLat = ap.cityLat + (aheadM * Math.cos(bRad)) / 111320;
    const centerLon = ap.cityLon + (aheadM * Math.sin(bRad)) / (111320 * cosLat);

    map.jumpTo({
      center: [centerLon, centerLat],
      zoom: Math.max(13, Math.min(18.5, rawZoom)),
      pitch,
      bearing
    });
    return;
  }

  let bearing = (state.headingDeg + state.camOrbitYawDeg + 360) % 360;
  let pitch = 77;
  let chaseDistM = state.camChaseDist;

  if (state.camMode === 0) {
    // Follow + 360° touch/mouse orbit (steady pitch keeps chase camera locked behind tail even in steep climb!)
    pitch = Math.max(18, Math.min(76, 74 - state.camOrbitPitchDeg));
  } else if (state.camMode === 1) {
    // Cockpit view
    bearing = state.headingDeg;
    pitch = Math.max(25, Math.min(84, 81 + THREE.MathUtils.radToDeg(state.pitch) * 0.8));
    chaseDistM = 12;
  } else if (state.camMode === 2) {
    // Wing view
    bearing = (state.headingDeg + 58) % 360;
    pitch = 75;
    chaseDistM = 62;
  } else if (state.camMode === 3) {
    // Tower view
    bearing = (state.headingDeg + 135) % 360;
    pitch = 70;
    chaseDistM = 140;
  } else if (state.camMode === 4) {
    // Auto Cinematic 360° Orbit
    bearing = (state.headingDeg + elapsedSec * 18) % 360;
    pitch = 72;
    chaseDistM = 95;
  } else if (state.camMode === 5) {
    // Flyby front-quarter
    bearing = (state.headingDeg + 180) % 360;
    pitch = 76;
    chaseDistM = 85;
  } else {
    // Top-Down Satellite Overview
    pitch = 0;
    chaseDistM = 220;
  }

  // Exact ray intersection with ground so camera sits `chaseDistM` behind the plane at `aglM`!
  const pitchRad = THREE.MathUtils.degToRad(pitch);
  const cosP = Math.max(0.14, Math.cos(pitchRad));
  const tanP = Math.min(6.0, Math.tan(pitchRad));
  const agl = Math.max(0, state.aglM);

  const aheadM = pitch < 5 ? 0 : (agl * tanP + (state.camMode === 1 ? 30 : 12));
  const totalCamDistM = chaseDistM + agl / cosP;

  // Convert camera-to-ground distance `totalCamDistM` to exact MapLibre Web Mercator zoom
  const hPx = Math.max(480, window.innerHeight || 800);
  const fovRad = THREE.MathUtils.degToRad(36.87);
  const camToScreenPx = hPx / (2 * Math.tan(fovRad / 2));
  const cosLat = Math.cos(THREE.MathUtils.degToRad(state.lat));
  const metersPerPixel = totalCamDistM / camToScreenPx;
  const rawZoom = Math.log2((40075016.686 * cosLat) / (512 * metersPerPixel));
  const mapZoom = Math.max(12.2, Math.min(20.6, rawZoom));

  const bRad = THREE.MathUtils.degToRad(bearing);
  const centerLat = state.lat + (aheadM * Math.cos(bRad)) / 111320;
  const centerLon = state.lon + (aheadM * Math.sin(bRad)) / (111320 * cosLat);

  map.jumpTo({
    center: [centerLon, centerLat],
    zoom: mapZoom,
    bearing,
    pitch
  });
}
