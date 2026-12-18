import * as THREE from 'three';
import type { SpecimenModelType } from '../types/botanical';
import {
  createBonsaiSprayTextures,
  createBotanicalLeafTextures,
  createOrganicSurfaceTextures,
  createStonePlanterTextures,
} from './proceduralTextures';

export interface SwayTarget {
  object: THREE.Object3D;
  baseRotX: number;
  baseRotZ: number;
  phase: number;
  speed: number;
  amplitude: number;
}

export interface BuiltBotanicalAsset {
  group: THREE.Group;
  swayTargets: SwayTarget[];
  textures: THREE.Texture[];
  dispose: () => void;
}

export function createCurvedLeafGeometry(
  width: number,
  length: number,
  droop = 0.32,
  cup = 0.08
): THREE.BufferGeometry {
  const segW = 8;
  const segL = 14;
  // Build flat in XY, shift base to y=0, then lay forward onto +Z with +Y upward
  const geo = new THREE.PlaneGeometry(width, length, segW, segL);
  geo.translate(0, length * 0.5, 0);
  geo.rotateX(Math.PI * 0.5);
  // Note: rotateX(+PI/2) sends +Y -> +Z (tip outward) and +Z -> -Y; flip U/V normal cleanly by using -PI/2? Wait:
  // rotateX(-PI/2) sends +Y -> -Z. Instead let's orient tip along +Z directly:
  // With rotateX(+PI/2), y_new = -z_old (0), z_new = +y_old (0..length).
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const v = Math.max(0, Math.min(1, z / length)); // 0 at petiole, 1 at tip
    const u = x / (width * 0.5); // -1 to 1 across blade width

    // Gentle upward arch near base, natural downward botanical drape toward tip
    const archY =
      Math.sin(v * Math.PI * 0.72) * (length * 0.14) -
      Math.pow(v, 2.1) * (length * droop);
    // Subtle lateral V-cupping along midrib
    const cupY = Math.abs(u) * (width * cup) * Math.sin(v * Math.PI);
    const waveY = Math.sin(v * Math.PI * 3.0) * 0.012 * Math.abs(u);

    pos.setY(i, archY + cupY + waveY);
  }
  geo.computeVertexNormals();
  return geo;
}

