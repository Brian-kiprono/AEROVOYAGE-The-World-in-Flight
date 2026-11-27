import * as THREE from 'three';
import { buildProceduralAircraft } from './aircraftBuilder';
import { afterDraw, createStudioRenderer, disposeObject3D, QualityPreference } from './webglUtils';
import { LIVERY_SCHEMES } from '../data/aircraft';

export interface HeroSceneController {
  setReducedMotion: (reduced: boolean) => void;
  setPaused: (paused: boolean) => void;
  dispose: () => void;
}

function createSkyDomeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#040914');
  grad.addColorStop(0.35, '#0b1c36');
  grad.addColorStop(0.54, '#1e3a5f');
  grad.addColorStop(0.68, '#7c5338');
  grad.addColorStop(0.78, '#d97706');
  grad.addColorStop(0.9, '#1e293b');
  grad.addColorStop(1.0, '#060b14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function mountHeroFlightScene(
  container: HTMLElement,
  quality: QualityPreference = 'auto',
  onReady?: () => void
): HeroSceneController {
  // Disable shadowMap in open sky (no ground receiver) for 2x faster hero rendering
  const { renderer, isSoftwareGl, maxAnisotropy, applyEnvironment } = createStudioRenderer(
    container,
    quality,
    false
  );
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x132238, 0.0085);

  const envTex = applyEnvironment(scene);

  const camera = new THREE.PerspectiveCamera(
    42,
    (container.clientWidth || 1) / (container.clientHeight || 1),
    0.1,
    250
  );
  camera.position.set(14.5, 4.2, 16.5);
  camera.lookAt(0, 0.4, 0);

  const skyTex = createSkyDomeTexture();
  const skyGeo = new THREE.SphereGeometry(140, 20, 14);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x1e293b, 0.85);
  scene.add(hemiLight);

  const sunKey = new THREE.DirectionalLight(0xfde68a, 2.5);
  sunKey.position.set(22, 14, -18);
  scene.add(sunKey);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
  rimLight.position.set(-16, 8, 14);
  scene.add(rimLight);

  const aircraft = buildProceduralAircraft(LIVERY_SCHEMES[0], maxAnisotropy, 'widebody');
  aircraft.setGearExtension(0);
  aircraft.group.rotation.y = -0.45;
  aircraft.group.rotation.z = 0.08;
  scene.add(aircraft.group);

  // Lightweight instanced cloud sea
  const cloudCount = isSoftwareGl || quality === 'reduced' ? 18 : 28;
  const cloudGeo = new THREE.IcosahedronGeometry(1, 1);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.95,
    metalness: 0.0,
    transparent: true,
    opacity: 0.82
  });
  const clouds = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudCount);
  clouds.frustumCulled = false;

  const cloudData: { x: number; y: number; z: number; sx: number; sy: number; sz: number; speed: number }[] = [];
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < cloudCount; i++) {
    const x = (Math.random() - 0.5) * 105;
    const y = -7.5 - Math.random() * 7.0;
    const z = (Math.random() - 0.5) * 115;
    const sx = 4.6 + Math.random() * 8.5;
    const sy = 1.2 + Math.random() * 2.1;
    const sz = 4.5 + Math.random() * 8.0;
    const speed = 4.5 + Math.random() * 4.5;
    cloudData.push({ x, y, z, sx, sy, sz, speed });

    dummy.position.set(x, y, z);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    clouds.setMatrixAt(i, dummy.matrix);

    const warmth = 0.88 + Math.random() * 0.12;
    color.setRGB(warmth, warmth * 0.97, 0.94);
    clouds.setColorAt(i, color);
  }
  clouds.instanceMatrix.needsUpdate = true;
  if (clouds.instanceColor) clouds.instanceColor.needsUpdate = true;
  clouds.computeBoundingSphere();
  scene.add(clouds);

  let pointerX = 0;
  let pointerY = 0;
  let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let externalPaused = false;

  const onPointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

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

  const clock = new THREE.Clock();
  let frameId = 0;
  let disposed = false;
  let notifiedReady = false;
  const _camTarget = new THREE.Vector3();

  const scheduleNext = () => {
    if (disposed || externalPaused || document.hidden) return;
    if (isSoftwareGl) {
      afterDraw(renderer, tick, (id) => {
        frameId = id;
      });
    } else {
      frameId = requestAnimationFrame(tick);
    }
  };

  const tick = () => {
    if (disposed || externalPaused || document.hidden) return;
    const delta = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.getElapsedTime();
    const motionFactor = reducedMotion ? 0.15 : 1.0;

    aircraft.group.position.y = Math.sin(elapsed * 0.85) * 0.28 * motionFactor;
    aircraft.group.rotation.z = (0.08 + Math.sin(elapsed * 0.5) * 0.04) * motionFactor;
    aircraft.group.rotation.x = Math.cos(elapsed * 0.7) * 0.02 * motionFactor;
    aircraft.updateAnimation(elapsed, delta, 0.82);

    for (let i = 0; i < cloudCount; i++) {
      const c = cloudData[i];
      c.z -= c.speed * delta * motionFactor;
      if (c.z < -62) {
        c.z = 62;
        c.x = (Math.random() - 0.5) * 105;
      }
      dummy.position.set(c.x, c.y, c.z);
      dummy.scale.set(c.sx, c.sy, c.sz);
      dummy.updateMatrix();
      clouds.setMatrixAt(i, dummy.matrix);
    }
    clouds.instanceMatrix.needsUpdate = true;

    const targetX = 14.5 + pointerX * 1.4 * motionFactor;
    const targetY = 4.0 - pointerY * 0.85 * motionFactor;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 3.2, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 3.2, delta);
    _camTarget.set(-1.2, 0.25, 0.6);
    camera.lookAt(_camTarget);

    renderer.render(scene, camera);
    if (!notifiedReady) {
      notifiedReady = true;
      onReady?.();
    }
    scheduleNext();
  };

  const onVisibilityChange = () => {
    if (!document.hidden && !externalPaused && !disposed) {
      clock.getDelta();
      scheduleNext();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  tick();

  return {
    setReducedMotion: (reduced: boolean) => {
      reducedMotion = reduced;
    },
    setPaused: (paused: boolean) => {
      if (externalPaused === paused) return;
      externalPaused = paused;
      if (!paused && !document.hidden && !disposed) {
        clock.getDelta();
        scheduleNext();
      }
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      aircraft.dispose();
      envTex.dispose();
      skyTex.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
