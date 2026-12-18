import * as THREE from 'three';
import {
  buildBotanicalSpecimen,
  createCurvedLeafGeometry,
  type SwayTarget,
} from './botanicalBuilders';
import {
  createBonsaiSprayTextures,
  createBotanicalLeafTextures,
  createOrganicSurfaceTextures,
  createStonePlanterTextures,
} from './proceduralTextures';

export interface GardenWalkthroughScene {
  root: THREE.Group;
  swayTargets: SwayTarget[];
  waterMesh?: THREE.Mesh;
  lanternLights: THREE.PointLight[];
  dispose: () => void;
}

export function buildArchitecturalTerraceOrGarden(
  variant: 'terrace-before' | 'terrace-after' | 'courtyard-before' | 'courtyard-after' | 'villa-estate' | 'commercial-atrium'
): GardenWalkthroughScene {
  const root = new THREE.Group();
  const swayTargets: SwayTarget[] = [];
  const textures: THREE.Texture[] = [];
  const disposables: Array<() => void> = [];
  const lanternLights: THREE.PointLight[] = [];

  const concreteTex = createOrganicSurfaceTextures('concrete', textures);
  concreteTex.map.repeat.set(4, 4);
  concreteTex.bumpMap.repeat.set(4, 4);

  const teakTex = createOrganicSurfaceTextures('teak', textures);
  teakTex.map.repeat.set(3, 3);
  teakTex.bumpMap.repeat.set(3, 3);

  const travertineTex = createStonePlanterTextures('travertine', textures);
  travertineTex.map.repeat.set(2, 2);

  const basaltTex = createStonePlanterTextures('basalt', textures);
  const brassTex = createStonePlanterTextures('brass', textures);

  const isBefore = variant === 'terrace-before' || variant === 'courtyard-before';
  const isCourtyard =
    variant === 'courtyard-before' || variant === 'courtyard-after' || variant === 'villa-estate';

  // Structural Floor Slab (identical geometry footprint between Before and After)
  const floorGeo = new THREE.BoxGeometry(12, 0.3, 10);
  const floorMat = isBefore
    ? new THREE.MeshStandardMaterial({
        map: concreteTex.map,
        bumpMap: concreteTex.bumpMap,
        bumpScale: 0.03,
        color: 0x999990,
        roughness: 0.94,
      })
    : new THREE.MeshStandardMaterial({
        map: isCourtyard ? travertineTex.map : teakTex.map,
        bumpMap: isCourtyard ? travertineTex.bumpMap : teakTex.bumpMap,
        bumpScale: 0.02,
        color: isCourtyard ? 0xe0d7c5 : 0x9b6d49,
        roughness: isCourtyard ? 0.78 : 0.65,
      });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.set(0, -0.15, 0);
  floor.receiveShadow = true;
  root.add(floor);

  // Structural Back & Left Architectural Walls (identical positions for exact 1:1 perspective match!)
  const wallMat = new THREE.MeshStandardMaterial({
    map: isBefore ? concreteTex.map : travertineTex.map,
    bumpMap: isBefore ? concreteTex.bumpMap : travertineTex.bumpMap,
    bumpScale: 0.02,
    color: isBefore ? 0x8e8d85 : variant === 'commercial-atrium' ? 0x162b1f : 0xebe3d3,
    roughness: isBefore ? 0.95 : 0.82,
  });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(12, isCourtyard ? 4.2 : 1.25, 0.35), wallMat);
  backWall.position.set(0, isCourtyard ? 2.1 : 0.62, -4.85);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, isCourtyard ? 4.2 : 1.25, 10), wallMat);
  leftWall.position.set(-5.85, isCourtyard ? 2.1 : 0.62, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  root.add(leftWall);

  // Surrounding emerald meadow lawn & lush natural grove (replaces artificial skyline blocks)
  const meadowMat = new THREE.MeshStandardMaterial({
    color: 0x26442d,
    roughness: 0.94,
    metalness: 0.0,
  });
  const meadowPlane = new THREE.Mesh(new THREE.CircleGeometry(46, 48), meadowMat);
  meadowPlane.rotation.x = -Math.PI / 2;
  meadowPlane.position.y = -0.31;
  meadowPlane.receiveShadow = true;
  root.add(meadowPlane);

  // Soft undulating mossy garden mounds outside courtyard walls
  const moundColors = [0x213d27, 0x2a4b31, 0x1d3723];
  for (let m = 0; m < 8; m++) {
    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(5.5 + (m % 3) * 2.2, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: moundColors[m % moundColors.length], roughness: 0.95 })
    );
    const angle = (m / 8) * Math.PI * 1.45 - Math.PI * 0.95;
    mound.position.set(Math.cos(angle) * 18, -0.32, Math.sin(angle) * 15 - 3);
    mound.scale.set(1.4, 0.28, 1.2);
    root.add(mound);
  }

  // Organic bark & feathered botanical spray foliage grove ringing the sanctuary in nature
  const groveBarkTex = createOrganicSurfaceTextures('bark', textures);
  const groveTrunkMat = new THREE.MeshStandardMaterial({
    map: groveBarkTex.map,
    bumpMap: groveBarkTex.bumpMap,
    bumpScale: 0.025,
    color: 0x4b3828,
    roughness: 0.9,
  });
  const groveCrownShades = ['#254E33', '#2F643E', '#3A6F46'];
  const groveCrownMats = groveCrownShades.map((hex) => {
    const t = createBonsaiSprayTextures(textures, hex);
    return new THREE.MeshStandardMaterial({
      map: t.map,
      alphaMap: t.alphaMap,
      bumpMap: t.bumpMap,
      bumpScale: 0.015,
      roughness: 0.65,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
    });
  });
  const groveLeafGeo = createCurvedLeafGeometry(2.0, 2.35, 0.24, 0.14);
  const grovePlacements: Array<[number, number, number, number]> = [
    [-8.5, -7.2, 1.3, 0],
    [-4.8, -8.4, 1.55, 1],
    [-0.8, -7.8, 1.35, 2],
    [3.4, -8.2, 1.6, 0],
    [7.8, -6.9, 1.4, 1],
    [10.2, -3.2, 1.45, 2],
    [-9.2, -2.5, 1.5, 1],
    [-9.6, 3.2, 1.35, 0],
    [-12.5, -11.5, 2.0, 2],
    [-6.2, -13.2, 2.2, 0],
    [1.2, -13.8, 2.1, 1],
    [8.5, -12.5, 1.95, 2],
    [13.4, -8.4, 1.8, 0],
    [-13.0, 1.5, 1.75, 1],
    [12.5, 2.8, 1.7, 2],
  ];
  grovePlacements.forEach(([gx, gz, gScale, matIdx], idx) => {
    const treeGroup = new THREE.Group();
    treeGroup.position.set(gx, -0.3, gz);

    const trunkH = 2.6 * gScale;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11 * gScale, 0.22 * gScale, trunkH, 10),
      groveTrunkMat
    );
    trunk.position.y = trunkH * 0.5;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    // Feathered organic foliage canopy made of crossed botanical leaf-spray boughs (zero spheres!)
    const crownGroup = new THREE.Group();
    crownGroup.position.y = trunkH - 0.15;
    const sprayCount = 16;
    for (let s = 0; s < sprayCount; s++) {
      const a = (s / sprayCount) * Math.PI * 2 + idx * 0.37;
      const elevation = (s % 4) * 0.32;
      const bough = new THREE.Mesh(
        groveLeafGeo,
        groveCrownMats[(matIdx + (s % 3)) % groveCrownMats.length]
      );
      bough.scale.setScalar(gScale * (0.72 + (s % 3) * 0.16));
      bough.position.set(
        Math.cos(a) * 0.28 * gScale,
        elevation * gScale,
        Math.sin(a) * 0.28 * gScale
      );
      bough.rotation.order = 'YXZ';
      bough.rotation.y = a;
      bough.rotation.x = -0.38 + (s % 3) * 0.26;
      bough.rotation.z = ((s % 2) * 2 - 1) * 0.22;
      bough.castShadow = true;
      crownGroup.add(bough);
    }
    treeGroup.add(crownGroup);
    root.add(treeGroup);

    swayTargets.push({
      object: crownGroup,
      baseRotX: 0,
      baseRotZ: 0,
      phase: idx * 0.7,
      speed: 0.9 + (idx % 3) * 0.25,
      amplitude: 0.025,
    });
  });

  // Flanking outer specimen palms peering over courtyard boundary wall
  const outerPalms: Array<[number, number, number, number]> = [
    [-6.9, -0.25, -4.8, 1.85],
    [1.8, -0.25, -6.2, 2.05],
    [6.8, -0.25, -3.5, 1.7],
  ];
  outerPalms.forEach(([px, py, pz, pScale], idx) => {
    const outerPalm = buildBotanicalSpecimen('palm');
    outerPalm.group.position.set(px, py, pz);
    outerPalm.group.scale.setScalar(pScale);
    outerPalm.group.rotation.y = idx * 1.4;
    root.add(outerPalm.group);
    swayTargets.push(...outerPalm.swayTargets);
    disposables.push(outerPalm.dispose);
  });

  if (isBefore) {
    // Exposed utility conduit pipe & lonely cracked empty clay pot
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x6f7375, roughness: 0.5, metalness: 0.4 });
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 8, 12), pipeMat);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(-1.5, 0.3, -4.6);
    root.add(pipe);

    const pipeVert = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 12), pipeMat);
    pipeVert.position.set(2.5, 0.65, -4.6);
    root.add(pipeVert);

    // Unused stacked spare concrete tiles
    for (let i = 0; i < 4; i++) {
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.07, 0.75),
        new THREE.MeshStandardMaterial({ color: 0x7a7b74, roughness: 0.95 })
      );
      slab.position.set(-3.9, 0.035 + i * 0.072, -3.5);
      slab.rotation.y = i * 0.08;
      slab.castShadow = true;
      root.add(slab);
    }

    // Bare forgotten drainage grate
    const grate = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.03, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x45484a, roughness: 0.6, metalness: 0.5 })
    );
    grate.position.set(2.2, 0.015, 1.2);
    root.add(grate);

    return {
      root,
      swayTargets,
      lanternLights,
      dispose: () => {
        root.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            (c as THREE.Mesh).geometry?.dispose();
            const m = (c as THREE.Mesh).material;
            if (Array.isArray(m)) m.forEach((x) => x.dispose());
            else m?.dispose();
          }
        });
        textures.forEach((t) => t.dispose());
      },
    };
  }

  // AFTER / LUXURY DESIGNED LANDSCAPE ELEMENTS
  const travMat = new THREE.MeshStandardMaterial({
    map: travertineTex.map,
    bumpMap: travertineTex.bumpMap,
    bumpScale: 0.018,
    color: 0xe6decb,
    roughness: 0.75,
  });
  const basaltMat = new THREE.MeshStandardMaterial({
    map: basaltTex.map,
    bumpMap: basaltTex.bumpMap,
    bumpScale: 0.012,
    color: 0x202623,
    roughness: 0.35,
  });
  const cedarMat = new THREE.MeshStandardMaterial({
    map: teakTex.map,
    bumpMap: teakTex.bumpMap,
    bumpScale: 0.015,
    color: 0x6f4a2e,
    roughness: 0.72,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    map: brassTex.map,
    roughness: 0.28,
    metalness: 0.85,
  });

  // 1. Architectural Cedar Pergola Beams (casts rich dappled architectural stripes)
  if (!isCourtyard || variant === 'courtyard-after') {
    const beamOffsets = [-5.0, -2.6, -0.3];
    beamOffsets.forEach((px) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 0.22), cedarMat);
      col.position.set(px, 1.8, -4.3);
      col.castShadow = true;
      root.add(col);
    });
    const frontCols = [-5.0, -0.3];
    frontCols.forEach((px) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 0.22), cedarMat);
      col.position.set(px, 1.8, 0.65);
      col.castShadow = true;
      root.add(col);
    });

    const headerFront = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.24, 0.24), cedarMat);
    headerFront.position.set(-2.65, 3.6, 0.65);
    headerFront.castShadow = true;
    const headerBack = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.24, 0.24), cedarMat);
    headerBack.position.set(-2.65, 3.6, -4.3);
    headerBack.castShadow = true;
    root.add(headerFront, headerBack);

    // Overhead pergola louvers
    for (let i = 0; i < 11; i++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 5.45), cedarMat);
      louver.position.set(-5.0 + i * 0.47, 3.74, -1.82);
      louver.castShadow = true;
      root.add(louver);
    }
  }

  // 2. Built-in Perimeter Limestone Planter Troughs
  const backPlanter = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.72, 1.15), travMat);
  backPlanter.position.set(0, 0.36, -4.05);
  backPlanter.castShadow = true;
  backPlanter.receiveShadow = true;

  const soilStrip = new THREE.Mesh(
    new THREE.BoxGeometry(10.4, 0.08, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x241a12, roughness: 0.95 })
  );
  soilStrip.position.set(0, 0.71, -4.05);
  root.add(backPlanter, soilStrip);

  const sidePlanter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.68, 7.6), travMat);
  sidePlanter.position.set(-5.1, 0.34, -0.4);
  sidePlanter.castShadow = true;
  sidePlanter.receiveShadow = true;
  root.add(sidePlanter);

  // 3. Tranquil Framed Basalt & Travertine Water Reflection Basin + Floating Lotus Pads
  const waterPoolOuter = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.26, 3.0), travMat);
  waterPoolOuter.position.set(2.55, 0.13, 1.25);
  waterPoolOuter.castShadow = true;
  waterPoolOuter.receiveShadow = true;
  root.add(waterPoolOuter);

  const waterPoolInner = new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.27, 2.68), basaltMat);
  waterPoolInner.position.set(2.55, 0.135, 1.25);
  waterPoolInner.receiveShadow = true;
  root.add(waterPoolInner);

  const waterSurfaceGeo = new THREE.PlaneGeometry(3.82, 2.62, 24, 24);
  waterSurfaceGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x164a3e,
    roughness: 0.05,
    metalness: 0.28,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });
  const waterMesh = new THREE.Mesh(waterSurfaceGeo, waterMat);
  waterMesh.position.set(2.55, 0.275, 1.25);
  waterMesh.receiveShadow = true;
  root.add(waterMesh);

  // Floating lily pads & brass lotus bowl on water surface
  const padMat = new THREE.MeshStandardMaterial({ color: 0x356e48, roughness: 0.55 });
  const padLocations = [
    [1.75, 0.282, 0.85, 0.2],
    [2.1, 0.282, 1.1, 0.16],
    [3.2, 0.282, 1.75, 0.22],
    [3.55, 0.282, 1.5, 0.15],
  ];
  padLocations.forEach(([px, py, pz, pr]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, 0.012, 20, 1, false, 0.18, Math.PI * 1.85), padMat);
    pad.position.set(px, py, pz);
    pad.rotation.y = px * 1.7;
    root.add(pad);
  });

  // Stepping stone slabs beside water mirror
  for (let s = 0; s < 4; s++) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 0.68), travMat);
    pad.position.set(-1.3 + s * 0.35, 0.04, 2.6 - s * 1.05);
    pad.receiveShadow = true;
    pad.castShadow = true;
    root.add(pad);
  }

  // Lounge Seating Bench (under pergola)
  const benchBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 0.9), travMat);
  benchBase.position.set(-2.2, 0.21, -1.6);
  benchBase.castShadow = true;
  const cushion = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.14, 0.84),
    new THREE.MeshStandardMaterial({ color: 0xf0eadb, roughness: 0.88 })
  );
  cushion.position.set(-2.2, 0.49, -1.6);
  cushion.castShadow = true;
  root.add(benchBase, cushion);

  // 4. Populated Rich Botanical Specimens throughout the landscape
  const specimenPlacements: Array<{
    type: 'palm' | 'monstera' | 'bonsai' | 'flowering' | 'fiddle' | 'citrus';
    pos: [number, number, number];
    scale: number;
    rotY: number;
    accent?: string;
  }> = [
    { type: 'palm', pos: [-3.9, 0.68, -4.05], scale: 1.55, rotY: 0.4 },
    { type: 'palm', pos: [-1.4, 0.68, -4.05], scale: 1.38, rotY: 1.8 },
    { type: 'fiddle', pos: [1.3, 0.68, -4.05], scale: 1.35, rotY: 0.9 },
    { type: 'palm', pos: [3.6, 0.68, -4.05], scale: 1.62, rotY: 2.5 },
    { type: 'monstera', pos: [-5.0, 0.65, -2.1], scale: 1.25, rotY: 1.2 },
    { type: 'flowering', pos: [-5.0, 0.65, 0.1], scale: 1.2, rotY: 0.6, accent: '#F7F1E3' },
    { type: 'citrus', pos: [-5.0, 0.65, 2.2], scale: 1.25, rotY: 2.1, accent: '#D88D2B' },
    { type: 'bonsai', pos: [2.5, 0.28, -1.4], scale: 1.35, rotY: -0.5 },
    { type: 'monstera', pos: [-0.2, 0, -2.8], scale: 1.1, rotY: 0.3 },
    { type: 'flowering', pos: [4.1, 0, 2.4], scale: 1.15, rotY: 3.1, accent: '#C49E5B' },
  ];

  specimenPlacements.forEach((item) => {
    const built = buildBotanicalSpecimen(item.type, item.accent);
    built.group.position.set(...item.pos);
    built.group.scale.setScalar(item.scale);
    built.group.rotation.y = item.rotY;
    root.add(built.group);
    swayTargets.push(...built.swayTargets);
    disposables.push(built.dispose);
  });

  // Low border ornamental grasses along water and planters
  const grassTex = createBotanicalLeafTextures('palm', textures, '#3B6F4C');
  const grassMat = new THREE.MeshStandardMaterial({
    map: grassTex.map,
    alphaMap: grassTex.alphaMap,
    alphaTest: 0.4,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const grassGeo = createCurvedLeafGeometry(0.09, 0.48, 0.45, 0.1);
  for (let g = 0; g < 26; g++) {
    const blade = new THREE.Mesh(grassGeo, grassMat);
    const alongBack = g < 16;
    blade.position.set(
      alongBack ? -4.4 + g * 0.6 : 0.6 + (g - 16) * 0.38,
      alongBack ? 0.74 : 0.02,
      alongBack ? -3.88 : -0.45
    );
    blade.rotation.order = 'YXZ';
    blade.rotation.y = g * 0.9;
    blade.rotation.x = -0.35 + (g % 3) * 0.12;
    blade.castShadow = true;
    root.add(blade);
    swayTargets.push({
      object: blade,
      baseRotX: blade.rotation.x,
      baseRotZ: blade.rotation.z,
      phase: g * 0.6,
      speed: 1.5,
      amplitude: 0.045,
    });
  }

  // 5. Warm Architectural Brass Landscape Bollard Lamps
  const lampPositions: [number, number, number][] = [
    [-3.7, 0, 1.5],
    [0.2, 0, 2.3],
    [4.4, 0, -0.5],
  ];
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xffe4a8 });
  lampPositions.forEach(([lx, ly, lz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.62, 16), brassMat);
    post.position.set(lx, ly + 0.31, lz);
    post.castShadow = true;
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.11, 16), glowMat);
    bulb.position.set(lx, ly + 0.56, lz);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16), brassMat);
    cap.position.set(lx, ly + 0.63, lz);
    root.add(post, bulb, cap);

    const pLight = new THREE.PointLight(0xffcb78, 1.2, 5.5, 2);
    pLight.position.set(lx, ly + 0.55, lz);
    root.add(pLight);
    lanternLights.push(pLight);
  });

  return {
    root,
    swayTargets,
    waterMesh,
    lanternLights,
    dispose: () => {
      disposables.forEach((fn) => fn());
      root.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          (c as THREE.Mesh).geometry?.dispose();
          const m = (c as THREE.Mesh).material;
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m?.dispose();
        }
      });
      textures.forEach((t) => t.dispose());
    },
  };
}