function createFlutedVessel(
  style: 'travertine' | 'terracotta' | 'basalt' | 'bonsai-tray',
  radius: number,
  height: number,
  textures: THREE.Texture[]
): THREE.Group {
  const vesselGroup = new THREE.Group();

  const stoneStyle = style === 'bonsai-tray' ? 'basalt' : style;
  const stoneTex = createStonePlanterTextures(stoneStyle, textures);
  const soilTex = createOrganicSurfaceTextures('soil', textures);

  const potMat = new THREE.MeshStandardMaterial({
    map: stoneTex.map,
    bumpMap: stoneTex.bumpMap,
    bumpScale: style === 'terracotta' ? 0.015 : 0.012,
    roughness: style === 'bonsai-tray' ? 0.45 : 0.82,
    metalness: 0.04,
  });

  if (style === 'bonsai-tray') {
    const pts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(radius * 0.88, 0),
      new THREE.Vector2(radius * 0.96, height * 0.18),
      new THREE.Vector2(radius, height * 0.9),
      new THREE.Vector2(radius * 1.04, height),
      new THREE.Vector2(radius * 0.92, height),
      new THREE.Vector2(radius * 0.88, height * 0.25),
      new THREE.Vector2(0.01, height * 0.25),
    ];
    const geo = new THREE.LatheGeometry(pts, 48);
    geo.scale(1.22, 1, 0.88);
    const mesh = new THREE.Mesh(geo, potMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    vesselGroup.add(mesh);

    // Shallow moss/soil pad
    const mossMat = new THREE.MeshStandardMaterial({
      color: 0x2d4f32,
      bumpMap: soilTex.bumpMap,
      bumpScale: 0.025,
      roughness: 0.95,
    });
    const soilGeo = new THREE.CylinderGeometry(radius * 0.9, radius * 0.85, height * 0.72, 36);
    soilGeo.scale(1.2, 1, 0.86);
    const soilMesh = new THREE.Mesh(soilGeo, mossMat);
    soilMesh.position.y = height * 0.56;
    soilMesh.receiveShadow = true;
    vesselGroup.add(soilMesh);

    return vesselGroup;
  }

  // Standard tapered luxury architectural vessel
  const radialSegs = style === 'travertine' ? 64 : 44;
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(radius * 0.78, 0),
    new THREE.Vector2(radius * 0.82, height * 0.12),
    new THREE.Vector2(radius * 0.96, height * 0.65),
    new THREE.Vector2(radius, height * 0.96),
    new THREE.Vector2(radius * 0.98, height),
    new THREE.Vector2(radius * 0.88, height),
    new THREE.Vector2(radius * 0.84, height * 0.78),
    new THREE.Vector2(0.01, height * 0.78),
  ];
  const geo = new THREE.LatheGeometry(pts, radialSegs);

  // Add subtle architectural vertical flutes for travertine
  if (style === 'travertine') {
    const p = geo.attributes.position;
    const flutes = 28;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i);
      const vy = p.getY(i);
      const vz = p.getZ(i);
      const r = Math.hypot(vx, vz);
      if (r > radius * 0.72 && vy > height * 0.08 && vy < height * 0.92) {
        const angle = Math.atan2(vz, vx);
        const fluteWave = Math.cos(angle * flutes) * 0.012 * radius;
        const scale = (r + fluteWave) / r;
        p.setX(i, vx * scale);
        p.setZ(i, vz * scale);
      }
    }
    geo.computeVertexNormals();
  }

  const potMesh = new THREE.Mesh(geo, potMat);
  potMesh.castShadow = true;
  potMesh.receiveShadow = true;
  vesselGroup.add(potMesh);

  // Brass collar accent ring
  const brassTex = createStonePlanterTextures('brass', textures);
  const brassMat = new THREE.MeshStandardMaterial({
    map: brassTex.map,
    bumpMap: brassTex.bumpMap,
    bumpScale: 0.004,
    roughness: 0.32,
    metalness: 0.82,
  });
  const collarGeo = new THREE.TorusGeometry(radius * 0.985, radius * 0.018, 12, 48);
  collarGeo.rotateX(Math.PI / 2);
  const collar = new THREE.Mesh(collarGeo, brassMat);
  collar.position.y = height * 0.94;
  vesselGroup.add(collar);

  // Soil mound inside vessel
  const soilMat = new THREE.MeshStandardMaterial({
    map: soilTex.map,
    bumpMap: soilTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.95,
  });
  const soilGeo = new THREE.SphereGeometry(radius * 0.88, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
  soilGeo.scale(1, 0.22, 1);
  const soil = new THREE.Mesh(soilGeo, soilMat);
  soil.position.y = height * 0.82;
  soil.receiveShadow = true;
  vesselGroup.add(soil);

  return vesselGroup;
}

