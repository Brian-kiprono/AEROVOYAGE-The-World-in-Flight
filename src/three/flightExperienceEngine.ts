import * as THREE from 'three';
import { buildProceduralAircraft } from './aircraftBuilder';
import { LIVERY_SCHEMES } from '../data/aircraft';
import { afterDraw, createStudioRenderer, disposeObject3D, QualityPreference } from './webglUtils';

export type FlightCameraView =
  | 'tracking'
  | 'front'
  | 'side'
  | 'wing'
  | 'window'
  | 'cockpit'
  | 'aerial';

export type WeatherAtmosphere = 'daylight' | 'sunset' | 'twilight' | 'overcast';

export interface FlightStageDefinition {
  index: number;
  id: string;
  title: string;
  phase: string;
  description: string;
  targetAltFt: number;
  targetSpeedKts: number;
  throttle: number;
  gear: number; // 0..1
  pitchRad: number;
  bankRad: number;
  durationSec: number;
}

export const FLIGHT_STAGES: FlightStageDefinition[] = [
  {
    index: 0,
    id: 'airport-prep',
    title: '01. Airport Preparation',
    phase: 'Gate Stand A4',
    description: 'External ground power connected while flight deck crews verify route waypoints and fuel balance.',
    targetAltFt: 0,
    targetSpeedKts: 0,
    throttle: 0.05,
    gear: 1,
    pitchRad: 0,
    bankRad: 0,
    durationSec: 5
  },
  {
    index: 1,
    id: 'boarding',
    title: '02. Aircraft Boarding',
    phase: 'Jetbridge Connected',
    description: 'Passengers step aboard through Door 1L & 2L as cabin lighting welcomes travelers to their seats.',
    targetAltFt: 0,
    targetSpeedKts: 0,
    throttle: 0.06,
    gear: 1,
    pitchRad: 0,
    bankRad: 0,
    durationSec: 5
  },
  {
    index: 2,
    id: 'cabin-prep',
    title: '03. Cabin Preparation',
    phase: 'Doors Armed',
    description: 'Cabin doors seal, safety briefing concludes, and anti-collision beacons illuminate prior to pushback.',
    targetAltFt: 0,
    targetSpeedKts: 0,
    throttle: 0.12,
    gear: 1,
    pitchRad: 0,
    bankRad: 0,
    durationSec: 5
  },
  {
    index: 3,
    id: 'pushback',
    title: '04. Pushback',
    phase: 'Apron Clear',
    description: 'Aircraft pushes clear of the terminal gate onto the apron while twin high-bypass turbofans spool cleanly.',
    targetAltFt: 0,
    targetSpeedKts: 6,
    throttle: 0.24,
    gear: 1,
    pitchRad: 0,
    bankRad: 0,
    durationSec: 6
  },
  {
    index: 4,
    id: 'taxiing',
    title: '05. Taxiing',
    phase: 'Runway 27L Hold',
    description: 'Rolling steadily along illuminated taxiway centerlines toward the active departure runway threshold.',
    targetAltFt: 0,
    targetSpeedKts: 22,
    throttle: 0.32,
    gear: 1,
    pitchRad: 0,
    bankRad: -0.02,
    durationSec: 6
  },
  {
    index: 5,
    id: 'takeoff',
    title: '06. Takeoff',
    phase: 'V1 · Rotate',
    description: 'Full takeoff thrust accelerates down the centerline before smooth rotation lifts the nose skyward.',
    targetAltFt: 1800,
    targetSpeedKts: 175,
    throttle: 1.0,
    gear: 1,
    pitchRad: 0.22,
    bankRad: 0,
    durationSec: 8
  },
  {
    index: 6,
    id: 'climbing',
    title: '07. Climbing',
    phase: 'Positive Climb · Gear Up',
    description: 'Landing gear retracts smoothly into the belly bay as the airframe banks gracefully through coastal clouds.',
    targetAltFt: 19500,
    targetSpeedKts: 325,
    throttle: 0.88,
    gear: 0,
    pitchRad: 0.14,
    bankRad: 0.16,
    durationSec: 8
  },
  {
    index: 7,
    id: 'cruising',
    title: '08. Cruising',
    phase: 'FL380 · Mach 0.85',
    description: 'Level high-altitude flight at 38,000 feet above a sunlit ocean of sculpted cloud strata.',
    targetAltFt: 38000,
    targetSpeedKts: 486,
    throttle: 0.74,
    gear: 0,
    pitchRad: 0.02,
    bankRad: 0.04,
    durationSec: 9
  },
  {
    index: 8,
    id: 'descent',
    title: '09. Descent',
    phase: 'Top of Descent',
    description: 'Engines throttle back as the aircraft descends smoothly through atmospheric layers toward approach.',
    targetAltFt: 6500,
    targetSpeedKts: 245,
    throttle: 0.36,
    gear: 0,
    pitchRad: -0.08,
    bankRad: -0.1,
    durationSec: 7
  },
  {
    index: 9,
    id: 'landing',
    title: '10. Landing',
    phase: 'Final Approach · Gear Down',
    description: 'Undercarriage locks down, approach lights align ahead, and nose flares smoothly onto the touchdown zone.',
    targetAltFt: 120,
    targetSpeedKts: 142,
    throttle: 0.42,
    gear: 1,
    pitchRad: 0.06,
    bankRad: 0,
    durationSec: 8
  },
  {
    index: 10,
    id: 'arrival',
    title: '11. Arrival',
    phase: 'Arrival Stand',
    description: 'Thrust reverses settle to idle as the aircraft rolls calmly onto the arrival gate stand.',
    targetAltFt: 0,
    targetSpeedKts: 12,
    throttle: 0.1,
    gear: 1,
    pitchRad: 0,
    bankRad: 0,
    durationSec: 6
  }
];

