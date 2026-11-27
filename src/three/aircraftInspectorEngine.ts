import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  AircraftVariant,
  buildProceduralAircraft,
  ProceduralAircraftHandle
} from './aircraftBuilder';
import {
  AIRCRAFT_HOTSPOTS,
  AircraftHotspot,
  LIVERY_SCHEMES,
  LiveryScheme
} from '../data/aircraft';
import { afterDraw, createStudioRenderer, disposeObject3D, QualityPreference } from './webglUtils';

export type HangarEnvironmentMode = 'daylight' | 'golden' | 'hangar-night';

export interface ProjectedHotspot {
  id: string;
  label: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface AircraftInspectorController {
  setLivery: (scheme: LiveryScheme) => void;
  setVariant: (variant: AircraftVariant) => void;
  setGearExtended: (extended: boolean) => void;
  setLightsEnabled: (enabled: boolean) => void;
  setEnvironmentMode: (mode: HangarEnvironmentMode) => void;
  focusHotspot: (hotspotId: string) => void;
  setCameraPreset: (preset: 'overview' | 'cockpit' | 'wing' | 'engines' | 'tail' | 'gear') => void;
  resetCamera: () => void;
  setAutoTour: (enabled: boolean) => void;
  dispose: () => void;
}

export function mountAircraftInspectorScene(
  container: HTMLElement,
  options: {
    quality: QualityPreference;
    initialLivery: LiveryScheme;
    initialVariant: AircraftVariant;
    onHotspotsProject: (points: ProjectedHotspot[]) => void;
    onHotspotClick: (hotspotId: string) => void;
  }
): AircraftInspectorController {
  const { renderer, isSoftwareGl, maxAnisotropy, applyEnvironment } = createStudioRenderer(
    container,
    options.quality
  );

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070d19);
  scene.fog = new THREE.FogExp2(0x070d19, 0.011);

  const envTex = applyEnvironment(scene);

  const camera = new THREE.PerspectiveCamera(
    40,
    (container.clientWidth || 1) / (container.clientHeight || 1),
    0.1,
    250
  );
  camera.position.set(17.5, 6.2, 16.5);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 6.5;
  controls.maxDistance = 38;
  controls.maxPolarAngle = Math.PI * 0.53;
  controls.minPolarAngle = 0.12;
  controls.target.set(0, 0.3, 0);

  // Studio Lighting
  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
  keyLight.position.set(16, 22, 14);
  keyLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 65;
    keyLight.shadow.camera.left = -16;
    keyLight.shadow.camera.right = 16;
    keyLight.shadow.camera.top = 16;
    keyLight.shadow.camera.bottom = -16;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
  rimLight.position.set(-18, 9, -15);
  scene.add(rimLight);

  // Hangar Floor & Contact Grounding
  const floorGeo = new THREE.CircleGeometry(48, 40);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0a1322,
    roughness: 0.42,
    metalness: 0.25
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -2.42;
  floor.receiveShadow = true;
  scene.add(floor);

