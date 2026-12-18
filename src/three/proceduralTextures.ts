import * as THREE from 'three';

export interface TextureBundle {
  textures: THREE.Texture[];
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return [canvas, ctx];
}

// Deterministic pseudo-random helper for repeatable procedural textures
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface LeafTextureSet {
  map: THREE.CanvasTexture;
  alphaMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export function createBotanicalLeafTextures(
  variant: 'monstera' | 'fiddle' | 'palm' | 'petal' | 'citrus' | 'herb',
  registry: THREE.Texture[],
  accentHex = '#2E6F4E'
): LeafTextureSet {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [alphaC, alCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  const rand = mulberry32(variant.length * 9173 + accentHex.charCodeAt(1));

  // Clear canvases
  alCtx.fillStyle = '#000000';
  alCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#606060';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#484848'; // slightly glossy base
  rCtx.fillRect(0, 0, size, size);

  const drawBladeShape = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    if (variant === 'monstera') {
      ctx.moveTo(size * 0.5, size * 0.05);
      ctx.bezierCurveTo(size * 0.88, size * 0.14, size * 0.96, size * 0.55, size * 0.82, size * 0.84);
      ctx.bezierCurveTo(size * 0.72, size * 0.97, size * 0.56, size * 0.92, size * 0.5, size * 0.83);
      ctx.bezierCurveTo(size * 0.44, size * 0.92, size * 0.28, size * 0.97, size * 0.18, size * 0.84);
      ctx.bezierCurveTo(size * 0.04, size * 0.55, size * 0.12, size * 0.14, size * 0.5, size * 0.05);
    } else if (variant === 'fiddle') {
      ctx.moveTo(size * 0.5, size * 0.04);
      ctx.bezierCurveTo(size * 0.92, size * 0.15, size * 0.82, size * 0.45, size * 0.68, size * 0.58);
      ctx.bezierCurveTo(size * 0.8, size * 0.74, size * 0.74, size * 0.95, size * 0.5, size * 0.96);
      ctx.bezierCurveTo(size * 0.26, size * 0.95, size * 0.2, size * 0.74, size * 0.32, size * 0.58);
      ctx.bezierCurveTo(size * 0.18, size * 0.45, size * 0.08, size * 0.15, size * 0.5, size * 0.04);
    } else if (variant === 'palm') {
      ctx.moveTo(size * 0.5, size * 0.02);
      ctx.quadraticCurveTo(size * 0.66, size * 0.48, size * 0.54, size * 0.98);
      ctx.lineTo(size * 0.46, size * 0.98);
      ctx.quadraticCurveTo(size * 0.34, size * 0.48, size * 0.5, size * 0.02);
    } else if (variant === 'petal') {
      ctx.moveTo(size * 0.5, size * 0.05);
      ctx.bezierCurveTo(size * 0.85, size * 0.24, size * 0.88, size * 0.72, size * 0.5, size * 0.96);
      ctx.bezierCurveTo(size * 0.12, size * 0.72, size * 0.15, size * 0.24, size * 0.5, size * 0.05);
    } else {
      // citrus / herb ovate leaf
      ctx.moveTo(size * 0.5, size * 0.04);
      ctx.bezierCurveTo(size * 0.78, size * 0.26, size * 0.8, size * 0.74, size * 0.5, size * 0.96);
      ctx.bezierCurveTo(size * 0.2, size * 0.74, size * 0.22, size * 0.26, size * 0.5, size * 0.04);
    }
    ctx.closePath();
  };

  // Alpha silhouette
  alCtx.fillStyle = '#FFFFFF';
  drawBladeShape(alCtx);
  alCtx.fill();

  // Monstera fenestration cutouts
  if (variant === 'monstera') {
    alCtx.fillStyle = '#000000';
    const slots = [
      { y: 0.29, len: 0.28, w: 0.052, tilt: -0.25 },
      { y: 0.45, len: 0.34, w: 0.058, tilt: -0.15 },
      { y: 0.62, len: 0.30, w: 0.055, tilt: 0.05 },
      { y: 0.76, len: 0.21, w: 0.048, tilt: 0.2 },
    ];
    for (const s of slots) {
      for (const dir of [-1, 1]) {
        alCtx.save();
        alCtx.translate(size * 0.5 + dir * size * 0.11, size * s.y);
        alCtx.rotate(dir * s.tilt);
        alCtx.beginPath();
        alCtx.ellipse(dir * size * (s.len * 0.55), 0, size * s.len * 0.65, size * s.w * 0.5, 0, 0, Math.PI * 2);
        alCtx.fill();
        alCtx.restore();
      }
    }
    // Inner pinhole fenestrations near midrib
    for (let i = 0; i < 3; i++) {
      for (const dir of [-1, 1]) {
        alCtx.beginPath();
        alCtx.ellipse(
          size * (0.5 + dir * (0.06 + i * 0.01)),
          size * (0.36 + i * 0.15),
          size * 0.016,
          size * 0.025,
          dir * 0.3,
          0,
          Math.PI * 2
        );
        alCtx.fill();
      }
    }
  }

  // Albedo gradient & organic chlorophyll mottling
  const baseGrad = aCtx.createLinearGradient(0, size * 0.05, 0, size * 0.95);
  if (variant === 'petal') {
    baseGrad.addColorStop(0, '#FBF7EC');
    baseGrad.addColorStop(0.55, accentHex);
    baseGrad.addColorStop(1, '#C49E5B');
  } else if (variant === 'palm') {
    baseGrad.addColorStop(0, '#4E8255');
    baseGrad.addColorStop(0.5, '#295738');
    baseGrad.addColorStop(1, '#1C3F28');
  } else if (variant === 'fiddle') {
    baseGrad.addColorStop(0, '#3C6E45');
    baseGrad.addColorStop(0.5, '#214A2B');
    baseGrad.addColorStop(1, '#15341D');
  } else {
    baseGrad.addColorStop(0, '#437A54');
    baseGrad.addColorStop(0.45, accentHex);
    baseGrad.addColorStop(1, '#13311F');
  }
  aCtx.fillStyle = baseGrad;
  aCtx.fillRect(0, 0, size, size);

  // Subtle natural chlorophyll speckles
  for (let i = 0; i < 320; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 2 + rand() * 9;
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(130, 175, 118, 0.06)' : 'rgba(9, 28, 17, 0.08)';
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Central midrib + lateral venation on albedo, bump, and roughness
  const veinColor = variant === 'petal' ? 'rgba(255,250,235,0.45)' : variant === 'fiddle' ? 'rgba(176, 206, 138, 0.65)' : 'rgba(136, 178, 120, 0.42)';
  aCtx.strokeStyle = veinColor;
  aCtx.lineWidth = variant === 'palm' ? 2 : 5.5;
  aCtx.lineCap = 'round';
  aCtx.beginPath();
  aCtx.moveTo(size * 0.5, size * 0.06);
  aCtx.lineTo(size * 0.5, size * 0.96);
  aCtx.stroke();

  bCtx.strokeStyle = '#E0E0E0';
  bCtx.lineWidth = variant === 'palm' ? 3 : 7;
  bCtx.beginPath();
  bCtx.moveTo(size * 0.5, size * 0.06);
  bCtx.lineTo(size * 0.5, size * 0.96);
  bCtx.stroke();

  if (variant !== 'palm') {
    const veinCount = variant === 'monstera' ? 7 : 9;
    for (let i = 0; i < veinCount; i++) {
      const yStart = size * (0.16 + (i / veinCount) * 0.68);
      for (const dir of [-1, 1]) {
        const endX = size * (0.5 + dir * (0.34 - Math.abs(i - veinCount * 0.45) * 0.025));
        const endY = yStart - size * 0.055;
        aCtx.lineWidth = 2.2;
        aCtx.beginPath();
        aCtx.moveTo(size * 0.5, yStart);
        aCtx.quadraticCurveTo(size * (0.5 + dir * 0.16), yStart - size * 0.01, endX, endY);
        aCtx.stroke();

        bCtx.strokeStyle = '#B8B8B8';
        bCtx.lineWidth = 3.2;
        bCtx.beginPath();
        bCtx.moveTo(size * 0.5, yStart);
        bCtx.quadraticCurveTo(size * (0.5 + dir * 0.16), yStart - size * 0.01, endX, endY);
        bCtx.stroke();

        rCtx.strokeStyle = '#707070';
        rCtx.lineWidth = 2.4;
        rCtx.beginPath();
        rCtx.moveTo(size * 0.5, yStart);
        rCtx.quadraticCurveTo(size * (0.5 + dir * 0.16), yStart - size * 0.01, endX, endY);
        rCtx.stroke();
      }
    }
  }

  const map = new THREE.CanvasTexture(albedoC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const alphaMap = new THREE.CanvasTexture(alphaC);
  alphaMap.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpC);
  const roughnessMap = new THREE.CanvasTexture(roughC);

  registry.push(map, alphaMap, bumpMap, roughnessMap);
  return { map, alphaMap, bumpMap, roughnessMap };
}

export function createStonePlanterTextures(
  materialType: 'travertine' | 'terracotta' | 'basalt' | 'brass',
  registry: THREE.Texture[]
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const rand = mulberry32(materialType.length * 4129);

  if (materialType === 'travertine') {
    aCtx.fillStyle = '#E5DCCB';
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#909090';
    bCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 3) {
      const shade = 216 + Math.floor(Math.sin(y * 0.07) * 9 + (rand() - 0.5) * 14);
      aCtx.fillStyle = `rgb(${shade}, ${shade - 9}, ${shade - 25})`;
      aCtx.fillRect(0, y, size, 3);
    }
    for (let i = 0; i < 600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 4 + rand() * 22;
      aCtx.fillStyle = 'rgba(130, 114, 92, 0.16)';
      aCtx.fillRect(x, y, w, 1.5);
      bCtx.fillStyle = '#383838';
      bCtx.fillRect(x, y, w, 2);
    }
  } else if (materialType === 'terracotta') {
    aCtx.fillStyle = '#B86A45';
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 2) {
      const ring = Math.sin(y * 0.25) * 6;
      aCtx.fillStyle = `rgba(${168 + ring}, ${96 + ring * 0.4}, ${62}, 0.35)`;
      aCtx.fillRect(0, y, size, 2);
      bCtx.fillStyle = `rgb(${128 + ring * 3}, ${128 + ring * 3}, ${128 + ring * 3})`;
      bCtx.fillRect(0, y, size, 2);
    }
    for (let i = 0; i < 900; i++) {
      const x = rand() * size;
      const y = rand() * size;
      aCtx.fillStyle = rand() > 0.3 ? 'rgba(84, 42, 22, 0.15)' : 'rgba(235, 200, 175, 0.12)';
      aCtx.fillRect(x, y, 2.5, 2.5);
    }
  } else if (materialType === 'basalt') {
    aCtx.fillStyle = '#242926';
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#787878';
    bCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const c = 26 + Math.floor(rand() * 28);
      aCtx.fillStyle = `rgb(${c}, ${c + 4}, ${c + 2})`;
      aCtx.fillRect(x, y, 2 + rand() * 3, 2 + rand() * 3);
      const bc = 80 + Math.floor(rand() * 80);
      bCtx.fillStyle = `rgb(${bc}, ${bc}, ${bc})`;
      bCtx.fillRect(x, y, 2, 2);
    }
  } else {
    // brushed brass
    aCtx.fillStyle = '#C49E5B';
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const v = (rand() - 0.5) * 18;
      aCtx.fillStyle = `rgba(${196 + v}, ${158 + v}, ${91 + v * 0.6}, 0.45)`;
      aCtx.fillRect(0, y, size, 1);
      bCtx.fillStyle = `rgb(${128 + v * 2}, ${128 + v * 2}, ${128 + v * 2})`;
      bCtx.fillRect(0, y, size, 1);
    }
  }

  const map = new THREE.CanvasTexture(albedoC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  registry.push(map, bumpMap);
  return { map, bumpMap };
}