export interface FlightTelemetry {
  altitudeFt: number;
  airspeedKts: number;
  throttlePct: number;
  stageIndex: number;
}

export interface FlightExperienceController {
  setPlaying: (playing: boolean) => void;
  setStage: (index: number) => void;
  setCameraView: (view: FlightCameraView) => void;
  setWeather: (weather: WeatherAtmosphere) => void;
  restart: () => void;
  dispose: () => void;
}

function createRunwayTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(0.5, 0.5);

  ctx.fillStyle = '#1e2430';
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle asphalt grain
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(Math.random() * 512, Math.random() * 1024, 2, 3);
  }

  // Side edge stripes
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(28, 0, 12, 1024);
  ctx.fillRect(472, 0, 12, 1024);

  // Dashed centerline
  for (let y = 20; y < 1024; y += 110) {
    ctx.fillRect(248, y, 16, 62);
  }

  // Threshold piano keys near bottom
  for (let x = 58; x < 454; x += 48) {
    ctx.fillRect(x, 890, 24, 96);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 14);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function mountFlightExperienceScene(
  container: HTMLElement,
  options: {
    quality: QualityPreference;
    onTelemetry: (telemetry: FlightTelemetry) => void;
    onStageChange: (stageIndex: number) => void;
  }
): FlightExperienceController {
  const { renderer, isSoftwareGl, maxAnisotropy, applyEnvironment } = createStudioRenderer(
    container,
    options.quality
  );

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d213d);
  scene.fog = new THREE.FogExp2(0x0d213d, 0.006);

  const envTex = applyEnvironment(scene);

  const camera = new THREE.PerspectiveCamera(
    46,
    (container.clientWidth || 1) / (container.clientHeight || 1),
    0.1,
    500
  );

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfef3c7, 2.4);
  sunLight.position.set(30, 35, 20);
  sunLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 22;
    sunLight.shadow.camera.top = 22;
    sunLight.shadow.camera.bottom = -22;
  }
  scene.add(sunLight);

  // Sky Sphere
  const skyGeo = new THREE.SphereGeometry(260, 24, 16);
  const skyMat = new THREE.MeshBasicMaterial({ color: 0x0d213d, side: THREE.BackSide, fog: false });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  // Ground & Runway Environment Group (scrolls along -Z as speed increases)
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const terrainGeo = new THREE.PlaneGeometry(420, 420);
  terrainGeo.rotateX(-Math.PI / 2);
  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0x0f1b2d,
    roughness: 0.92,
    metalness: 0.05
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.position.y = -2.46;
  terrain.receiveShadow = true;
  worldGroup.add(terrain);

  const runwayTex = createRunwayTexture(maxAnisotropy);
  const runwayGeo = new THREE.PlaneGeometry(18, 360);
  runwayGeo.rotateX(-Math.PI / 2);
  const runwayMat = new THREE.MeshStandardMaterial({
    map: runwayTex,
    roughness: 0.72,
    metalness: 0.1
  });
  const runway = new THREE.Mesh(runwayGeo, runwayMat);
  runway.position.set(0, -2.42, 0);
  runway.receiveShadow = true;
  worldGroup.add(runway);

  // Runway Edge Lights (InstancedMesh)
  const edgeCount = 72;
  const lightGeo = new THREE.SphereGeometry(0.14, 8, 8);
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  const edgeLights = new THREE.InstancedMesh(lightGeo, lightMat, edgeCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < edgeCount; i++) {
    const side = i % 2 === 0 ? -9.3 : 9.3;
    const z = -170 + Math.floor(i / 2) * 9.8;
    dummy.position.set(side, -2.32, z);
    dummy.updateMatrix();
    edgeLights.setMatrixAt(i, dummy.matrix);
  }
  edgeLights.instanceMatrix.needsUpdate = true;
  edgeLights.computeBoundingSphere();
  worldGroup.add(edgeLights);

  // Stylized Airport Terminal Concourse & Control Tower beside Stand
  const terminalGroup = new THREE.Group();
  const termMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.4 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.1, emissive: 0x0c4a6e, emissiveIntensity: 0.55 });

  const concourse = new THREE.Mesh(new THREE.BoxGeometry(16, 6.5, 46), termMat);
  concourse.position.set(-22, 0.8, -8);
  const concourseGlass = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.8, 44), glassMat);
  concourseGlass.position.set(-13.9, 1.2, -8);
  const jetbridge = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.6, 1.8), termMat);
  jetbridge.position.set(-9.2, 0.6, 4.5);
  const towerShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 18, 12), termMat);
  towerShaft.position.set(-26, 6.5, -32);
  const towerCab = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.8, 2.5, 12), glassMat);
  towerCab.position.set(-26, 16.5, -32);
  terminalGroup.add(concourse, concourseGlass, jetbridge, towerShaft, towerCab);
  worldGroup.add(terminalGroup);

  // Volumetric-style Instanced Clouds
  const cloudCount = isSoftwareGl || options.quality === 'reduced' ? 20 : 32;
  const cloudGeo = new THREE.IcosahedronGeometry(1, 1);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.96,
    metalness: 0,
    transparent: true,
    opacity: 0.85
  });
  const clouds = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudCount);
  clouds.frustumCulled = false;

  const cloudItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number }[] = [];
  for (let i = 0; i < cloudCount; i++) {
    const item = {
      x: (Math.random() - 0.5) * 160,
      y: 16 + Math.random() * 24,
      z: (Math.random() - 0.5) * 200,
      sx: 5 + Math.random() * 10,
      sy: 1.4 + Math.random() * 2.4,
      sz: 5 + Math.random() * 10
    };
    cloudItems.push(item);
    dummy.position.set(item.x, item.y, item.z);
    dummy.scale.set(item.sx, item.sy, item.sz);
    dummy.updateMatrix();
    clouds.setMatrixAt(i, dummy.matrix);
  }
  clouds.instanceMatrix.needsUpdate = true;
  scene.add(clouds);

  // Aircraft
  const aircraft = buildProceduralAircraft(LIVERY_SCHEMES[0], maxAnisotropy, 'widebody');
  scene.add(aircraft.group);

  // State
  let stageIdx = 0;
  let stageElapsed = 0;
  let isPlaying = true;
  let cameraView: FlightCameraView = 'tracking';

  let smoothAlt = 0;
  let smoothSpeed = 0;
  let smoothThrottle = 0.05;
  let smoothGear = 1;
  let smoothPitch = 0;
  let smoothBank = 0;
  let groundScroll = 0;
  let lastTelemetryEmit = 0;

  const _camPos = new THREE.Vector3(16, 4.5, -14);
  const _camLook = new THREE.Vector3(0, 0.5, 2);
  const _desiredPos = new THREE.Vector3();
  const _desiredLook = new THREE.Vector3();

  const onResize = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  const onContextLost = (e: Event) => e.preventDefault();
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);

  if (!isSoftwareGl) renderer.compile(scene, camera);

  const clock = new THREE.Clock();
  let frameId = 0;
  let disposed = false;

  const tick = () => {
    if (disposed || document.hidden) return;
    const delta = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.getElapsedTime();

    const currentStage = FLIGHT_STAGES[stageIdx];
    if (isPlaying) {
      stageElapsed += delta;
      if (stageElapsed >= currentStage.durationSec) {
        stageElapsed = 0;
        if (stageIdx < FLIGHT_STAGES.length - 1) {
          stageIdx += 1;
          options.onStageChange(stageIdx);
        } else {
          isPlaying = false;
        }
      }
    }

    const st = FLIGHT_STAGES[stageIdx];
    smoothAlt = THREE.MathUtils.damp(smoothAlt, st.targetAltFt, 1.4, delta);
    smoothSpeed = THREE.MathUtils.damp(smoothSpeed, st.targetSpeedKts, 1.6, delta);
    smoothThrottle = THREE.MathUtils.damp(smoothThrottle, st.throttle, 2.2, delta);
    smoothGear = THREE.MathUtils.damp(smoothGear, st.gear, 2.4, delta);
    smoothPitch = THREE.MathUtils.damp(smoothPitch, st.pitchRad, 2.0, delta);
    smoothBank = THREE.MathUtils.damp(smoothBank, st.bankRad, 1.8, delta);

    // Visual altitude height separation from ground
    const altVisualY = Math.min(smoothAlt / 450, 48);
    worldGroup.position.y = -altVisualY;
    const groundOpacity = THREE.MathUtils.clamp(1 - smoothAlt / 18000, 0, 1);
    worldGroup.visible = groundOpacity > 0.02;

    // Scroll runway & clouds proportional to speed
    const worldSpeed = (smoothSpeed / 480) * 68;
    groundScroll = (groundScroll + worldSpeed * delta) % 36;
    runwayTex.offset.y = -groundScroll / 36;

    // Terminal slides back during pushback/taxi/takeoff
    if (stageIdx <= 2) {
      terminalGroup.position.z = 0;
      jetbridge.visible = stageIdx <= 1;
    } else if (stageIdx === 3) {
      jetbridge.visible = false;
      terminalGroup.position.z = THREE.MathUtils.damp(terminalGroup.position.z, -24, 1.5, delta);
    } else if (stageIdx === 10) {
      jetbridge.visible = true;
      terminalGroup.position.z = THREE.MathUtils.damp(terminalGroup.position.z, 0, 1.2, delta);
    } else {
      jetbridge.visible = false;
      terminalGroup.position.z = THREE.MathUtils.damp(terminalGroup.position.z, -120, 1.8, delta);
    }

    // Cloud movement relative to aircraft altitude
    const cloudYShift = smoothAlt > 12000 ? -18 - (smoothAlt - 12000) / 1400 : 12;
    for (let i = 0; i < cloudCount; i++) {
      const c = cloudItems[i];
      c.z -= (10 + worldSpeed * 0.85) * delta;
      if (c.z < -110) {
        c.z = 110;
        c.x = (Math.random() - 0.5) * 160;
      }
      dummy.position.set(c.x, c.y + cloudYShift, c.z);
      dummy.scale.set(c.sx, c.sy, c.sz);
      dummy.updateMatrix();
      clouds.setMatrixAt(i, dummy.matrix);
    }
    clouds.instanceMatrix.needsUpdate = true;

    // Aircraft subtle aerodynamic motion
    const subtleFloat = smoothAlt > 200 ? Math.sin(elapsed * 1.1) * 0.14 : 0;
    aircraft.group.position.y = subtleFloat;
    aircraft.group.rotation.x = -smoothPitch;
    aircraft.group.rotation.z = smoothBank;
    aircraft.setGearExtension(smoothGear);
    aircraft.updateAnimation(elapsed, delta, smoothThrottle);

    // Camera Perspectives
    switch (cameraView) {
      case 'tracking':
        _desiredPos.set(14.5, 4.2, -16.0);
        _desiredLook.set(0, 0.4, 2.0);
        break;
      case 'front':
        _desiredPos.set(4.5, 2.2, 20.5);
        _desiredLook.set(0, 0.2, 0);
        break;
      case 'side':
        _desiredPos.set(22.0, 2.0, 0.0);
        _desiredLook.set(0, 0.3, 0);
        break;
      case 'wing':
        _desiredPos.set(1.6, 1.35, 3.8);
        _desiredLook.set(8.5, -0.2, -1.6);
        break;
      case 'window':
        _desiredPos.set(1.22, 0.45, 2.8);
        _desiredLook.set(9.5, -0.35, -1.8);
        break;
      case 'cockpit':
        _desiredPos.set(0.0, 0.85, 8.6);
        _desiredLook.set(0, -smoothPitch * 8, 35.0);
        break;
      case 'aerial':
        _desiredPos.set(Math.sin(elapsed * 0.22) * 24, 11.5, Math.cos(elapsed * 0.22) * 24);
        _desiredLook.set(0, 0, 0);
        break;
    }

    const dampFactor = cameraView === 'aerial' ? 3.5 : 4.5;
    _camPos.x = THREE.MathUtils.damp(_camPos.x, _desiredPos.x, dampFactor, delta);
    _camPos.y = THREE.MathUtils.damp(_camPos.y, _desiredPos.y, dampFactor, delta);
    _camPos.z = THREE.MathUtils.damp(_camPos.z, _desiredPos.z, dampFactor, delta);
    _camLook.x = THREE.MathUtils.damp(_camLook.x, _desiredLook.x, dampFactor, delta);
    _camLook.y = THREE.MathUtils.damp(_camLook.y, _desiredLook.y, dampFactor, delta);
    _camLook.z = THREE.MathUtils.damp(_camLook.z, _desiredLook.z, dampFactor, delta);

    camera.position.copy(_camPos);
    camera.lookAt(_camLook);

    renderer.render(scene, camera);

    if (elapsed - lastTelemetryEmit > 0.18) {
      lastTelemetryEmit = elapsed;
      options.onTelemetry({
        altitudeFt: Math.round(smoothAlt),
        airspeedKts: Math.round(smoothSpeed),
        throttlePct: Math.round(smoothThrottle * 100),
        stageIndex: stageIdx
      });
    }

    if (isSoftwareGl) {
      afterDraw(renderer, tick, (id) => {
        frameId = id;
      });
    } else {
      frameId = requestAnimationFrame(tick);
    }
  };

  const onVisibilityChange = () => {
    if (!document.hidden && !disposed) {
      clock.getDelta();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      tick();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  if (!document.hidden) tick();

  return {
    setPlaying: (playing: boolean) => {
      isPlaying = playing;
    },
    setStage: (index: number) => {
      stageIdx = THREE.MathUtils.clamp(index, 0, FLIGHT_STAGES.length - 1);
      stageElapsed = 0;
      options.onStageChange(stageIdx);
    },
    setCameraView: (view: FlightCameraView) => {
      cameraView = view;
    },
    setWeather: (weather: WeatherAtmosphere) => {
      if (weather === 'daylight') {
        skyMat.color.set(0x164e87);
        scene.background = new THREE.Color(0x164e87);
        (scene.fog as THREE.FogExp2).color.set(0x38bdf8);
        (scene.fog as THREE.FogExp2).density = 0.0042;
        sunLight.color.set(0xfffbeb);
        sunLight.intensity = 2.6;
        hemiLight.color.set(0xe0f2fe);
        cloudMat.color.set(0xf8fafc);
        cloudMat.opacity = 0.85;
      } else if (weather === 'sunset') {
        skyMat.color.set(0x2d1b36);
        scene.background = new THREE.Color(0x2d1b36);
        (scene.fog as THREE.FogExp2).color.set(0xb45309);
        (scene.fog as THREE.FogExp2).density = 0.0052;
        sunLight.color.set(0xf59e0b);
        sunLight.intensity = 2.8;
        hemiLight.color.set(0xfdba74);
        cloudMat.color.set(0xfed7aa);
        cloudMat.opacity = 0.88;
      } else if (weather === 'twilight') {
        skyMat.color.set(0x060b18);
        scene.background = new THREE.Color(0x060b18);
        (scene.fog as THREE.FogExp2).color.set(0x0b1629);
        (scene.fog as THREE.FogExp2).density = 0.0055;
        sunLight.color.set(0x7dd3fc);
        sunLight.intensity = 1.3;
        hemiLight.color.set(0x38bdf8);
        cloudMat.color.set(0x475569);
        cloudMat.opacity = 0.72;
      } else {
        skyMat.color.set(0x1e293b);
        scene.background = new THREE.Color(0x1e293b);
        (scene.fog as THREE.FogExp2).color.set(0x334155);
        (scene.fog as THREE.FogExp2).density = 0.0095;
        sunLight.color.set(0xcbd5e1);
        sunLight.intensity = 1.5;
        hemiLight.color.set(0x94a3b8);
        cloudMat.color.set(0x94a3b8);
        cloudMat.opacity = 0.94;
      }
    },
    restart: () => {
      stageIdx = 0;
      stageElapsed = 0;
      smoothAlt = 0;
      smoothSpeed = 0;
      isPlaying = true;
      options.onStageChange(0);
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      aircraft.dispose();
      runwayTex.dispose();
      envTex.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