  // Subtle concentric hangar turntable rings (offset +0.02 to avoid Z-fighting)
  const createRing = (radius: number, opacity: number) => {
    const ringGeo = new THREE.RingGeometry(radius - 0.04, radius, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = -2.4;
    scene.add(ring);
  };
  createRing(8.5, 0.22);
  createRing(13.0, 0.14);
  createRing(18.0, 0.08);

  // Build Aircraft
  let currentLivery = options.initialLivery;
  let currentVariant = options.initialVariant;
  let aircraft: ProceduralAircraftHandle = buildProceduralAircraft(
    currentLivery,
    maxAnisotropy,
    currentVariant
  );
  scene.add(aircraft.group);

  // Gear animation state
  let targetGear = 1;
  let currentGear = 1;

  // Hotspot 3D Proxy Spheres for optional 3D click
  const proxyGroup = new THREE.Group();
  const proxyGeo = new THREE.SphereGeometry(0.45, 12, 12);
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  const hotspotProxies: THREE.Mesh[] = [];
  AIRCRAFT_HOTSPOTS.forEach((hs) => {
    const m = new THREE.Mesh(proxyGeo, proxyMat);
    m.position.set(...hs.position);
    m.userData.hotspotId = hs.id;
    m.layers.set(1);
    proxyGroup.add(m);
    hotspotProxies.push(m);
  });
  scene.add(proxyGroup);

  // Camera transition state
  const camTransition = {
    active: false,
    pos: new THREE.Vector3(),
    target: new THREE.Vector3()
  };

  let autoTour = false;

  controls.addEventListener('start', () => {
    camTransition.active = false;
    autoTour = false;
  });

  // Raycast clicking on 3D proxies
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const pointer = new THREE.Vector2();
  let pointerDownXY = { x: 0, y: 0 };

  const onPointerDown = (e: PointerEvent) => {
    pointerDownXY = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(e.clientX - pointerDownXY.x, e.clientY - pointerDownXY.y);
    if (dist > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hotspotProxies, false);
    if (hits.length > 0 && hits[0].object.userData.hotspotId) {
      const id = String(hits[0].object.userData.hotspotId);
      options.onHotspotClick(id);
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

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const _proj = new THREE.Vector3();
  const projectedList: ProjectedHotspot[] = AIRCRAFT_HOTSPOTS.map((hs) => ({
    id: hs.id,
    label: hs.label,
    x: 0,
    y: 0,
    visible: true
  }));

  const clock = new THREE.Clock();
  let frameId = 0;
  let disposed = false;

  const setCameraGoal = (pos: [number, number, number], target: [number, number, number]) => {
    camTransition.pos.set(...pos);
    camTransition.target.set(...target);
    camTransition.active = true;
  };

  const tick = () => {
    if (disposed || document.hidden) return;
    const delta = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.getElapsedTime();

    // Smooth gear retraction/extension
    currentGear = THREE.MathUtils.damp(currentGear, targetGear, 5.0, delta);
    aircraft.setGearExtension(currentGear);
    aircraft.updateAnimation(elapsed, delta, 0.35);

    // Smooth camera preset transition
    if (camTransition.active) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, camTransition.pos.x, 4.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camTransition.pos.y, 4.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camTransition.pos.z, 4.5, delta);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, camTransition.target.x, 4.5, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, camTransition.target.y, 4.5, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, camTransition.target.z, 4.5, delta);

      if (
        camera.position.distanceTo(camTransition.pos) < 0.08 &&
        controls.target.distanceTo(camTransition.target) < 0.05
      ) {
        camTransition.active = false;
      }
    } else if (autoTour && !isSoftwareGl) {
      controls.autoRotate = true;
      controls.autoRotateSpeed = 1.25;
    } else {
      controls.autoRotate = false;
    }

    controls.update();
    renderer.render(scene, camera);

    // Project 3D hotspots to 2D container coords
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    for (let i = 0; i < AIRCRAFT_HOTSPOTS.length; i++) {
      const hs: AircraftHotspot = AIRCRAFT_HOTSPOTS[i];
      _proj.set(hs.position[0], hs.position[1], hs.position[2]);
      _proj.project(camera);
      const inFront = _proj.z < 1 && _proj.z > -1;
      projectedList[i].x = ((_proj.x + 1) / 2) * w;
      projectedList[i].y = ((-_proj.y + 1) / 2) * h;
      projectedList[i].visible =
        inFront &&
        projectedList[i].x > 24 &&
        projectedList[i].x < w - 24 &&
        projectedList[i].y > 56 &&
        projectedList[i].y < h - 80;
    }
    options.onHotspotsProject(projectedList);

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
    setLivery: (scheme: LiveryScheme) => {
      currentLivery = scheme;
      aircraft.setLivery(scheme);
    },
    setVariant: (variant: AircraftVariant) => {
      if (variant === currentVariant) return;
      currentVariant = variant;
      scene.remove(aircraft.group);
      aircraft.dispose();
      aircraft = buildProceduralAircraft(currentLivery, maxAnisotropy, variant);
      aircraft.setGearExtension(currentGear);
      scene.add(aircraft.group);
    },
    setGearExtended: (extended: boolean) => {
      targetGear = extended ? 1 : 0;
    },
    setLightsEnabled: (enabled: boolean) => {
      aircraft.setLightsEnabled(enabled);
    },
    setEnvironmentMode: (mode: HangarEnvironmentMode) => {
      if (mode === 'daylight') {
        scene.background = new THREE.Color(0x0f2442);
        (scene.fog as THREE.FogExp2).color.set(0x0f2442);
        floorMat.color.set(0x132238);
        keyLight.color.set(0xffffff);
        keyLight.intensity = 2.5;
        hemiLight.color.set(0xbae6fd);
        hemiLight.intensity = 1.1;
      } else if (mode === 'golden') {
        scene.background = new THREE.Color(0x1e1824);
        (scene.fog as THREE.FogExp2).color.set(0x1e1824);
        floorMat.color.set(0x14131d);
        keyLight.color.set(0xfbbf24);
        keyLight.intensity = 2.6;
        hemiLight.color.set(0xfde68a);
        hemiLight.intensity = 0.85;
      } else {
        scene.background = new THREE.Color(0x070d19);
        (scene.fog as THREE.FogExp2).color.set(0x070d19);
        floorMat.color.set(0x0a1322);
        keyLight.color.set(0xe0f2fe);
        keyLight.intensity = 2.0;
        hemiLight.color.set(0x38bdf8);
        hemiLight.intensity = 0.7;
      }
    },
    focusHotspot: (hotspotId: string) => {
      const hs = AIRCRAFT_HOTSPOTS.find((h) => h.id === hotspotId);
      if (!hs) return;
      autoTour = false;
      setCameraGoal(hs.cameraOffset, hs.targetOffset);
    },
    setCameraPreset: (preset) => {
      autoTour = false;
      switch (preset) {
        case 'overview':
          setCameraGoal([17.5, 6.2, 16.5], [0, 0.3, 0]);
          break;
        case 'cockpit':
          setCameraGoal([4.4, 2.2, 12.2], [0, 0.35, 8.2]);
          break;
        case 'wing':
          setCameraGoal([10.5, 4.5, 5.5], [4.0, -0.1, 0]);
          break;
        case 'engines':
          setCameraGoal([6.6, -0.1, 5.8], [3.5, -0.9, 1.4]);
          break;
        case 'tail':
          setCameraGoal([7.8, 4.4, -13.5], [0, 1.7, -8.8]);
          break;
        case 'gear':
          setCameraGoal([5.5, -1.2, 5.0], [0.8, -1.6, 0.8]);
          break;
      }
    },
    resetCamera: () => {
      autoTour = false;
      setCameraGoal([17.5, 6.2, 16.5], [0, 0.3, 0]);
    },
    setAutoTour: (enabled: boolean) => {
      autoTour = enabled;
      if (enabled) camTransition.active = false;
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
      aircraft.dispose();
      envTex.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