export function createBonsaiSprayTextures(
  registry: THREE.Texture[],
  accentHex = '#254C36'
): LeafTextureSet {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [alphaC, alCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);
  const rand = mulberry32(94821 + accentHex.charCodeAt(1));

  alCtx.fillStyle = '#000000';
  alCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#606060';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#555555';
  rCtx.fillRect(0, 0, size, size);

  aCtx.fillStyle = accentHex;
  aCtx.fillRect(0, 0, size, size);

  // Paint a natural spray of 28 layered botanical leaves on a fine twig
  alCtx.strokeStyle = '#FFFFFF';
  alCtx.lineWidth = 4;
  alCtx.beginPath();
  alCtx.moveTo(size * 0.5, size * 0.96);
  alCtx.quadraticCurveTo(size * 0.48, size * 0.52, size * 0.52, size * 0.14);
  alCtx.stroke();

  aCtx.strokeStyle = '#4A3828';
  aCtx.lineWidth = 5;
  aCtx.beginPath();
  aCtx.moveTo(size * 0.5, size * 0.96);
  aCtx.quadraticCurveTo(size * 0.48, size * 0.52, size * 0.52, size * 0.14);
  aCtx.stroke();

  for (let i = 0; i < 34; i++) {
    const t = 0.1 + (i / 34) * 0.8;
    const cx = size * (0.5 + (rand() - 0.5) * 0.54 * (1 - t * 0.25));
    const cy = size * (0.12 + t * 0.72 + (rand() - 0.5) * 0.08);
    const angle = (cx > size * 0.5 ? 1 : -1) * (0.35 + rand() * 0.65);
    const lw = 28 + rand() * 20;
    const lh = 56 + rand() * 30;

    for (const [ctx, fill] of [
      [alCtx, '#FFFFFF'] as const,
      [
        aCtx,
        rand() > 0.45
          ? '#2D5E3C'
          : rand() > 0.5
          ? '#3E784B'
          : '#1D442B',
      ] as const,
      [bCtx, rand() > 0.5 ? '#A8A8A8' : '#858585'] as const,
      [rCtx, '#424242'] as const,
    ]) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(0, 0, lw * 0.5, lh * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const map = new THREE.CanvasTexture(albedoC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const alphaMap = new THREE.CanvasTexture(alphaC);
  alphaMap.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(bumpC);
  const roughnessMap = new THREE.CanvasTexture(roughC);
  registry.push(map, alphaMap, bumpMap, roughnessMap);
  return { map, alphaMap, bumpMap, roughnessMap };
}

export function createOrganicSurfaceTextures(
  kind: 'bark' | 'soil' | 'teak' | 'concrete',
  registry: THREE.Texture[]
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const rand = mulberry32(kind.length * 7919);

  if (kind === 'bark') {
    // TubeGeometry U runs lengthwise along branch -> horizontal strokes align along trunk!
    aCtx.fillStyle = '#4B392B';
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#707070';
    bCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 340; i++) {
      const y = rand() * size;
      const h = 2 + rand() * 7;
      aCtx.fillStyle =
        rand() > 0.45 ? 'rgba(34, 24, 17, 0.48)' : 'rgba(112, 92, 72, 0.35)';
      aCtx.fillRect(0, y, size, h);
      bCtx.fillStyle = rand() > 0.5 ? '#282828' : '#C8C8C8';
      bCtx.fillRect(0, y, size, h);
    }
    // Subtle moss/lichen flecks
    for (let i = 0; i < 90; i++) {
      aCtx.fillStyle = 'rgba(72, 96, 62, 0.22)';
      aCtx.beginPath();
      aCtx.ellipse(rand() * size, rand() * size, 8 + rand() * 14, 3 + rand() * 5, 0, 0, Math.PI * 2);
      aCtx.fill();
    }
  } else if (kind === 'soil') {
    aCtx.fillStyle = '#251C14';
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#606060';
    bCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 2400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 4;
      const isPerlite = rand() > 0.96;
      aCtx.fillStyle = isPerlite ? '#D6CFC0' : rand() > 0.5 ? '#1A130D' : '#3C2D20';
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();
      bCtx.fillStyle = rand() > 0.4 ? '#D0D0D0' : '#252525';
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }
  } else if (kind === 'teak') {
    aCtx.fillStyle = '#7D5738';
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 64) {
      aCtx.fillStyle = 'rgba(30, 18, 10, 0.65)';
      aCtx.fillRect(0, y, size, 3);
      bCtx.fillStyle = '#181818';
      bCtx.fillRect(0, y, size, 4);
    }
    for (let i = 0; i < 400; i++) {
      const y = rand() * size;
      aCtx.fillStyle = rand() > 0.5 ? 'rgba(65, 42, 24, 0.25)' : 'rgba(148, 106, 70, 0.22)';
      aCtx.fillRect(0, y, size, 1.5);
    }
  } else {
    // weathered concrete
    aCtx.fillStyle = '#8B8B83';
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 2000; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 2 + rand() * 14;
      const c = 115 + Math.floor((rand() - 0.5) * 48);
      aCtx.fillStyle = `rgba(${c}, ${c}, ${c - 4}, 0.3)`;
      aCtx.fillRect(x, y, w, w * 0.6);
      bCtx.fillStyle = `rgb(${c}, ${c}, ${c})`;
      bCtx.fillRect(x, y, w, 2);
    }
  }

  const map = new THREE.CanvasTexture(albedoC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  registry.push(map, bumpMap);
  return { map, bumpMap };
}
