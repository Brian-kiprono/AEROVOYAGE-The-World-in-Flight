import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { afterDraw, createStudioRenderer, disposeObject3D, QualityPreference } from './webglUtils';

export type CabinZone = 'cockpit' | 'first' | 'business' | 'economy' | 'window-seat';
export type CabinMood = 'daylight' | 'sunset' | 'starlight';
export type WindowVista = 'clouds' | 'sunset-ocean' | 'night-city';

export interface CabinInteriorController {
  setZone: (zone: CabinZone) => void;
  selectSeat: (seatId: string) => void;
  setCabinMood: (mood: CabinMood) => void;
  setWindowVista: (vista: WindowVista) => void;
  dispose: () => void;
}

/**
 * Generates crisp Primary Flight Display (PFD) & Navigation Display (ND) avionics canvas texture.
 */
function createAvionicsDisplayTexture(type: 'pfd' | 'nd', maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(0.5, 0.5);

  ctx.fillStyle = '#050810';
  ctx.fillRect(0, 0, 512, 512);

  if (type === 'pfd') {
    // Artificial horizon sky + ground
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(105, 90, 302, 302, 18);
    ctx.clip();

    ctx.fillStyle = '#0284c7';
    ctx.fillRect(105, 90, 302, 151);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(105, 241, 302, 151);

    // Horizon & pitch ladder
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(105, 241);
    ctx.lineTo(407, 241);
    ctx.stroke();

    ctx.lineWidth = 2;
    [-60, -30, 30, 60].forEach((offset) => {
      ctx.beginPath();
      ctx.moveTo(215, 241 + offset);
      ctx.lineTo(297, 241 + offset);
      ctx.stroke();
    });
    ctx.restore();

    // Speed & Altitude tapes
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(24, 90, 68, 302);
    ctx.fillRect(420, 90, 72, 302);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('M0.85', 26, 72);
    ctx.fillText('FL380', 420, 72);
    ctx.fillStyle = '#4ade80';
    ctx.fillText('LNAV   VNAV PTH', 165, 50);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('472', 36, 248);
    ctx.fillText('38000', 424, 248);
  } else {
    // Navigation Display Compass Rose + Route Magenta Line
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 300, 175, Math.PI, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(256, 380);
    ctx.lineTo(256, 235);
    ctx.lineTo(325, 130);
    ctx.stroke();

    // Aircraft symbol
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(256, 365);
    ctx.lineTo(256, 395);
    ctx.moveTo(240, 380);
    ctx.lineTo(272, 380);
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('HDG 074°', 32, 46);
    ctx.fillStyle = '#4ade80';
    ctx.fillText('GS 485 KT', 360, 46);
    ctx.fillStyle = '#e879f9';
    ctx.fillText('WPT MERID', 32, 82);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createWindowVistaTexture(vista: WindowVista): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(0.5, 0.5);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);

  if (vista === 'clouds') {
    grad.addColorStop(0, '#0c2d57');
    grad.addColorStop(0.55, '#38bdf8');
    grad.addColorStop(0.76, '#e2e8f0');
    grad.addColorStop(1, '#94a3b8');
  } else if (vista === 'sunset-ocean') {
    grad.addColorStop(0, '#090d1f');
    grad.addColorStop(0.45, '#1e3a5f');
    grad.addColorStop(0.7, '#ea580c');
    grad.addColorStop(0.84, '#fbbf24');
    grad.addColorStop(1, '#1e293b');
  } else {
    grad.addColorStop(0, '#020617');
    grad.addColorStop(0.65, '#0f172a');
    grad.addColorStop(1, '#1e293b');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  if (vista === 'night-city') {
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#fbbf24' : '#38bdf8';
      ctx.fillRect(Math.random() * 512, 340 + Math.random() * 170, 2 + Math.random() * 3, 2);
    }
  } else {
    // Soft cloud wisps
    ctx.fillStyle = vista === 'sunset-ocean' ? 'rgba(254, 215, 170, 0.45)' : 'rgba(255, 255, 255, 0.55)';
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * 512,
        345 + Math.random() * 90,
        55 + Math.random() * 80,
        14 + Math.random() * 20,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function mountCabinInteriorScene(
  container: HTMLElement,
  options: {
    quality: QualityPreference;
    onSeatSelect: (seatId: string) => void;
    onZoneDetected?: (zone: CabinZone) => void;
  }
): CabinInteriorController {
  const { renderer, isSoftwareGl, maxAnisotropy, applyEnvironment } = createStudioRenderer(
    container,
    options.quality
  );

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060b14);
  scene.fog = new THREE.FogExp2(0x060b14, 0.024);

  const envTex = applyEnvironment(scene);

  const camera = new THREE.PerspectiveCamera(
    50,
    (container.clientWidth || 1) / (container.clientHeight || 1),
    0.1,
    120
  );
  camera.position.set(1.2, 1.55, 9.5);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.minDistance = 0.8;
  controls.maxDistance = 12;
  controls.target.set(0, 1.1, 13.8);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.8);
  scene.add(hemiLight);

  const ceilingStripLight = new THREE.PointLight(0xfef3c7, 3.2, 26, 1.4);
  ceilingStripLight.position.set(0, 2.35, 3);
  scene.add(ceilingStripLight);

  const cockpitLight = new THREE.PointLight(0x7dd3fc, 2.5, 10, 1.5);
  cockpitLight.position.set(0, 1.9, 13.5);
  scene.add(cockpitLight);

  const aftLight = new THREE.PointLight(0xe0f2fe, 2.6, 22, 1.4);
  aftLight.position.set(0, 2.3, -6);
  scene.add(aftLight);

  // Materials
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.05 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.1 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.42, metalness: 0.12 });
  const brassMat = new THREE.MeshPhysicalMaterial({ color: 0xd97706, roughness: 0.22, metalness: 0.88 });
  const firstSeatMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.58, metalness: 0.05 });
  const bizSeatMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.62, metalness: 0.08 });
  const econSeatMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72, metalness: 0.05 });
  const selectedSeatMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.5,
    metalness: 0.1,
    emissive: 0x0369a1,
    emissiveIntensity: 0.35
  });

  // Cabin Floor (z from -11 to +15.5)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 27), floorMat);
  floor.position.set(0, -0.08, 2.2);
  floor.receiveShadow = true;
  scene.add(floor);

  // Subtle illuminated aisle runner
  const aisleMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
  const aisleStripL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.01, 21), aisleMat);
  aisleStripL.position.set(-0.42, 0.01, 0.5);
  const aisleStripR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.01, 21), aisleMat);
  aisleStripR.position.set(0.42, 0.01, 0.5);
  scene.add(aisleStripL, aisleStripR);

  // Curved Side Cabin Walls (with cutaway ceiling for clear inspection)
  const buildCabinWall = (xSide: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 22), wallMat);
    wall.position.set(xSide, 1.18, 0.8);
    scene.add(wall);
  };
  buildCabinWall(-2.58);
  buildCabinWall(2.58);

  // Overhead Stowage Bins (sculpted sloped cabinets)
  const binGeo = new THREE.BoxGeometry(0.68, 0.48, 20);
  const binL = new THREE.Mesh(binGeo, wallMat);
  binL.position.set(-2.12, 2.08, 0.6);
  binL.rotation.z = -0.22;
  const binR = new THREE.Mesh(binGeo, wallMat);
  binR.position.set(2.12, 2.08, 0.6);
  binR.rotation.z = 0.22;
  scene.add(binL, binR);

  // Mood ceiling cove strip
  const moodCoveMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const coveL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 20), moodCoveMat);
  coveL.position.set(-1.7, 2.32, 0.6);
  const coveR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 20), moodCoveMat);
  coveR.position.set(1.7, 2.32, 0.6);
  scene.add(coveL, coveR);

  // Cabin Windows with dynamic Exterior Vista texture
  let vistaTex = createWindowVistaTexture('clouds');
  const vistaMat = new THREE.MeshBasicMaterial({ map: vistaTex });
  const winGeo = new THREE.PlaneGeometry(0.38, 0.52);

  for (let z = -8.5; z <= 10.5; z += 1.35) {
    const winL = new THREE.Mesh(winGeo, vistaMat);
    winL.position.set(-2.49, 1.25, z);
    winL.rotation.y = Math.PI / 2;
    scene.add(winL);

    const winR = new THREE.Mesh(winGeo, vistaMat);
    winR.position.set(2.49, 1.25, z);
    winR.rotation.y = -Math.PI / 2;
    scene.add(winR);
  }

  // ==================== 1. COCKPIT FLIGHT DECK (z = 12.2 .. 15.2) ====================
  const cockpitGroup = new THREE.Group();
  const bulkhead = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.35, 0.14), econSeatMat);
  bulkhead.position.set(0, 1.18, 11.7);
  cockpitGroup.add(bulkhead);

  // Cockpit glareshield & main instrument panel
  const panelBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.92, 0.85), econSeatMat);
  panelBase.position.set(0, 0.65, 14.55);
  cockpitGroup.add(panelBase);

  const pfdTex = createAvionicsDisplayTexture('pfd', maxAnisotropy);
  const ndTex = createAvionicsDisplayTexture('nd', maxAnisotropy);
  const pfdMat = new THREE.MeshBasicMaterial({ map: pfdTex });
  const ndMat = new THREE.MeshBasicMaterial({ map: ndTex });

  const screenGeo = new THREE.PlaneGeometry(0.46, 0.42);
  // Captain & First Officer PFDs & NDs
  [
    [-0.95, pfdMat],
    [-0.42, ndMat],
    [0.42, ndMat],
    [0.95, pfdMat]
  ].forEach(([x, mat]) => {
    const scr = new THREE.Mesh(screenGeo, mat as THREE.Material);
    scr.position.set(x as number, 0.88, 14.11);
    scr.rotation.y = Math.PI;
    cockpitGroup.add(scr);
  });

  // Center Pedestal & Twin Thrust Levers
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 1.3), econSeatMat);
  pedestal.position.set(0, 0.42, 13.75);
  cockpitGroup.add(pedestal);

  [-0.08, 0.08].forEach((lx) => {
    const leverArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 10), brassMat);
    leverArm.position.set(lx, 0.86, 13.85);
    leverArm.rotation.x = 0.22;
    const leverGrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.06), econSeatMat);
    leverGrip.position.set(lx, 0.97, 13.88);
    cockpitGroup.add(leverArm, leverGrip);
  });

  // Dual Pilot Seats
  const buildPilotSeat = (x: number) => {
    const seat = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.2, 0.56), econSeatMat);
    base.position.y = 0.42;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.86, 0.16), firstSeatMat);
    back.position.set(0, 0.88, -0.22);
    back.rotation.x = -0.1;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.14), firstSeatMat);
    head.position.set(0, 1.38, -0.26);
    seat.add(base, back, head);
    seat.position.set(x, 0, 12.95);
    return seat;
  };
  cockpitGroup.add(buildPilotSeat(-0.72), buildPilotSeat(0.72));

  // Panoramic Windshield Vista
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.15), vistaMat);
  windshield.position.set(0, 1.56, 14.95);
  windshield.rotation.y = Math.PI;
  windshield.rotation.x = 0.25;
  cockpitGroup.add(windshield);
  scene.add(cockpitGroup);

  // ==================== 2. INTERACTIVE SEAT BUILDER ====================
  const clickableSeats: THREE.Mesh[] = [];
  const seatMeshMap = new Map<string, THREE.Mesh[]>();
  let selectedSeatId = '1A';

  const registerSeat = (
    seatId: string,
    zone: CabinZone,
    x: number,
    z: number,
    width: number,
    baseMat: THREE.Material,
    suiteDivider = false
  ) => {
    const sGroup = new THREE.Group();
    sGroup.position.set(x, 0, z);

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(width, 0.16, 0.58), baseMat);
    cushion.position.y = 0.4;
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.84, 0.14), baseMat);
    backrest.position.set(0, 0.82, -0.24);
    backrest.rotation.x = -0.14;
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.54), walnutMat);
    armL.position.set(-width / 2 + 0.04, 0.55, 0);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.54), walnutMat);
    armR.position.set(width / 2 - 0.04, 0.55, 0);

    if (suiteDivider) {
      const shell = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 1.25, 1.5), walnutMat);
      shell.position.set(0, 0.62, -0.35);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.26, 0.05, 1.52), brassMat);
      trim.position.set(0, 1.26, -0.35);
      const ottoman = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 0.18, 0.42), baseMat);
      ottoman.position.set(0, 0.36, 0.75);
      sGroup.add(shell, trim, ottoman);
    }

    sGroup.add(cushion, backrest, armL, armR);
    scene.add(sGroup);

    cushion.userData = { seatId, zone, origMat: baseMat };
    backrest.userData = { seatId, zone, origMat: baseMat };
    cushion.layers.set(1);
    backrest.layers.set(1);
    clickableSeats.push(cushion, backrest);
    seatMeshMap.set(seatId, [cushion, backrest]);
  };

  // First Class Suites (Rows 1-2, 1-2-1 layout, z = 7.6..10.2)
  [9.8, 7.6].forEach((z, idx) => {
    const r = idx + 1;
    registerSeat(`${r}A`, 'first', -1.85, z, 0.78, firstSeatMat, true);
    registerSeat(`${r}D`, 'first', -0.45, z, 0.78, firstSeatMat, true);
    registerSeat(`${r}K`, 'first', 1.85, z, 0.78, firstSeatMat, true);
  });

  // Business Class (Rows 4-6, z = 1.6..5.4)
  [5.2, 3.4, 1.6].forEach((z, idx) => {
    const r = idx + 4;
    registerSeat(`${r}A`, 'business', -1.9, z, 0.62, bizSeatMat, false);
    registerSeat(`${r}D`, 'business', -0.58, z, 0.62, bizSeatMat, false);
    registerSeat(`${r}G`, 'business', 0.58, z, 0.62, bizSeatMat, false);
    registerSeat(`${r}K`, 'business', 1.9, z, 0.62, bizSeatMat, false);
  });

  // Economy Class (Rows 10-14, 2-3-2 compact cutaway, z = -8.2..-0.8)
  [-0.8, -2.6, -4.4, -6.2, -8.0].forEach((z, idx) => {
    const r = idx + 10;
    registerSeat(`${r}A`, 'economy', -2.05, z, 0.44, econSeatMat, false);
    registerSeat(`${r}B`, 'economy', -1.55, z, 0.44, econSeatMat, false);
    registerSeat(`${r}D`, 'economy', -0.5, z, 0.44, econSeatMat, false);
    registerSeat(`${r}E`, 'economy', 0.0, z, 0.44, econSeatMat, false);
    registerSeat(`${r}F`, 'economy', 0.5, z, 0.44, econSeatMat, false);
    registerSeat(`${r}J`, 'economy', 1.55, z, 0.44, econSeatMat, false);
    registerSeat(`${r}K`, 'economy', 2.05, z, 0.44, econSeatMat, false);
  });

  const applySeatHighlight = (seatId: string) => {
    const prev = seatMeshMap.get(selectedSeatId);
    if (prev) {
      prev.forEach((m) => {
        m.material = m.userData.origMat;
      });
    }
    selectedSeatId = seatId;
    const next = seatMeshMap.get(seatId);
    if (next) {
      next.forEach((m) => {
        m.material = selectedSeatMat;
      });
    }
  };
  applySeatHighlight('1A');

  // Camera transition state
  const camGoal = {
    active: false,
    pos: new THREE.Vector3(1.2, 1.55, 9.5),
    target: new THREE.Vector3(0, 1.1, 13.8)
  };

  controls.addEventListener('start', () => {
    camGoal.active = false;
  });

  const setZoneCamera = (zone: CabinZone) => {
    camGoal.active = true;
    switch (zone) {
      case 'cockpit':
        camGoal.pos.set(0.0, 1.48, 12.1);
        camGoal.target.set(0, 1.05, 14.3);
        break;
      case 'first':
        camGoal.pos.set(1.3, 2.25, 6.2);
        camGoal.target.set(-0.6, 0.75, 9.2);
        break;
      case 'business':
        camGoal.pos.set(1.4, 2.4, -0.4);
        camGoal.target.set(0, 0.7, 3.6);
        break;
      case 'economy':
        camGoal.pos.set(0.0, 2.4, -10.2);
        camGoal.target.set(0, 0.85, -3.5);
        break;
      case 'window-seat':
        camGoal.pos.set(1.45, 1.25, 5.1);
        camGoal.target.set(2.55, 1.25, 5.1);
        break;
    }
  };
  setZoneCamera('cockpit');

  // Raycast click on seats
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  const onPointerDown = (e: PointerEvent) => {
    downPos = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableSeats, false);
    if (hits.length > 0) {
      const { seatId, zone } = hits[0].object.userData;
      applySeatHighlight(seatId);
      options.onSeatSelect(seatId);
      options.onZoneDetected?.(zone);
    }
  };
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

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

    if (camGoal.active) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoal.pos.x, 4.8, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoal.pos.y, 4.8, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoal.pos.z, 4.8, delta);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoal.target.x, 4.8, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoal.target.y, 4.8, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoal.target.z, 4.8, delta);

      if (
        camera.position.distanceTo(camGoal.pos) < 0.05 &&
        controls.target.distanceTo(camGoal.target) < 0.05
      ) {
        camGoal.active = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);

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
    setZone: (zone: CabinZone) => setZoneCamera(zone),
    selectSeat: (seatId: string) => {
      applySeatHighlight(seatId);
      const meshes = seatMeshMap.get(seatId);
      if (meshes && meshes[0]?.parent) {
        const p = meshes[0].parent.position;
        camGoal.active = true;
        camGoal.pos.set(p.x > 0 ? p.x - 1.1 : p.x + 1.1, 1.55, p.z - 1.6);
        camGoal.target.set(p.x, 0.85, p.z + 0.3);
      }
    },
    setCabinMood: (mood: CabinMood) => {
      if (mood === 'daylight') {
        ceilingStripLight.color.set(0xf8fafc);
        ceilingStripLight.intensity = 3.4;
        aftLight.color.set(0xe0f2fe);
        aftLight.intensity = 2.8;
        moodCoveMat.color.set(0xbae6fd);
        hemiLight.intensity = 0.95;
      } else if (mood === 'sunset') {
        ceilingStripLight.color.set(0xfbbf24);
        ceilingStripLight.intensity = 2.8;
        aftLight.color.set(0xf97316);
        aftLight.intensity = 2.1;
        moodCoveMat.color.set(0xf59e0b);
        hemiLight.intensity = 0.7;
      } else {
        ceilingStripLight.color.set(0x6366f1);
        ceilingStripLight.intensity = 1.6;
        aftLight.color.set(0x38bdf8);
        aftLight.intensity = 1.4;
        moodCoveMat.color.set(0x6366f1);
        hemiLight.intensity = 0.35;
      }
    },
    setWindowVista: (vista: WindowVista) => {
      const next = createWindowVistaTexture(vista);
      vistaMat.map?.dispose();
      vistaMat.map = next;
      vistaMat.needsUpdate = true;
      vistaTex = next;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      pfdTex.dispose();
      ndTex.dispose();
      vistaTex.dispose();
      envTex.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
