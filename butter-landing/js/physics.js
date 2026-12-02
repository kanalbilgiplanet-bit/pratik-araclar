/* ============================================================================
 * BUTTER LANDING — Realistic Flight, Ground Roll & ILS CAT III Autopilot Physics
 * ============================================================================ */

import * as THREE from 'three';
import { AIRPORTS, FLEET, I18N } from './config.js';
import { playCrashSound, playHydraulicServo, playTireScreech, silenceEngine, speakCallout, transmitAtc, updateEngineAudio } from './audio.js';

export function syncLatLonFromLocal(state) {
  const hRad = THREE.MathUtils.degToRad(state.anchorHeadingDeg);
  const fwdM = -state.localZ;
  const rightM = state.localX;
  const northM = fwdM * Math.cos(hRad) - rightM * Math.sin(hRad);
  const eastM = fwdM * Math.sin(hRad) + rightM * Math.cos(hRad);
  const cosLat = Math.cos(THREE.MathUtils.degToRad(state.anchorLat));

  state.lat = state.anchorLat + northM / 111320;
  state.lon = state.anchorLon + eastM / (111320 * cosLat);
  state.headingDeg = (state.anchorHeadingDeg - THREE.MathUtils.radToDeg(state.yaw) + 720) % 360;
}

export function resetFlightState(state) {
  const ap = AIRPORTS[state.map];
  const fl = FLEET[state.aircraft];

  if (state.startMode === 'free') {
    state.anchorLat = ap.cityLat;
    state.anchorLon = ap.cityLon;
    state.anchorHeadingDeg = ap.cityHeadingDeg;
    state.localX = 0;
    state.localZ = 0;
    state.aglM = 230;
    state.speed = fl.approachSpeed * 1.25;
    state.throttle = 0.72;
    state.gearDown = false;
    state.flapsFull = false;
    state.onGround = false;
    state.pitch = 0;
    state.velY = 0;
  } else if (state.startMode === 'runway') {
    state.anchorLat = ap.lat;
    state.anchorLon = ap.lon;
    state.anchorHeadingDeg = ap.headingDeg;
    state.localX = 0;
    state.localZ = -48; // Right on threshold asphalt
    state.aglM = 0;
    state.speed = 0;
    state.throttle = 0;
    state.gearDown = true;
    state.flapsFull = true;
    state.onGround = true;
    state.pitch = 0;
    state.velY = 0;
  } else {
    // Butter Landing Approach lined up with real satellite + vector runway
    state.anchorLat = ap.lat;
    state.anchorLon = ap.lon;
    state.anchorHeadingDeg = ap.headingDeg;
    state.localX = 0;
    state.localZ = 1650;
    state.aglM = 112;
    state.speed = fl.approachSpeed;
    state.throttle = 0.62;
    state.gearDown = true;
    state.flapsFull = true;
    state.onGround = false;
    state.pitch = -0.03;
    state.velY = -2.2;
  }

  state.roll = 0;
  state.yaw = 0;
  state.pitchVel = 0;
  state.rollVel = 0;
  state.yawVel = 0;
  state.engineN1 = state.throttle;
  state.gearAnim = state.gearDown ? 1.0 : 0.0;
  state.autoApproach = false;
  state.rolloutTimer = 0;
  state.liftoffGrace = 0;
  state.lastCalloutAlt = 999;
  state.atcClimbSent = false;
  state.camOrbitYawDeg = 0;
  state.camOrbitPitchDeg = 0;
  state.camChaseDist = window.innerWidth < 640 ? 112 : 86;

  if (!state.isDaily) {
    const wMult = state.weather === 'storm' ? 2.1 : (state.weather === 'night' ? 1.2 : 1.0);
    state.crosswind = Math.round((ap.baseWind + Math.random() * 5) * wMult) * (Math.random() > 0.5 ? 1 : -1);
  }

  syncLatLonFromLocal(state);
}

function checkGpws(state) {
  if (state.startMode === 'free' || state.onGround) return;
  const aglFt = state.aglM * 3.28084;
  const thresholds = [50, 40, 30, 20, 10];
  for (const t of thresholds) {
    if (state.lastCalloutAlt > t && aglFt <= t) {
      state.lastCalloutAlt = t;
      speakCallout(t === 20 ? 'Twenty, retard!' : String(t), state.muted);
      break;
    }
  }
}