function createStemTube(
  points: THREE.Vector3[],
  radiusStart: number,
  radiusEnd: number,
  material: THREE.Material
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const tubularSegs = 28;
  const radialSegs = 14;
  const geo = new THREE.TubeGeometry(curve, tubularSegs, radiusStart, radialSegs, false);

  // Taper along length
  const pos = geo.attributes.position;
  const ringCount = radialSegs + 1;
  for (let t = 0; t <= tubularSegs; t++) {
    const center = curve.getPointAt(t / tubularSegs);
    const scale = THREE.MathUtils.lerp(1, radiusEnd / radiusStart, t / tubularSegs);
    for (let r = 0; r < ringCount; r++) {
      const idx = t * ringCount + r;
      const vx = pos.getX(idx) - center.x;
      const vy = pos.getY(idx) - center.y;
      const vz = pos.getZ(idx) - center.z;
      pos.setXYZ(idx, center.x + vx * scale, center.y + vy * scale, center.z + vz * scale);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildBotanicalSpecimen(
  type: SpecimenModelType,
  accentHex = '#2E6F4E',
  options?: { omitPot?: boolean }
): BuiltBotanicalAsset {
  const group = new THREE.Group();
  const swayTargets: SwayTarget[] = [];
  const textures: THREE.Texture[] = [];

  const barkTex = createOrganicSurfaceTextures('bark', textures);
  barkTex.map.repeat.set(2, 1);
  barkTex.bumpMap.repeat.set(2, 1);
  const barkMat = new THREE.MeshStandardMaterial({
    map: barkTex.map,
    bumpMap: barkTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.88,
  });

  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x2b5535,
    roughness: 0.56,
    metalness: 0.02,
  });

  if (type === 'monstera') {
    const potH = 0.72;
    const potR = 0.44;
    if (!options?.omitPot) {
      const vessel = createFlutedVessel('travertine', potR, potH, textures);
      group.add(vessel);

      // Subtle dark fibrous coir moss support tucked behind main stems
      const poleMat = new THREE.MeshStandardMaterial({
        map: barkTex.map,
        bumpMap: barkTex.bumpMap,
        bumpScale: 0.035,
        color: 0x5c4733,
        roughness: 0.96,
      });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.92, 14), poleMat);
      pole.position.set(0, potH + 0.36, -0.08);
      pole.castShadow = true;
      group.add(pole);
    }

    const leafTex = createBotanicalLeafTextures('monstera', textures, accentHex);
    const leafMat = new THREE.MeshPhysicalMaterial({
      map: leafTex.map,
      alphaMap: leafTex.alphaMap,
      bumpMap: leafTex.bumpMap,
      bumpScale: 0.015,
      roughnessMap: leafTex.roughnessMap,
      roughness: 0.34,
      clearcoat: 0.32,
      clearcoatRoughness: 0.3,
      sheen: 0.25,
      sheenColor: new THREE.Color(0x6da67b),
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    });

    const bladeConfigs = [
      { angle: 0.15, y: 0.92, len: 0.8, w: 0.72, reach: 0.58, tiltX: 0.12 },
      { angle: 1.05, y: 1.12, len: 0.86, w: 0.76, reach: 0.62, tiltX: 0.06 },
      { angle: 2.05, y: 1.02, len: 0.76, w: 0.68, reach: 0.54, tiltX: 0.15 },
      { angle: 2.95, y: 1.24, len: 0.78, w: 0.7, reach: 0.54, tiltX: 0.08 },
      { angle: 3.85, y: 1.38, len: 0.72, w: 0.64, reach: 0.46, tiltX: 0.0 },
      { angle: 4.75, y: 1.48, len: 0.66, w: 0.58, reach: 0.42, tiltX: -0.08 },
      { angle: 5.55, y: 1.62, len: 0.58, w: 0.5, reach: 0.32, tiltX: -0.14 },
      { angle: 0.58, y: 1.68, len: 0.52, w: 0.46, reach: 0.28, tiltX: -0.16 },
      { angle: 2.55, y: 0.86, len: 0.58, w: 0.52, reach: 0.48, tiltX: 0.22 },
      { angle: 4.25, y: 0.94, len: 0.6, w: 0.54, reach: 0.5, tiltX: 0.18 },
    ];

    const sharedLeafGeo = createCurvedLeafGeometry(1, 1, 0.34, 0.09);
    bladeConfigs.forEach((cfg, idx) => {
      const branchPivot = new THREE.Group();
      branchPivot.position.set(0, potH - 0.04, -0.02);
      branchPivot.rotation.y = cfg.angle;

      const tipPos = new THREE.Vector3(0, cfg.y - potH + 0.18, cfg.reach);
      const midPos = new THREE.Vector3(
        0.025 * (idx % 2 ? 1 : -1),
        (cfg.y - potH + 0.18) * 0.62,
        cfg.reach * 0.48
      );
      const stem = createStemTube(
        [new THREE.Vector3(0, 0, 0), midPos, tipPos],
        0.021,
        0.01,
        stemMat
      );
      branchPivot.add(stem);

      const leafMesh = new THREE.Mesh(sharedLeafGeo, leafMat);
      leafMesh.scale.set(cfg.w, 1, cfg.len);
      leafMesh.position.copy(tipPos);
      leafMesh.rotation.x = cfg.tiltX;
      leafMesh.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.1;
      leafMesh.castShadow = true;
      leafMesh.receiveShadow = true;
      branchPivot.add(leafMesh);

      group.add(branchPivot);
      swayTargets.push({
        object: branchPivot,
        baseRotX: branchPivot.rotation.x,
        baseRotZ: branchPivot.rotation.z,
        phase: idx * 1.15,
        speed: 0.95 + (idx % 3) * 0.18,
        amplitude: 0.02,
      });
    });
  } else if (type === 'fiddle') {
    const potH = 0.72;
    const potR = 0.42;
    group.add(createFlutedVessel('basalt', potR, potH, textures));

    const leafTex = createBotanicalLeafTextures('fiddle', textures, accentHex);
    const leafMat = new THREE.MeshPhysicalMaterial({
      map: leafTex.map,
      alphaMap: leafTex.alphaMap,
      bumpMap: leafTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.3,
      clearcoat: 0.38,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    });
    const leafGeo = createCurvedLeafGeometry(0.56, 0.7, 0.3, 0.07);

    // Tall forked woody trunk
    const trunkMain = createStemTube(
      [
        new THREE.Vector3(0, potH - 0.08, 0),
        new THREE.Vector3(0.04, potH + 0.65, 0.02),
        new THREE.Vector3(-0.02, potH + 1.45, -0.02),
      ],
      0.042,
      0.018,
      barkMat
    );
    const trunkSide = createStemTube(
      [
        new THREE.Vector3(0.02, potH + 0.72, 0.01),
        new THREE.Vector3(0.24, potH + 1.1, 0.12),
        new THREE.Vector3(0.32, potH + 1.38, 0.16),
      ],
      0.026,
      0.013,
      barkMat
    );
    group.add(trunkMain, trunkSide);

    const canopyNodes = [
      { pos: new THREE.Vector3(0.01, potH + 0.85, 0.02), rotY: 0.4, tilt: 0.15, scale: 0.98 },
      { pos: new THREE.Vector3(-0.01, potH + 0.98, 0.0), rotY: 2.2, tilt: 0.1, scale: 1.06 },
      { pos: new THREE.Vector3(0.0, potH + 1.12, 0.0), rotY: 4.1, tilt: 0.04, scale: 1.08 },
      { pos: new THREE.Vector3(-0.01, potH + 1.26, -0.01), rotY: 5.5, tilt: -0.08, scale: 0.96 },
      { pos: new THREE.Vector3(-0.02, potH + 1.38, -0.01), rotY: 1.4, tilt: -0.18, scale: 0.88 },
      { pos: new THREE.Vector3(-0.02, potH + 1.46, -0.02), rotY: 3.3, tilt: -0.26, scale: 0.82 },
      { pos: new THREE.Vector3(-0.02, potH + 1.48, -0.02), rotY: 0.1, tilt: -0.32, scale: 0.78 },
      { pos: new THREE.Vector3(-0.02, potH + 1.48, -0.02), rotY: 4.6, tilt: -0.28, scale: 0.74 },
      { pos: new THREE.Vector3(0.22, potH + 1.12, 0.1), rotY: 0.9, tilt: 0.08, scale: 0.92 },
      { pos: new THREE.Vector3(0.28, potH + 1.26, 0.14), rotY: 2.9, tilt: -0.06, scale: 0.88 },
      { pos: new THREE.Vector3(0.32, potH + 1.38, 0.16), rotY: 5.0, tilt: -0.22, scale: 0.82 },
      { pos: new THREE.Vector3(0.32, potH + 1.39, 0.16), rotY: 1.8, tilt: -0.28, scale: 0.76 },
    ];
    canopyNodes.forEach((n, idx) => {
      const pivot = new THREE.Group();
      pivot.position.copy(n.pos);
      pivot.rotation.y = n.rotY;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.scale.setScalar(n.scale);
      leaf.rotation.x = n.tilt;
      leaf.castShadow = true;
      pivot.add(leaf);
      group.add(pivot);
      swayTargets.push({
        object: pivot,
        baseRotX: 0,
        baseRotZ: 0,
        phase: idx * 0.9,
        speed: 1.1,
        amplitude: 0.018,
      });
    });
  } else if (type === 'palm') {
    const potH = 0.68;
    const potR = 0.42;
    if (!options?.omitPot) {
      group.add(createFlutedVessel('travertine', potR, potH, textures));
    }

    const palmTex = createBotanicalLeafTextures('palm', textures, accentHex);
    const leafletMat = new THREE.MeshPhysicalMaterial({
      map: palmTex.map,
      alphaMap: palmTex.alphaMap,
      bumpMap: palmTex.bumpMap,
      roughness: 0.38,
      clearcoat: 0.22,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
    });
    const leafletGeo = createCurvedLeafGeometry(0.18, 0.48, 0.34, 0.09);

    const frondCount = 10;
    for (let f = 0; f < frondCount; f++) {
      const pivot = new THREE.Group();
      const angle = (f / frondCount) * Math.PI * 2 + (f % 2) * 0.22;
      pivot.position.set(Math.cos(angle) * 0.06, potH - 0.04, Math.sin(angle) * 0.06);
      pivot.rotation.y = angle;

      const archH = 1.18 + (f % 3) * 0.2;
      const archReach = 0.78 + (f % 2) * 0.16;
      const curvePts = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, archH * 0.62, archReach * 0.22),
        new THREE.Vector3(0, archH, archReach * 0.65),
        new THREE.Vector3(0, archH * 0.78, archReach),
      ];
      const rachisCurve = new THREE.CatmullRomCurve3(curvePts);
      const rachis = createStemTube(curvePts, 0.02, 0.006, stemMat);
      pivot.add(rachis);

      const pairs = 13;
      for (let p = 2; p <= pairs; p++) {
        const t = p / (pairs + 1);
        const pt = rachisCurve.getPointAt(t);
        const sizeScale = Math.sin(t * Math.PI) * 0.85 + 0.35;

        for (const side of [-1, 1]) {
          const pinna = new THREE.Mesh(leafletGeo, leafletMat);
          pinna.position.copy(pt);
          pinna.scale.set(sizeScale * 0.9, 1, sizeScale * 0.95);
          pinna.rotation.order = 'YXZ';
          pinna.rotation.y = side * 1.12;
          pinna.rotation.x = 0.14 + t * 0.32;
          pinna.rotation.z = side * 0.18;
          pinna.castShadow = true;
          pivot.add(pinna);
        }
      }

      group.add(pivot);
      swayTargets.push({
        object: pivot,
        baseRotX: pivot.rotation.x,
        baseRotZ: pivot.rotation.z,
        phase: f * 0.8,
        speed: 1.25,
        amplitude: 0.03,
      });
    }
  } else if (type === 'bonsai') {
    const potH = 0.26;
    const potR = 0.56;
    group.add(createFlutedVessel('bonsai-tray', potR, potH, textures));

    // Craggy sculpted river stone beside nebari trunk
    const rockGeo = new THREE.DodecahedronGeometry(0.15, 2);
    const rPos = rockGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const rx = rPos.getX(i);
      const ry = rPos.getY(i);
      const rz = rPos.getZ(i);
      const warp = 1 + Math.sin(rx * 18) * 0.12 + Math.cos(rz * 15) * 0.1;
      rPos.setXYZ(i, rx * warp, ry * 0.72 * warp, rz * warp);
    }
    rockGeo.computeVertexNormals();
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x454a44, roughness: 0.92 });
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.scale.set(1.35, 0.8, 1.0);
    rock.position.set(0.28, potH + 0.02, 0.12);
    rock.castShadow = true;
    group.add(rock);

    // Sinuous sculpted trunk + branches
    const trunk = createStemTube(
      [
        new THREE.Vector3(-0.2, potH - 0.04, 0.04),
        new THREE.Vector3(-0.08, potH + 0.28, -0.04),
        new THREE.Vector3(0.14, potH + 0.58, 0.06),
        new THREE.Vector3(-0.06, potH + 0.92, -0.02),
        new THREE.Vector3(0.06, potH + 1.15, 0.02),
      ],
      0.092,
      0.022,
      barkMat
    );
    const branchL = createStemTube(
      [
        new THREE.Vector3(-0.05, potH + 0.44, 0.0),
        new THREE.Vector3(-0.34, potH + 0.62, 0.12),
        new THREE.Vector3(-0.48, potH + 0.72, 0.14),
      ],
      0.04,
      0.014,
      barkMat
    );
    const branchR = createStemTube(
      [
        new THREE.Vector3(0.1, potH + 0.68, 0.04),
        new THREE.Vector3(0.36, potH + 0.82, -0.1),
        new THREE.Vector3(0.5, potH + 0.88, -0.12),
      ],
      0.036,
      0.013,
      barkMat
    );
    group.add(trunk, branchL, branchR);

    // Aerial roots
    for (let r = 0; r < 4; r++) {
      const rx = -0.14 + r * 0.08;
      const aerial = createStemTube(
        [
          new THREE.Vector3(rx, potH + 0.5, 0.02),
          new THREE.Vector3(rx * 1.12, potH + 0.24, 0.09),
          new THREE.Vector3(rx * 1.24, potH, 0.11),
        ],
        0.011,
        0.007,
        barkMat
      );
      group.add(aerial);
    }

    // Layered delicate multi-leaf twig spray clouds (zero spheres!)
    const sprayTex = createBonsaiSprayTextures(textures, accentHex);
    const sprayMat = new THREE.MeshPhysicalMaterial({
      map: sprayTex.map,
      alphaMap: sprayTex.alphaMap,
      bumpMap: sprayTex.bumpMap,
      bumpScale: 0.01,
      roughnessMap: sprayTex.roughnessMap,
      roughness: 0.45,
      clearcoat: 0.15,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
    });
    const sprayGeo = createCurvedLeafGeometry(0.28, 0.34, 0.22, 0.06);

    const clouds = [
      { pos: [-0.46, potH + 0.72, 0.14], radius: 0.24, sprays: 22 },
      { pos: [0.48, potH + 0.88, -0.12], radius: 0.22, sprays: 20 },
      { pos: [-0.18, potH + 1.0, 0.16], radius: 0.2, sprays: 18 },
      { pos: [0.16, potH + 1.08, 0.14], radius: 0.19, sprays: 18 },
      { pos: [0.05, potH + 1.2, 0.02], radius: 0.3, sprays: 30 },
    ];
    clouds.forEach((c, idx) => {
      const padGroup = new THREE.Group();
      padGroup.position.set(c.pos[0], c.pos[1], c.pos[2]);
      for (let k = 0; k < c.sprays; k++) {
        const a = (k / c.sprays) * Math.PI * 2 + idx * 0.7;
        const r = ((k % 4) / 3) * c.radius;
        const spray = new THREE.Mesh(sprayGeo, sprayMat);
        spray.position.set(
          Math.cos(a) * r * 0.85,
          ((k % 3) - 1) * 0.045,
          Math.sin(a) * r * 0.7
        );
        spray.rotation.order = 'YXZ';
        spray.rotation.y = a + (k % 2) * 0.4;
        spray.rotation.x = -0.18 + (k % 3) * 0.12;
        spray.rotation.z = ((k % 5) - 2) * 0.09;
        spray.scale.setScalar(0.75 + (k % 3) * 0.18);
        spray.castShadow = true;
        spray.receiveShadow = true;
        padGroup.add(spray);
      }
      group.add(padGroup);
      swayTargets.push({
        object: padGroup,
        baseRotX: 0,
        baseRotZ: 0,
        phase: idx * 1.4,
        speed: 0.8,
        amplitude: 0.012,
      });
    });
  } else if (type === 'flowering') {
    const potH = 0.64;
    const potR = 0.38;
    group.add(createFlutedVessel('travertine', potR, potH, textures));

    const leafTex = createBotanicalLeafTextures('citrus', textures, '#215437');
    const leafMat = new THREE.MeshPhysicalMaterial({
      map: leafTex.map,
      alphaMap: leafTex.alphaMap,
      bumpMap: leafTex.bumpMap,
      roughness: 0.34,
      clearcoat: 0.3,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    });
    const petalTex = createBotanicalLeafTextures('petal', textures, accentHex);
    const petalMat = new THREE.MeshPhysicalMaterial({
      map: petalTex.map,
      alphaMap: petalTex.alphaMap,
      roughness: 0.38,
      sheen: 0.5,
      sheenColor: new THREE.Color(0xfff6e5),
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    });

    const leafGeo = createCurvedLeafGeometry(0.32, 0.56, 0.24, 0.1);
    for (let i = 0; i < 11; i++) {
      const pivot = new THREE.Group();
      pivot.position.set(0, potH + 0.04, 0);
      pivot.rotation.y = (i / 11) * Math.PI * 2;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.rotation.x = -0.48 + (i % 3) * 0.14;
      leaf.scale.setScalar(0.85 + (i % 2) * 0.18);
      leaf.castShadow = true;
      pivot.add(leaf);
      group.add(pivot);
      swayTargets.push({ object: pivot, baseRotX: 0, baseRotZ: 0, phase: i * 0.7, speed: 1.0, amplitude: 0.018 });
    }

    // Arching flower stems with layered ivory blossoms
    const petalGeo = createCurvedLeafGeometry(0.22, 0.3, 0.25, 0.16);
    const stamenMat = new THREE.MeshStandardMaterial({ color: 0xe6b655, roughness: 0.5 });
    for (let b = 0; b < 4; b++) {
      const bloomPivot = new THREE.Group();
      const angle = b * 1.55 + 0.4;
      bloomPivot.position.set(0, potH - 0.02, 0);
      bloomPivot.rotation.y = angle;
      const stemTop = new THREE.Vector3(0, 0.85 + (b % 2) * 0.18, 0.26);
      bloomPivot.add(
        createStemTube(
          [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.5, 0.12), stemTop],
          0.014,
          0.008,
          stemMat
        )
      );

      const flowerHead = new THREE.Group();
      flowerHead.position.copy(stemTop);
      for (let p = 0; p < 5; p++) {
        const petal = new THREE.Mesh(petalGeo, petalMat);
        petal.rotation.y = (p / 5) * Math.PI * 2;
        petal.rotation.x = -0.15;
        flowerHead.add(petal);
      }
      const center = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.08, 4, 8), stamenMat);
      center.position.y = 0.06;
      flowerHead.add(center);
      bloomPivot.add(flowerHead);
      group.add(bloomPivot);
      swayTargets.push({ object: bloomPivot, baseRotX: 0, baseRotZ: 0, phase: b * 1.6, speed: 1.15, amplitude: 0.028 });
    }
  } else if (type === 'citrus') {
    const potH = 0.7;
    const potR = 0.42;
    group.add(createFlutedVessel('terracotta', potR, potH, textures));

    const trunk = createStemTube(
      [
        new THREE.Vector3(0, potH - 0.06, 0),
        new THREE.Vector3(0.03, potH + 0.42, -0.02),
        new THREE.Vector3(-0.02, potH + 0.8, 0.02),
      ],
      0.042,
      0.016,
      barkMat
    );
    const twigA = createStemTube(
      [new THREE.Vector3(0.01, potH + 0.56, 0), new THREE.Vector3(0.18, potH + 0.82, 0.1)],
      0.022,
      0.009,
      barkMat
    );
    const twigB = createStemTube(
      [new THREE.Vector3(0, potH + 0.62, 0), new THREE.Vector3(-0.18, potH + 0.85, -0.08)],
      0.02,
      0.009,
      barkMat
    );
    group.add(trunk, twigA, twigB);

    const leafTex = createBotanicalLeafTextures('citrus', textures, '#285934');
    const leafMat = new THREE.MeshPhysicalMaterial({
      map: leafTex.map,
      alphaMap: leafTex.alphaMap,
      bumpMap: leafTex.bumpMap,
      roughness: 0.28,
      clearcoat: 0.4,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    });
    const leafGeo = createCurvedLeafGeometry(0.22, 0.38, 0.25, 0.08);
    const fruitMat = new THREE.MeshPhysicalMaterial({
      color: accentHex || '#D88D2B',
      roughness: 0.26,
      clearcoat: 0.55,
      clearcoatRoughness: 0.25,
    });

    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, potH + 0.88, 0);
    for (let i = 0; i < 48; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 48);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 0.16 + (i % 4) * 0.085;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) * 0.78,
        r * Math.sin(phi) * Math.sin(theta)
      );
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = theta;
      leaf.rotation.x = -0.25 + (phi - Math.PI * 0.5) * 0.6;
      leaf.castShadow = true;
      crownGroup.add(leaf);
    }

    // Golden ripening fruits
    const fruitGeo = new THREE.SphereGeometry(0.068, 16, 16);
    for (let f = 0; f < 9; f++) {
      const a = (f / 9) * Math.PI * 2 + 0.3;
      const fy = -0.14 + (f % 3) * 0.14;
      const fr = 0.34;
      const fruit = new THREE.Mesh(fruitGeo, fruitMat);
      fruit.position.set(Math.cos(a) * fr, fy, Math.sin(a) * fr);
      fruit.scale.set(1, 0.94, 1);
      fruit.castShadow = true;
      crownGroup.add(fruit);
    }
    group.add(crownGroup);
    swayTargets.push({ object: crownGroup, baseRotX: 0, baseRotZ: 0, phase: 0.4, speed: 0.9, amplitude: 0.016 });
  } else if (type === 'medicinal') {
    const potH = 0.56;
    const potR = 0.38;
    group.add(createFlutedVessel('terracotta', potR, potH, textures));

    const herbTex = createBotanicalLeafTextures('herb', textures, accentHex);
    const bladeMat = new THREE.MeshPhysicalMaterial({
      map: herbTex.map,
      roughness: 0.35,
      clearcoat: 0.25,
      sheen: 0.2,
    });
    const rosetteGroup = new THREE.Group();
    rosetteGroup.position.set(0, potH * 0.84, 0);
    for (let i = 0; i < 20; i++) {
      const ring = Math.floor(i / 6);
      const angle = i * 2.39996;
      const bladeH = 0.68 - ring * 0.1;
      const geo = new THREE.ConeGeometry(0.092 - ring * 0.01, bladeH, 10);
      geo.scale(1, 1, 0.36);
      geo.translate(0, bladeH * 0.5, 0);
      const blade = new THREE.Mesh(geo, bladeMat);
      blade.rotation.order = 'YXZ';
      blade.rotation.y = angle;
      blade.rotation.x = 0.22 + ring * 0.25;
      blade.castShadow = true;
      rosetteGroup.add(blade);
    }
    group.add(rosetteGroup);
    swayTargets.push({ object: rosetteGroup, baseRotX: 0, baseRotZ: 0, phase: 0.2, speed: 0.7, amplitude: 0.008 });
  } else {
    const vesselStyle = accentHex.toUpperCase() === '#B66F4B' ? 'terracotta' : 'travertine';
    const isBrassHero = accentHex.toUpperCase() === '#C49E5B';
    const mainPot = createFlutedVessel(vesselStyle, 0.46, 0.78, textures);
    mainPot.position.set(isBrassHero ? -0.32 : -0.12, 0, -0.05);
    group.add(mainPot);

    const brassTex = createStonePlanterTextures('brass', textures);
    const brassMat = new THREE.MeshStandardMaterial({
      map: brassTex.map,
      bumpMap: brassTex.bumpMap,
      roughness: 0.24,
      metalness: 0.88,
    });
    const misterScale = isBrassHero ? 1.45 : 1.0;
    const misterGroup = new THREE.Group();
    misterGroup.position.set(isBrassHero ? 0.36 : 0.46, 0, 0.2);
    misterGroup.scale.setScalar(misterScale);

    const misterBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.34, 32), brassMat);
    misterBody.position.y = 0.17;
    misterBody.castShadow = true;
    const misterNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.12, 24), brassMat);
    misterNeck.position.y = 0.4;
    const spout = createStemTube(
      [new THREE.Vector3(0, 0.24, 0), new THREE.Vector3(0.16, 0.36, 0.06), new THREE.Vector3(0.24, 0.45, 0.08)],
      0.016,
      0.008,
      brassMat
    );
    const handle = createStemTube(
      [new THREE.Vector3(-0.1, 0.3, 0), new THREE.Vector3(-0.22, 0.26, 0), new THREE.Vector3(-0.12, 0.12, 0)],
      0.013,
      0.011,
      brassMat
    );
    misterGroup.add(misterBody, misterNeck, spout, handle);
    group.add(misterGroup);
  }

  // Center vertically cleanly so y=0 is floor plane
  const dispose = () => {
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });
    textures.forEach((t) => t.dispose());
  };

  return { group, swayTargets, textures, dispose };
}
