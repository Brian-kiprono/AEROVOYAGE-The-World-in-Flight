import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DESTINATIONS, Destination } from '../data/destinations';
import { afterDraw, createStudioRenderer, disposeObject3D, QualityPreference } from './webglUtils';

export interface WorldGlobeController {
  focusDestination: (destId: string) => void;
  setRoute: (fromId: string | null, toId: string | null) => void;
  setAutoRotate: (enabled: boolean) => void;
  dispose: () => void;
}

const GLOBE_RADIUS = 5.0;

/**
 * Converts lat/lng in degrees to 3D Cartesian coordinates on sphere.
 */
function latLngToVector3(lat: number, lng: number, radius: number, out = new THREE.Vector3()): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  out.x = -(radius * Math.sin(phi) * Math.cos(theta));
  out.z = radius * Math.sin(phi) * Math.sin(theta);
  out.y = radius * Math.cos(phi);
  return out;
}

/**
 * Simplified accurate continental & island polygons [lng, lat] for crisp equirectangular Earth texture.
 */
const WORLD_POLYGONS: [number, number][][] = [
  // North America
  [[-168, 66], [-156, 71], [-140, 70], [-124, 71], [-95, 70], [-80, 63], [-64, 60], [-55, 52], [-66, 44], [-75, 36], [-81, 25], [-83, 30], [-90, 29], [-97, 26], [-96, 19], [-88, 21], [-83, 14], [-78, 8], [-82, 8], [-92, 14], [-105, 20], [-112, 28], [-117, 32], [-124, 42], [-124, 49], [-134, 57], [-152, 60], [-164, 55]],
  // Greenland
  [[-55, 60], [-42, 60], [-22, 70], [-18, 81], [-50, 83], [-72, 77], [-54, 68]],
  // South America
  [[-78, 9], [-71, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -14], [-40, -22], [-48, -26], [-53, -34], [-63, -40], [-67, -50], [-69, -55], [-74, -52], [-73, -42], [-71, -30], [-70, -18], [-77, -12], [-81, -5], [-79, 2]],
  // Europe
  [[-9, 37], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [9, 58], [5, 62], [16, 69], [28, 71], [44, 67], [60, 68], [60, 52], [46, 46], [39, 45], [30, 46], [28, 41], [23, 38], [16, 38], [12, 42], [9, 44], [3, 43], [-5, 36]],
  // UK & Ireland
  [[-6, 50], [1.5, 51], [-1.5, 55], [-5, 58], [-6, 55]],
  [[-10, 52], [-6, 52], [-6, 55], [-10, 54]],
  // Iceland
  [[-24, 64], [-14, 64], [-14, 66.5], [-24, 66.5]],
  // Africa
  [[-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [24, 32], [32, 31], [38, 22], [43, 12], [51, 12], [49, 4], [41, -2], [40, -11], [35, -20], [33, -26], [26, -34], [18, -35], [15, -26], [12, -16], [13, -6], [9, 4], [2, 6], [-8, 5], [-15, 11]],
  // Madagascar
  [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
  // Asia & Middle East
  [[27, 41], [36, 37], [35, 31], [34, 28], [43, 13], [54, 17], [59, 22], [56, 26], [49, 29], [56, 27], [67, 24], [73, 20], [77, 8], [81, 16], [88, 22], [96, 16], [100, 13], [104, 2], [104, 10], [109, 13], [108, 21], [121, 24], [122, 31], [119, 36], [122, 39], [129, 35], [129, 41], [140, 46], [142, 54], [160, 58], [178, 66], [165, 70], [135, 71], [105, 76], [80, 73], [60, 69], [58, 50], [48, 42], [40, 42]],
  // Japan
  [[130, 31], [136, 34], [141, 37], [145, 44], [140, 44], [136, 37], [131, 34]],
  // Sumatra / Borneo / Java
  [[95, 5], [105, -6], [106, -5], [99, 2]],
  [[109, -3], [118, -3], [118, 6], [110, 2]],
  // Australia
  [[114, -22], [122, -17], [130, -12], [136, -12], [136, -15], [142, -11], [146, -18], [153, -27], [150, -37], [141, -38], [135, -34], [126, -32], [115, -34], [114, -27]],
  // New Zealand
  [[167, -46], [174, -41], [178, -37], [173, -35], [171, -43]]
];

function createEarthTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Deep ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0, '#091526');
  oceanGrad.addColorStop(0.2, '#07182e');
  oceanGrad.addColorStop(0.5, '#08203c');
  oceanGrad.addColorStop(0.8, '#07182e');
  oceanGrad.addColorStop(1, '#091526');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle bathymetric grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  for (let lng = -165; lng <= 165; lng += 15) {
    const x = ((lng + 180) / 360) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Draw continents
  ctx.fillStyle = '#1b2b42';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.2;

  for (const poly of WORLD_POLYGONS) {
    ctx.beginPath();
    poly.forEach(([lng, lat], idx) => {
      const x = ((lng + 180) / 360) * w;
      const y = ((90 - lat) / 180) * h;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Subtle urban light clusters around destinations
  for (const d of DESTINATIONS) {
    const x = ((d.lng + 180) / 360) * w;
    const y = ((90 - d.lat) / 180) * h;
    const glow = ctx.createRadialGradient(x, y, 0.5, x, y, 12);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.55)');
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function mountWorldGlobeScene(
  container: HTMLElement,
  options: {
    quality: QualityPreference;
    selectedDestinationId: string | null;
    onSelectDestination: (dest: Destination) => void;
  }
): WorldGlobeController {
  const { renderer, isSoftwareGl, maxAnisotropy, applyEnvironment } = createStudioRenderer(
    container,
    options.quality
  );

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040812);
  const envTex = applyEnvironment(scene);

  const camera = new THREE.PerspectiveCamera(
    38,
    (container.clientWidth || 1) / (container.clientHeight || 1),
    0.1,
    150
  );
  camera.position.set(0, 4.5, 14.8);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 8.2;
  controls.maxDistance = 24;
  controls.rotateSpeed = 0.65;

  // Lighting
  const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.9);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfef3c7, 2.0);
  sun.position.set(16, 10, 14);
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0x38bdf8, 1.0);
  rim.position.set(-14, -6, -12);
  scene.add(rim);

  // Subtle starfield
  const starCount = isSoftwareGl ? 180 : 350;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 45 + Math.random() * 40;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starPos[i * 3 + 2] = r * Math.cos(phi);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.14, transparent: true, opacity: 0.7 });
  scene.add(new THREE.Points(starGeo, starMat));

  // Earth Sphere
  const earthTex = createEarthTexture(maxAnisotropy);
  const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 44, 32);
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthTex,
    roughness: 0.62,
    metalness: 0.15
  });
  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  scene.add(earthMesh);

  // Atmospheric Rim Glow Halo
  const atmosGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.045, 32, 24);
  const atmosMat = new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float intensity = pow(0.68 - dot(vNormal, normalize(vViewPos)), 3.2);
        gl_FragColor = vec4(0.22, 0.74, 0.97, 1.0) * intensity * 0.95;
      }
    `,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false
  });
  scene.add(new THREE.Mesh(atmosGeo, atmosMat));

  // Destination Pins
  const pinGroup = new THREE.Group();
  const pinMeshes: THREE.Mesh[] = [];
  const pinGeo = new THREE.SphereGeometry(0.11, 14, 14);
  const ringGeo = new THREE.RingGeometry(0.14, 0.2, 24);

  DESTINATIONS.forEach((dest) => {
    const pos = latLngToVector3(dest.lat, dest.lng, GLOBE_RADIUS + 0.04);
    const pinMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const pin = new THREE.Mesh(pinGeo, pinMat);
    pin.position.copy(pos);
    pin.userData.destination = dest;
    pin.layers.set(1);
    pinGroup.add(pin);
    pinMeshes.push(pin);

    // Subtle surface ring oriented radially outward
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(pos);
    ring.lookAt(pos.clone().multiplyScalar(2));
    pinGroup.add(ring);
  });
  scene.add(pinGroup);

  // Active Flight Route Arc & Miniature Animated Plane
  let routeMesh: THREE.Mesh | null = null;
  let routeCurve: THREE.CatmullRomCurve3 | null = null;
  let routeProgress = 0;

  const miniPlane = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 8), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
  body.rotation.x = Math.PI / 2;
  const wings = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.1), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  miniPlane.add(body, wings);
  miniPlane.visible = false;
  scene.add(miniPlane);

  const clearRoute = () => {
    if (routeMesh) {
      scene.remove(routeMesh);
      routeMesh.geometry.dispose();
      (routeMesh.material as THREE.Material).dispose();
      routeMesh = null;
    }
    routeCurve = null;
    miniPlane.visible = false;
  };

  const buildRoute = (fromDest: Destination, toDest: Destination) => {
    clearRoute();
    const p1 = latLngToVector3(fromDest.lat, fromDest.lng, GLOBE_RADIUS + 0.05);
    const p2 = latLngToVector3(toDest.lat, toDest.lng, GLOBE_RADIUS + 0.05);

    const chordDist = p1.distanceTo(p2);
    const arcLift = Math.min(2.1, 0.35 + chordDist * 0.24);
    const points: THREE.Vector3[] = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const pt = new THREE.Vector3().lerpVectors(p1, p2, t).normalize();
      const elevation = Math.sin(t * Math.PI) * arcLift;
      pt.multiplyScalar(GLOBE_RADIUS + 0.05 + elevation);
      points.push(pt);
    }

    routeCurve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(routeCurve, 64, 0.032, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.92
    });
    routeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    scene.add(routeMesh);

    routeProgress = 0;
    miniPlane.visible = true;
  };

  // Camera focus transition
  const camTransition = {
    active: false,
    pos: new THREE.Vector3()
  };
  let autoRotate = true;

  controls.addEventListener('start', () => {
    camTransition.active = false;
    autoRotate = false;
  });

  const focusVector = (dir: THREE.Vector3) => {
    const dist = camera.position.length();
    camTransition.pos.copy(dir.clone().normalize().multiplyScalar(Math.max(10.5, Math.min(15.5, dist))));
    camTransition.active = true;
    autoRotate = false;
  };

  // Raycast destination click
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
    const hits = raycaster.intersectObjects(pinMeshes, false);
    if (hits.length > 0 && hits[0].object.userData.destination) {
      const dest = hits[0].object.userData.destination as Destination;
      options.onSelectDestination(dest);
      focusVector(latLngToVector3(dest.lat, dest.lng, GLOBE_RADIUS));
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

  // Initial focus if destination provided
  if (options.selectedDestinationId) {
    const d = DESTINATIONS.find((x) => x.id === options.selectedDestinationId);
    if (d) {
      const dir = latLngToVector3(d.lat, d.lng, GLOBE_RADIUS);
      camera.position.copy(dir.normalize().multiplyScalar(14.5));
    }
  }

  const clock = new THREE.Clock();
  let frameId = 0;
  let disposed = false;
  const _planePos = new THREE.Vector3();
  const _planeNext = new THREE.Vector3();

  const tick = () => {
    if (disposed || document.hidden) return;
    const delta = Math.min(clock.getDelta(), 0.1);

    if (camTransition.active) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, camTransition.pos.x, 4.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camTransition.pos.y, 4.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camTransition.pos.z, 4.2, delta);
      if (camera.position.distanceTo(camTransition.pos) < 0.08) {
        camTransition.active = false;
      }
    }

    controls.autoRotate = autoRotate && !isSoftwareGl && !camTransition.active;
    controls.autoRotateSpeed = 0.55;
    controls.update();

    // Animate miniature aircraft along active route curve
    if (routeCurve) {
      routeProgress = (routeProgress + delta * 0.14) % 1;
      routeCurve.getPointAt(routeProgress, _planePos);
      routeCurve.getPointAt(Math.min(1, routeProgress + 0.015), _planeNext);
      miniPlane.position.copy(_planePos);
      miniPlane.up.copy(_planePos).normalize();
      miniPlane.lookAt(_planeNext);
    }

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
    focusDestination: (destId: string) => {
      const d = DESTINATIONS.find((x) => x.id === destId);
      if (!d) return;
      focusVector(latLngToVector3(d.lat, d.lng, GLOBE_RADIUS));
    },
    setRoute: (fromId: string | null, toId: string | null) => {
      if (!fromId || !toId || fromId === toId) {
        clearRoute();
        return;
      }
      const fromD = DESTINATIONS.find((d) => d.id === fromId);
      const toD = DESTINATIONS.find((d) => d.id === toId);
      if (!fromD || !toD) return;
      buildRoute(fromD, toD);
      // Focus midpoint between departure and arrival
      const mid = latLngToVector3(fromD.lat, fromD.lng, 1).add(
        latLngToVector3(toD.lat, toD.lng, 1)
      );
      if (mid.lengthSq() > 0.01) {
        focusVector(mid);
      }
    },
    setAutoRotate: (enabled: boolean) => {
      autoRotate = enabled;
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
      earthTex.dispose();
      envTex.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