export function stepPhysics(state, input, dt, elapsedSec, callbacks) {
  const fl = FLEET[state.aircraft];
  const ap = AIRPORTS[state.map];

  // Animate retractable landing gear
  const gearTarget = state.gearDown ? 1.0 : 0.0;
  state.gearAnim += Math.sign(gearTarget - state.gearAnim) * Math.min(Math.abs(gearTarget - state.gearAnim), dt * 0.65);

  if (state.phase === 'flying') {
    // Keyboard throttle adjustments
    if (input.thrUp) state.throttle = Math.min(1, state.throttle + 0.55 * dt);
    if (input.thrDown) state.throttle = Math.max(0, state.throttle - 0.55 * dt);

    // Turbine spool-up inertia
    const spoolRate = state.throttle > state.engineN1 ? 0.30 : 0.38;
    state.engineN1 += Math.sign(state.throttle - state.engineN1) * Math.min(Math.abs(state.throttle - state.engineN1), spoolRate * dt);

    const pitchIn = Math.max(-1, Math.min(1, input.pitch));
    const rollIn = Math.max(-1, Math.min(1, input.roll));
    const yawIn = Math.max(-1, Math.min(1, input.yaw));

    if (state.onGround) {
      const massAccel = state.aircraft === 'b787' ? 6.2 : 7.4;
      const rollingDrag = state.speed * 0.014;
      const brakeDrag = state.throttle < 0.05 ? 6.5 : 0;
      const accel = Math.pow(state.engineN1, 1.2) * massAccel - rollingDrag - brakeDrag;
      state.speed = Math.max(0, Math.min(fl.maxSpeed, state.speed + accel * dt));

      state.yaw += (yawIn * 0.45 + rollIn * 0.22) * dt;
      if (state.assist && Math.abs(yawIn) < 0.05 && Math.abs(rollIn) < 0.05) {
        state.yaw = THREE.MathUtils.lerp(state.yaw, 0, 2.8 * dt);
        state.localX = THREE.MathUtils.lerp(state.localX, 0, 1.8 * dt);
      }
      state.roll = THREE.MathUtils.lerp(state.roll, 0, 6 * dt);

      const liftAuth = Math.max(0, Math.min(1, (state.speed - 52) / 14));
      if (liftAuth > 0.1 && pitchIn > 0.05) {
        state.pitchVel += (pitchIn * 0.42 * liftAuth - state.pitchVel) * Math.min(1, 4.0 * dt);
      } else {
        state.pitchVel += (0 - state.pitchVel) * Math.min(1, 4.5 * dt);
      }
      state.pitch = Math.max(0, Math.min(0.26, state.pitch + state.pitchVel * dt));

      // Clean liftoff with positive climb velocity & 2s grace period (NEVER crashes on frame 1!)
      if (state.pitch > 0.06 && state.speed > 56) {
        state.onGround = false;
        state.aglM = 1.6;
        state.velY = Math.max(4.5, Math.sin(state.pitch) * state.speed);
        state.liftoffGrace = 2.0;
      } else if (pitchIn <= 0.05) {
        state.pitch = THREE.MathUtils.lerp(state.pitch, 0, 3.0 * dt);
      }

      const fwd = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(0, state.yaw, 0, 'YXZ'));
      state.localX += fwd.x * state.speed * dt;
      state.localZ += fwd.z * state.speed * dt;
      if (state.onGround) {
        state.aglM = 0;
        state.velY = 0;
      }
    } else {
      if (state.liftoffGrace > 0) state.liftoffGrace = Math.max(0, state.liftoffGrace - dt);
      // ILS CAT III Auto-Approach (İNİŞE GEÇ)
      if (state.autoApproach && state.startMode !== 'free') {
        const onFinalCone = state.localZ > -150 && Math.abs(state.localX) < 1200;
        let desiredYaw = 0;
        let distToRwy = Math.max(0, state.localZ + 180);

        if (onFinalCone) {
          const effW = state.crosswind + (state.weather === 'storm' ? state.windGust * 1.6 : state.windGust * 0.4);
          const crabYaw = Math.atan2(effW * 0.14, Math.max(40, state.speed));
          desiredYaw = Math.max(-0.48, Math.min(0.48, state.localX * 0.0028)) + crabYaw;
        } else {
          const dx = -state.localX;
          const dz = 1650 - state.localZ;
          desiredYaw = Math.atan2(-dx, -dz);
          distToRwy = Math.hypot(dx, dz) + 1650;
        }

        let yawErr = desiredYaw - state.yaw;
        while (yawErr > Math.PI) yawErr -= Math.PI * 2;
        while (yawErr < -Math.PI) yawErr += Math.PI * 2;

        const inFlare = onFinalCone && state.localZ < 120 && state.aglM < 15;
        if (inFlare) {
          state.throttle = THREE.MathUtils.lerp(state.throttle, 0.12, 2.5 * dt);
        } else {
          const targetSpd = distToRwy > 900 ? fl.approachSpeed * 1.05 : fl.approachSpeed * 0.98;
          state.throttle = Math.max(0.42, Math.min(0.95, state.throttle + (targetSpd - state.speed) * 0.03 * dt));
        }

        if (!state.flapsFull && distToRwy < 3800) {
          state.flapsFull = true;
          callbacks.onSystemsChange();
        }
        if (!state.gearDown && distToRwy < 3200) {
          state.gearDown = true;
          playHydraulicServo(state.muted);
          callbacks.onSystemsChange();
        }

        if (Math.abs(rollIn) < 0.05) {
          state.roll = THREE.MathUtils.lerp(state.roll, Math.max(-0.36, Math.min(0.36, yawErr * 1.8)), 3.2 * dt);
          if (onFinalCone && Math.abs(state.localX) < 120) {
            state.yaw = THREE.MathUtils.lerp(state.yaw, desiredYaw, 2.2 * dt);
            state.localX = THREE.MathUtils.lerp(state.localX, 0, 0.45 * dt);
          }
        }
        if (Math.abs(pitchIn) < 0.05) {
          const idealAlt = onFinalCone
            ? Math.max(0, Math.min(340, (state.localZ + 180) * 0.062))
            : Math.max(140, Math.min(340, distToRwy * 0.068));
          const targetPitch = inFlare ? 0.042 : Math.max(-0.09, Math.min(0.11, (idealAlt - state.aglM) * 0.0028 - 0.014));
          state.pitch = THREE.MathUtils.lerp(state.pitch, targetPitch, 2.4 * dt);
        }
      }

      // Airborne Aerodynamics with Heavy-Jet Angular Inertia
      const inertiaResp = state.aircraft === 'b787' ? 2.6 : 3.4;
      state.pitchVel += (pitchIn * fl.pitchRate * 0.72 - state.pitchVel) * Math.min(1, inertiaResp * dt);
      state.rollVel += (rollIn * fl.rollRate * 0.82 - state.rollVel) * Math.min(1, (inertiaResp + 0.8) * dt);
      state.yawVel += (yawIn * fl.yawRate - state.yawVel) * Math.min(1, 3.5 * dt);

      state.pitch = Math.max(-0.50, Math.min(0.50, state.pitch + state.pitchVel * dt));
      state.roll = Math.max(-1.0, Math.min(1.0, state.roll + state.rollVel * dt));
      state.yaw += state.yawVel * dt + Math.sin(state.roll) * 0.55 * dt;

      if (state.assist && !state.autoApproach) {
        if (Math.abs(rollIn) < 0.05) state.roll *= Math.pow(0.24, dt);
        if (Math.abs(pitchIn) < 0.05) state.pitch = THREE.MathUtils.lerp(state.pitch, state.startMode === 'free' ? 0 : -0.01, 0.35 * dt);
      }

      const targetSpd = fl.minSpeed * 0.68 + state.engineN1 * (fl.maxSpeed - fl.minSpeed * 0.68);
      const drag = 1.0 + (state.flapsFull ? 0.14 : 0) + (state.gearDown ? 0.08 : 0);
      state.speed += ((targetSpd / drag) - state.speed) * (fl.accel * (state.aircraft === 'b787' ? 0.015 : 0.02)) * dt - Math.sin(state.pitch) * 15.0 * dt;
      state.speed = Math.max(36, Math.min(fl.maxSpeed, state.speed));

      const euler = new THREE.Euler(state.pitch, state.yaw, state.roll, 'YXZ');
      const vel = new THREE.Vector3(0, 0, -1).applyEuler(euler).multiplyScalar(state.speed);
      const stallRatio = Math.max(0, 1 - (state.speed / fl.minSpeed));
      vel.y += (state.flapsFull ? -1.0 : -0.55) - stallRatio * 12.0;

      state.windGust = Math.sin(elapsedSec * 0.85) * 3.0 + Math.cos(elapsedSec * 1.9) * 1.5;
      const windDrift = (state.crosswind + (state.weather === 'storm' ? state.windGust * 1.6 : state.windGust * 0.4)) * 0.12;

      state.localX += (vel.x + windDrift) * dt;
      state.localZ += vel.z * dt;
      state.aglM += vel.y * dt;
      state.velY = vel.y;

      checkGpws(state);

      const aglFt = Math.max(0, state.aglM * 3.28084);
      if (!state.atcClimbSent && state.startMode === 'runway' && aglFt > 85) {
        state.atcClimbSent = true;
        transmitAtc(I18N[state.lang].atcMsgs.airborne(), state.lang, state.map, state.muted);
      }

      // Ground / Runway Touchdown Detection (ONLY when descending & outside liftoff grace!)
      if (state.aglM <= 0.35 && state.velY < -0.3 && state.liftoffGrace <= 0) {
        if (state.startMode === 'free') {
          state.aglM = 38;
          state.pitch = Math.max(0.05, state.pitch);
        } else {
          const overRwyX = Math.abs(state.localX) <= (ap.runwayWidth / 2 + 12);
          const overRwyZ = state.localZ <= 60 && state.localZ >= -(ap.runwayLength + 50);
          if (overRwyX && overRwyZ) {
            handleTouchdown(state, callbacks);
          } else {
            handleCrash(state, I18N[state.lang].crashReasons.offRunway, callbacks);
          }
        }
      } else if (state.aglM < 0.4 && state.liftoffGrace > 0) {
        state.aglM = Math.max(0.5, state.aglM);
      }
    }

    if (state.phase === 'flying') {
      updateEngineAudio(state.engineN1, state.speed, state.muted);
    }
  } else if (state.phase === 'rollout') {
    state.rolloutTimer += dt;
    state.pitch = THREE.MathUtils.lerp(state.pitch, 0, 4.5 * dt);
    state.roll = THREE.MathUtils.lerp(state.roll, 0, 5.0 * dt);
    state.yaw = THREE.MathUtils.lerp(state.yaw, 0, 4.0 * dt);
    state.speed = Math.max(0, state.speed - 28 * dt);
    state.localZ -= state.speed * dt;
    state.localX = THREE.MathUtils.lerp(state.localX, 0, 1.2 * dt);
    state.aglM = 0;
    state.velY = 0;
    if (state.rolloutTimer >= 1.5 || state.speed <= 2) {
      state.phase = 'ended';
      callbacks.onFlightEnd();
    }
  }

  syncLatLonFromLocal(state);
}

