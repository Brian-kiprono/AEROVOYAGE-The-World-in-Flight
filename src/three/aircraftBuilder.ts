import * as THREE from 'three';
import { LIVERY_SCHEMES, LiveryScheme } from '../data/aircraft';

export type AircraftVariant =
  | 'widebody'
  | 'narrowbody'
  | 'regional'
  | 'private'
  | 'turboprop'
  | 'supersonic';

export interface ProceduralAircraftHandle {
  group: THREE.Group;
  setLivery: (scheme: LiveryScheme) => void;
  setGearExtension: (amount: number) => void;
  setLightsEnabled: (enabled: boolean) => void;
  updateAnimation: (elapsed: number, delta: number, throttle?: number) => void;
  dispose: () => void;
}

/**
 * Lightweight 1024x512 procedural livery + passenger window + panel-line canvas texture
 * (4x lighter GPU memory and 4x faster paint than 2048x1024 while staying razor-sharp).
 */
function createFuselageTexture(scheme: LiveryScheme, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = scheme.fuselageTop;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = scheme.fuselageBelly;
  ctx.fillRect(0, 0, canvas.width, 112);
  ctx.fillRect(0, canvas.height - 112, canvas.width, 112);

  ctx.fillStyle = scheme.accentStripe;
  ctx.fillRect(70, 110, canvas.width - 100, 13);
  ctx.fillRect(70, canvas.height - 123, canvas.width - 100, 13);

  ctx.strokeStyle = 'rgba(100, 116, 139, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 90; x < canvas.width - 70; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  ctx.fillStyle = scheme.tailColor;
  ctx.beginPath();
  ctx.moveTo(800, 110);
  ctx.lineTo(canvas.width, 180);
  ctx.lineTo(canvas.width, 0);
  ctx.lineTo(760, 0);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(800, canvas.height - 110);
  ctx.lineTo(canvas.width, canvas.height - 180);
  ctx.lineTo(canvas.width, canvas.height);
  ctx.lineTo(760, canvas.height);
  ctx.closePath();
  ctx.fill();

  const drawWindowBelt = (centerY: number) => {
    for (let x = 175; x < 815; x += 15) {
      if ((x > 232 && x < 262) || (x > 480 && x < 508) || (x > 735 && x < 762)) continue;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(x, centerY - 6, 8, 12, 3);
      ctx.fill();
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.roundRect(x + 1.5, centerY - 4.5, 5, 9, 2);
      ctx.fill();
    }
  };
  drawWindowBelt(162);
  drawWindowBelt(canvas.height - 162);

  const drawDoor = (x: number, yCenter: number) => {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, yCenter - 21, 17, 42, 4);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x + 6, yCenter - 13, 5, 7);
  };
  [239, 486, 740].forEach((dx) => {
    drawDoor(dx, 152);
    drawDoor(dx, canvas.height - 152);
  });

  ctx.fillStyle = '#060b14';
  const drawCockpitWindow = (y0: number, y1: number, x0: number, x1: number) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y0 + 7);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x0, y1 - 4);
    ctx.closePath();
    ctx.fill();
  };
  drawCockpitWindow(217, 252, 81, 115);
  drawCockpitWindow(260, 294, 81, 115);
  drawCockpitWindow(187, 214, 112, 148);
  drawCockpitWindow(298, 325, 112, 148);

  ctx.save();
  ctx.fillStyle = '#0f172a';
  ctx.font = '600 17px Outfit, sans-serif';
  ctx.fillText('AEROVOYAGE', 280, 202);
  ctx.restore();

  ctx.save();
  ctx.translate(410, canvas.height - 190);
  ctx.scale(-1, -1);
  ctx.fillStyle = '#0f172a';
  ctx.font = '600 17px Outfit, sans-serif';
  ctx.fillText('AEROVOYAGE', 0, 0);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createLoftedFuselageGeometry(variant: AircraftVariant): THREE.BufferGeometry {
  const lengthScale =
    variant === 'supersonic' ? 1.18 : variant === 'narrowbody' ? 0.86 : variant === 'regional' ? 0.74 : variant === 'private' ? 0.68 : variant === 'turboprop' ? 0.64 : 1.0;
  const radiusScale =
    variant === 'supersonic' ? 0.56 : variant === 'narrowbody' ? 0.78 : variant === 'regional' ? 0.68 : variant === 'private' ? 0.62 : variant === 'turboprop' ? 0.64 : 1.0;

  const stations: [number, number, number, number][] = [
    [10.6 * lengthScale, 0.01, 0.01, -0.35 * radiusScale],
    [10.25 * lengthScale, 0.34 * radiusScale, 0.32 * radiusScale, -0.28 * radiusScale],
    [9.65 * lengthScale, 0.68 * radiusScale, 0.64 * radiusScale, -0.18 * radiusScale],
    [8.85 * lengthScale, 0.96 * radiusScale, 0.95 * radiusScale, -0.06 * radiusScale],
    [7.7 * lengthScale, 1.14 * radiusScale, 1.18 * radiusScale, 0.0],
    [5.8 * lengthScale, 1.18 * radiusScale, 1.24 * radiusScale, 0.0],
    [1.0 * lengthScale, 1.18 * radiusScale, 1.24 * radiusScale, 0.0],
    [-4.2 * lengthScale, 1.16 * radiusScale, 1.22 * radiusScale, 0.02 * radiusScale],
    [-6.9 * lengthScale, 0.96 * radiusScale, 1.04 * radiusScale, 0.12 * radiusScale],
    [-9.2 * lengthScale, 0.52 * radiusScale, 0.64 * radiusScale, 0.28 * radiusScale],
    [-10.8 * lengthScale, 0.16 * radiusScale, 0.22 * radiusScale, 0.42 * radiusScale],
    [-11.15 * lengthScale, 0.01, 0.01, 0.44 * radiusScale]
  ];

  const radialSegs = 26;
  const ringCount = stations.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < ringCount; i++) {
    const [z, rx, ry, yOff] = stations[i];
    const u = i / (ringCount - 1);
    for (let j = 0; j <= radialSegs; j++) {
      const v = j / radialSegs;
      const theta = v * Math.PI * 2;
      const x = Math.sin(theta) * rx;
      const y = -Math.cos(theta) * ry + yOff;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < ringCount - 1; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createSweptWingGeometry(variant: AircraftVariant): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  if (variant === 'supersonic') {
    shape.moveTo(0.4, 5.2);
    shape.lineTo(0.6, -5.8);
    shape.lineTo(5.8, -6.4);
    shape.lineTo(2.4, -0.5);
    shape.closePath();
  } else {
    const span =
      variant === 'narrowbody' ? 7.6 : variant === 'regional' ? 6.8 : variant === 'private' ? 6.4 : variant === 'turboprop' ? 6.9 : 9.4;
    shape.moveTo(0.55, 2.6);
    shape.lineTo(span, -1.5);
    shape.lineTo(span, -2.85);
    shape.lineTo(0.55, -1.6);
    shape.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 2
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createTurbofanUnit(
  cowlMat: THREE.Material,
  chromeMat: THREE.Material,
  bladeMat: THREE.Material,
  accentMat: THREE.Material,
  shared: {
    cowlGeo: THREE.BufferGeometry;
    lipGeo: THREE.BufferGeometry;
    coreGeo: THREE.BufferGeometry;
    spinnerGeo: THREE.BufferGeometry;
    tipRingGeo: THREE.BufferGeometry;
    bladeGeo: THREE.BufferGeometry;
    pylonGeo: THREE.BufferGeometry;
  }
): { unit: THREE.Group; fanDisk: THREE.Group } {
  const unit = new THREE.Group();

  const cowlMesh = new THREE.Mesh(shared.cowlGeo, cowlMat);
  cowlMesh.castShadow = true;
  cowlMesh.receiveShadow = true;
  unit.add(cowlMesh);

  const lipMesh = new THREE.Mesh(shared.lipGeo, chromeMat);
  lipMesh.position.z = 0.91;
  unit.add(lipMesh);

  const coreMesh = new THREE.Mesh(shared.coreGeo, chromeMat);
  coreMesh.position.z = -1.1;
  unit.add(coreMesh);

  const fanDisk = new THREE.Group();
  fanDisk.position.z = 0.52;

  const spinner = new THREE.Mesh(shared.spinnerGeo, cowlMat);
  spinner.position.z = 0.16;
  fanDisk.add(spinner);

  const tipRing = new THREE.Mesh(shared.tipRingGeo, accentMat);
  tipRing.position.z = 0.14;
  fanDisk.add(tipRing);

  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const bladePivot = new THREE.Group();
    bladePivot.rotation.z = angle;
    const blade = new THREE.Mesh(shared.bladeGeo, bladeMat);
    blade.position.y = 0.28;
    blade.rotation.y = 0.48;
    bladePivot.add(blade);
    fanDisk.add(bladePivot);
  }
  unit.add(fanDisk);

  const pylonMesh = new THREE.Mesh(shared.pylonGeo, cowlMat);
  pylonMesh.position.set(0, 0.64, 0.1);
  pylonMesh.castShadow = true;
  unit.add(pylonMesh);

  return { unit, fanDisk };
}

export function buildProceduralAircraft(
  initialLivery: LiveryScheme = LIVERY_SCHEMES[0],
  maxAnisotropy = 4,
  variant: AircraftVariant = 'widebody'
): ProceduralAircraftHandle {
  const group = new THREE.Group();

  const fuselageTex = createFuselageTexture(initialLivery, maxAnisotropy);
  const fuselageMat = new THREE.MeshPhysicalMaterial({
    map: fuselageTex,
    roughness: 0.26,
    metalness: 0.18,
    clearcoat: 0.75,
    clearcoatRoughness: 0.14
  });

  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.3,
    metalness: 0.32,
    clearcoat: 0.45
  });

  const tailMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialLivery.tailColor),
    roughness: 0.25,
    metalness: 0.25,
    clearcoat: 0.75
  });

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialLivery.accentStripe),
    roughness: 0.24,
    metalness: 0.3,
    clearcoat: 0.8
  });

  const cowlMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialLivery.engineCowl),
    roughness: 0.28,
    metalness: 0.45,
    clearcoat: 0.7
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.16,
    metalness: 0.92
  });

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.3,
    metalness: 0.82
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.88,
    metalness: 0.05
  });

  const strutMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.25,
    metalness: 0.85
  });

  // 1. Fuselage
  const fuselageGeo = createLoftedFuselageGeometry(variant);
  const fuselageMesh = new THREE.Mesh(fuselageGeo, fuselageMat);
  fuselageMesh.castShadow = true;
  fuselageMesh.receiveShadow = true;
  group.add(fuselageMesh);

  const fairingGeo = new THREE.CapsuleGeometry(0.95, 4.4, 6, 14);
  fairingGeo.rotateX(Math.PI / 2);
  fairingGeo.scale(1.22, 0.46, 1.0);
  const fairingMesh = new THREE.Mesh(fairingGeo, cowlMat);
  fairingMesh.position.set(0, -0.92, 0.3);
  fairingMesh.castShadow = true;
  group.add(fairingMesh);

  // 2. Wings
  const wingGeo = createSweptWingGeometry(variant);
  const wingElevation = variant === 'turboprop' ? 0.82 : -0.45;
  const dihedral = variant === 'turboprop' ? -0.02 : 0.085;

  const starboardWing = new THREE.Mesh(wingGeo, wingMat);
  starboardWing.position.set(0.35, wingElevation, 0);
  starboardWing.rotation.z = dihedral;
  starboardWing.castShadow = true;
  starboardWing.receiveShadow = true;
  group.add(starboardWing);

  const portWing = new THREE.Mesh(wingGeo, wingMat);
  portWing.scale.x = -1;
  portWing.position.set(-0.35, wingElevation, 0);
  portWing.rotation.z = -dihedral;
  portWing.castShadow = true;
  portWing.receiveShadow = true;
  group.add(portWing);

  const canoeGeo = new THREE.CapsuleGeometry(0.08, 0.9, 4, 8);
  canoeGeo.rotateX(Math.PI / 2);
  if (variant !== 'supersonic') {
    [2.6, 4.5, 6.4].forEach((wx, idx) => {
      const zPos = -1.2 - idx * 0.48;
      const yPos = wingElevation - 0.14 + wx * Math.sin(dihedral);
      const rightCanoe = new THREE.Mesh(canoeGeo, wingMat);
      rightCanoe.position.set(wx, yPos, zPos);
      const leftCanoe = new THREE.Mesh(canoeGeo, wingMat);
      leftCanoe.position.set(-wx, yPos, zPos);
      group.add(rightCanoe, leftCanoe);
    });
  }

  let wingletGeo: THREE.BufferGeometry | null = null;
  if (variant !== 'supersonic' && variant !== 'turboprop') {
    const wingSpanX = variant === 'narrowbody' ? 7.9 : variant === 'regional' ? 7.1 : variant === 'private' ? 6.7 : 9.7;
    const wingletShape = new THREE.Shape();
    wingletShape.moveTo(0, 0);
    wingletShape.lineTo(0.45, 1.05);
    wingletShape.lineTo(0.85, 1.05);
    wingletShape.lineTo(1.2, 0);
    wingletShape.closePath();

    wingletGeo = new THREE.ExtrudeGeometry(wingletShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 1
    });
    wingletGeo.rotateY(Math.PI / 2);

    const wingletY = wingElevation + wingSpanX * Math.sin(dihedral);
    const stbdWinglet = new THREE.Mesh(wingletGeo, accentMat);
    stbdWinglet.position.set(wingSpanX - 0.15, wingletY, -1.65);
    stbdWinglet.rotation.z = -0.22;
    const portWinglet = new THREE.Mesh(wingletGeo, accentMat);
    portWinglet.position.set(-(wingSpanX - 0.15), wingletY, -1.65);
    portWinglet.rotation.z = 0.22;
    group.add(stbdWinglet, portWinglet);
  }

  // 3. Engines (shared geometries across both nacelles)
  const cowlPoints = [
    new THREE.Vector2(0.52, 0.95),
    new THREE.Vector2(0.62, 0.86),
    new THREE.Vector2(0.68, 0.35),
    new THREE.Vector2(0.66, -0.45),
    new THREE.Vector2(0.55, -1.05),
    new THREE.Vector2(0.46, -1.05),
    new THREE.Vector2(0.54, -0.3),
    new THREE.Vector2(0.54, 0.72),
    new THREE.Vector2(0.5, 0.92),
    new THREE.Vector2(0.52, 0.95)
  ];
  const cowlGeo = new THREE.LatheGeometry(cowlPoints, 20);
  cowlGeo.rotateX(Math.PI / 2);
  const lipGeo = new THREE.TorusGeometry(0.57, 0.055, 10, 22);
  const coreGeo = new THREE.ConeGeometry(0.32, 0.95, 16);
  coreGeo.rotateX(-Math.PI / 2);
  const spinnerGeo = new THREE.ConeGeometry(0.17, 0.36, 14);
  spinnerGeo.rotateX(Math.PI / 2);
  const tipRingGeo = new THREE.TorusGeometry(0.11, 0.012, 6, 14);
  const bladeGeo = new THREE.BoxGeometry(0.08, 0.44, 0.02);

  const pylonShape = new THREE.Shape();
  pylonShape.moveTo(0, 0);
  pylonShape.lineTo(1.2, 0.1);
  pylonShape.lineTo(1.5, 0.72);
  pylonShape.lineTo(-0.3, 0.65);
  pylonShape.closePath();
  const pylonGeo = new THREE.ExtrudeGeometry(pylonShape, {
    depth: 0.14,
    bevelEnabled: false
  });
  pylonGeo.center();
  pylonGeo.rotateY(Math.PI / 2);

  const engineShared = { cowlGeo, lipGeo, coreGeo, spinnerGeo, tipRingGeo, bladeGeo, pylonGeo };
  const fanDisks: THREE.Group[] = [];
  const engineMountPos: [number, number, number][] =
    variant === 'private'
      ? [[1.25, 0.35, -5.8], [-1.25, 0.35, -5.8]]
      : variant === 'turboprop'
        ? [[2.65, 0.72, 1.2], [-2.65, 0.72, 1.2]]
        : variant === 'supersonic'
          ? [[1.95, -0.68, -2.5], [-1.95, -0.68, -2.5]]
          : [[3.55, -0.95, 1.4], [-3.55, -0.95, 1.4]];

  const engineScale =
    variant === 'private' ? 0.65 : variant === 'narrowbody' ? 0.85 : variant === 'regional' ? 0.78 : variant === 'turboprop' ? 0.55 : 1.0;

  for (const [ex, ey, ez] of engineMountPos) {
    const { unit, fanDisk } = createTurbofanUnit(cowlMat, chromeMat, bladeMat, accentMat, engineShared);
    unit.position.set(ex, ey, ez);
    unit.scale.setScalar(engineScale);
    group.add(unit);
    fanDisks.push(fanDisk);
  }

  // 4. Empennage
  const tailZ = variant === 'private' ? -6.8 : -9.4;
  const vTailShape = new THREE.Shape();
  vTailShape.moveTo(0, 0);
  vTailShape.lineTo(1.75, 0);
  vTailShape.lineTo(3.2, 3.35);
  vTailShape.lineTo(2.15, 3.35);
  vTailShape.closePath();

  const vTailGeo = new THREE.ExtrudeGeometry(vTailShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 1
  });
  vTailGeo.center();
  vTailGeo.rotateY(-Math.PI / 2);
  const vTail = new THREE.Mesh(vTailGeo, tailMat);
  vTail.position.set(0, 2.05, tailZ + 0.35);
  vTail.castShadow = true;
  group.add(vTail);

  const hTailShape = new THREE.Shape();
  hTailShape.moveTo(0.25, 1.1);
  hTailShape.lineTo(3.6, -0.5);
  hTailShape.lineTo(3.6, -1.2);
  hTailShape.lineTo(0.25, -0.4);
  hTailShape.closePath();

  const hTailGeo = new THREE.ExtrudeGeometry(hTailShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 1
  });
  hTailGeo.rotateX(-Math.PI / 2);

  const hTailY = variant === 'private' || variant === 'turboprop' ? 3.55 : 0.62;
  const hTailZ = variant === 'private' || variant === 'turboprop' ? tailZ - 0.35 : tailZ;

  const hTailR = new THREE.Mesh(hTailGeo, wingMat);
  hTailR.position.set(0, hTailY, hTailZ);
  hTailR.rotation.z = 0.09;
  const hTailL = new THREE.Mesh(hTailGeo, wingMat);
  hTailL.scale.x = -1;
  hTailL.position.set(0, hTailY, hTailZ);
  hTailL.rotation.z = -0.09;
  group.add(hTailR, hTailL);

  // 5. Retractable Landing Gear (shared geometries)
  const gearGroup = new THREE.Group();
  const wheelGeo = new THREE.CylinderGeometry(0.29, 0.29, 0.18, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.2, 12);
  rimGeo.rotateZ(Math.PI / 2);
  const noseStrutGeo = new THREE.CylinderGeometry(0.075, 0.065, 1.15, 10);
  const mainStrutGeo = new THREE.CylinderGeometry(0.1, 0.085, 1.25, 10);
  const bogieBeamGeo = new THREE.BoxGeometry(0.12, 0.12, 0.95);

  const buildWheelPair = (xSpread: number, scale = 1) => {
    const pair = new THREE.Group();
    [-xSpread, xSpread].forEach((xOff) => {
      const tire = new THREE.Mesh(wheelGeo, tireMat);
      tire.scale.setScalar(scale);
      tire.position.x = xOff;
      const rim = new THREE.Mesh(rimGeo, strutMat);
      rim.scale.setScalar(scale);
      rim.position.x = xOff;
      pair.add(tire, rim);
    });
    return pair;
  };

  const noseGearPivot = new THREE.Group();
  noseGearPivot.position.set(0, -1.0, 7.2);
  const noseStrut = new THREE.Mesh(noseStrutGeo, strutMat);
  noseStrut.position.y = -0.55;
  const noseWheels = buildWheelPair(0.17, 0.78);
  noseWheels.position.y = -1.12;
  noseGearPivot.add(noseStrut, noseWheels);
  gearGroup.add(noseGearPivot);

  const buildMainBogie = (xSide: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xSide, -0.95, -0.55);
    const mainStrut = new THREE.Mesh(mainStrutGeo, strutMat);
    mainStrut.position.y = -0.6;
    const bogieBeam = new THREE.Mesh(bogieBeamGeo, strutMat);
    bogieBeam.position.y = -1.2;
    const frontPair = buildWheelPair(0.24, 1.0);
    frontPair.position.set(0, -1.22, 0.36);
    const rearPair = buildWheelPair(0.24, 1.0);
    rearPair.position.set(0, -1.22, -0.36);
    pivot.add(mainStrut, bogieBeam, frontPair, rearPair);
    return pivot;
  };

  const rightMainGear = buildMainBogie(1.55);
  const leftMainGear = buildMainBogie(-1.55);
  gearGroup.add(rightMainGear, leftMainGear);
  group.add(gearGroup);

  // 6. Exterior Navigation & Beacon Lights (shared sphere geometry)
  const lightsGroup = new THREE.Group();
  const beaconGeo = new THREE.SphereGeometry(0.065, 8, 8);
  const makeBeacon = (color: number, x: number, y: number, z: number) => {
    const mat = new THREE.MeshBasicMaterial({ color });
    const mesh = new THREE.Mesh(beaconGeo, mat);
    mesh.position.set(x, y, z);
    lightsGroup.add(mesh);
    return mesh;
  };

  const portNav = makeBeacon(0xef4444, -9.55, 0.5, -1.9);
  const stbdNav = makeBeacon(0x22c55e, 9.55, 0.5, -1.9);
  const topBeacon = makeBeacon(0xef4444, 0, 1.28, 1.4);
  const bellyBeacon = makeBeacon(0xef4444, 0, -1.3, 0.8);
  const tailStrobe = makeBeacon(0xf8fafc, 0, 3.7, tailZ - 0.8);
  group.add(lightsGroup);

  let lightsEnabled = true;

  const setLivery = (scheme: LiveryScheme) => {
    const nextTex = createFuselageTexture(scheme, maxAnisotropy);
    fuselageMat.map?.dispose();
    fuselageMat.map = nextTex;
    fuselageMat.needsUpdate = true;
    tailMat.color.set(scheme.tailColor);
    accentMat.color.set(scheme.accentStripe);
    cowlMat.color.set(scheme.engineCowl);
  };

  const setGearExtension = (amount: number) => {
    const clamped = THREE.MathUtils.clamp(amount, 0, 1);
    const retractedRot = 1 - clamped;
    noseGearPivot.rotation.x = -retractedRot * 1.48;
    rightMainGear.rotation.z = -retractedRot * 1.48;
    leftMainGear.rotation.z = retractedRot * 1.48;
    gearGroup.visible = clamped > 0.03;
  };

  const setLightsEnabled = (enabled: boolean) => {
    lightsEnabled = enabled;
    lightsGroup.visible = enabled;
  };

  const updateAnimation = (elapsed: number, delta: number, throttle = 0.75) => {
    const fanSpeed = (6 + throttle * 22) * delta;
    for (const disk of fanDisks) {
      disk.rotation.z += fanSpeed;
    }
    if (lightsEnabled) {
      const beaconPulse = Math.sin(elapsed * 5.2) > 0.65;
      const strobeFlash = Math.sin(elapsed * 9.0) > 0.82;
      topBeacon.visible = beaconPulse;
      bellyBeacon.visible = beaconPulse;
      tailStrobe.visible = strobeFlash;
      portNav.visible = true;
      stbdNav.visible = true;
    }
  };

  const dispose = () => {
    fuselageMat.map?.dispose();
    [
      fuselageGeo,
      fairingGeo,
      wingGeo,
      canoeGeo,
      wingletGeo,
      cowlGeo,
      lipGeo,
      coreGeo,
      spinnerGeo,
      tipRingGeo,
      bladeGeo,
      pylonGeo,
      vTailGeo,
      hTailGeo,
      wheelGeo,
      rimGeo,
      noseStrutGeo,
      mainStrutGeo,
      bogieBeamGeo,
      beaconGeo
    ].forEach((g) => g?.dispose());
    [
      fuselageMat,
      wingMat,
      tailMat,
      accentMat,
      cowlMat,
      chromeMat,
      bladeMat,
      tireMat,
      strutMat
    ].forEach((m) => m.dispose());
  };

  return {
    group,
    setLivery,
    setGearExtension,
    setLightsEnabled,
    updateAnimation,
    dispose
  };
}