function handleTouchdown(state, callbacks) {
  const fpm = Math.round(Math.abs(Math.min(0, state.velY)) * 196.85);
  const gForce = +(1.0 + Math.abs(Math.min(0, state.velY)) * 0.14).toFixed(2);
  const centerErr = +Math.abs(state.localX).toFixed(1);
  const bankDeg = Math.abs(THREE.MathUtils.radToDeg(state.roll));

  if (!state.gearDown || bankDeg > 22 || fpm > 650) {
    const cr = I18N[state.lang].crashReasons;
    handleCrash(state, !state.gearDown ? cr.gearUp : (fpm > 650 ? `${fpm} FPM (${cr.hardImpact})` : cr.wingStrike), callbacks);
    return;
  }

  playTireScreech(Math.min(1, fpm / 340), state.muted);

  const fpmScore = Math.max(0, 100 - Math.max(0, fpm - 22) * 0.17);
  const centerPen = Math.min(20, centerErr * 0.95);
  const bonus = (state.weather === 'storm' ? 6 : (state.weather === 'night' ? 3 : 0)) + (state.assist ? 0 : 4);
  const totalScore = Math.round(Math.max(10, Math.min(100, fpmScore - centerPen + bonus)));
  const rankKey = fpm <= 58 ? 'butter' : (fpm <= 125 ? 'smooth' : (fpm <= 220 ? 'firm' : (fpm <= 380 ? 'hard' : 'ryanair')));

  state.touchdownFpm = fpm;
  state.touchdownG = gForce;
  state.touchdownCenterErr = centerErr;
  state.touchdownScore = totalScore;
  state.touchdownRankKey = rankKey;

  if (rankKey === 'butter') {
    speakCallout('Butter!', state.muted);
    callbacks.onHudAlert(`🧈 PURE BUTTER! -${fpm} FPM`, 'bg-amber-400 text-slate-950');
  } else if (rankKey === 'ryanair') {
    callbacks.onHudAlert(`💀 RYANAIR CERTIFIED! -${fpm} FPM`, 'bg-red-500 text-white');
  }

  transmitAtc(I18N[state.lang].atcMsgs.landed(totalScore), state.lang, state.map, state.muted);
  state.phase = 'rollout';
  state.rolloutTimer = 0;
  state.aglM = 0;

  callbacks.onTouchdownSaved();
}

function handleCrash(state, reason, callbacks) {
  state.phase = 'ended';
  state.touchdownFpm = Math.round(Math.abs(state.velY) * 196.85);
  state.touchdownG = +(1.0 + Math.abs(state.velY) * 0.25).toFixed(2);
  state.touchdownCenterErr = +Math.abs(state.localX).toFixed(1);
  state.touchdownScore = 0;
  state.touchdownRankKey = 'crash';
  playCrashSound(state.muted);
  silenceEngine();
  callbacks.onFlightEnd(reason);
}
