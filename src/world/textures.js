import * as THREE from 'three';

const SHARED_TEXTURE_CACHE = new Map();

function createSeededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function getCachedTexture(key, width, height, drawFn, {
  colorSpace = THREE.SRGBColorSpace,
  wrapS = THREE.RepeatWrapping,
  wrapT = THREE.RepeatWrapping,
  mapping = THREE.UVMapping,
  anisotropy = 4
} = {}) {
  if (SHARED_TEXTURE_CACHE.has(key)) {
    return SHARED_TEXTURE_CACHE.get(key);
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = colorSpace;
  tex.wrapS = wrapS;
  tex.wrapT = wrapT;
  tex.mapping = mapping;
  tex.anisotropy = anisotropy;
  tex.userData.isCachedShared = true;

  SHARED_TEXTURE_CACHE.set(key, tex);
  return tex;
}

function drawMarbleBase(ctx, w, h, {
  baseColor,
  cloudColors,
  veinColors,
  seed,
  withTileSeams = false,
  seamColor = 'rgba(176, 158, 130, 0.22)'
}) {
  const rng = createSeededRng(seed);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  // Bercak mineral lembut
  for (let i = 0; i < 24; i++) {
    const cx = rng() * w;
    const cy = rng() * h;
    const r = (0.14 + rng() * 0.24) * w;
    const col = cloudColors[i % cloudColors.length];
    const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    grad.addColorStop(0, col);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  // Urat marmer organik (digambar berulang pada tepi agar tileable)
  for (let v = 0; v < 14; v++) {
    const startX = rng() * w;
    const startY = rng() * h;
    const angle = (rng() * 0.8 + 0.3) * Math.PI * 0.45;
    const len = w * (0.45 + rng() * 0.55);
    const endX = startX + Math.cos(angle) * len;
    const endY = startY + Math.sin(angle) * len;
    const cp1x = startX + Math.cos(angle + 0.35) * len * 0.35 + (rng() - 0.5) * 48;
    const cp1y = startY + Math.sin(angle + 0.35) * len * 0.35 + (rng() - 0.5) * 48;
    const cp2x = startX + Math.cos(angle - 0.3) * len * 0.72 + (rng() - 0.5) * 48;
    const cp2y = startY + Math.sin(angle - 0.3) * len * 0.72 + (rng() - 0.5) * 48;

    const strokeColor = veinColors[v % veinColors.length];
    const lw = v % 3 === 0 ? 2.2 : 1.0 + rng() * 1.1;

    [-w, 0, w].forEach((ox) => {
      [-h, 0, h].forEach((oy) => {
        ctx.beginPath();
        ctx.moveTo(startX + ox, startY + oy);
        ctx.bezierCurveTo(cp1x + ox, cp1y + oy, cp2x + ox, cp2y + oy, endX + ox, endY + oy);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = lw;
        ctx.stroke();
      });
    });
  }

  if (withTileSeams) {
    ctx.strokeStyle = seamColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w / 2 - 2, h / 2 - 2);
    ctx.strokeRect(w / 2 + 1, 1, w / 2 - 2, h / 2 - 2);
    ctx.strokeRect(1, h / 2 + 1, w / 2 - 2, h / 2 - 2);
    ctx.strokeRect(w / 2 + 1, h / 2 + 1, w / 2 - 2, h / 2 - 2);
  }
}

export function getNeutralMarbleFloorTexture() {
  return getCachedTexture('neutral_marble_floor', 512, 512, (ctx, w, h) => {
    drawMarbleBase(ctx, w, h, {
      baseColor: '#f4f4f4',
      cloudColors: [
        'rgba(228, 228, 228, 0.34)',
        'rgba(255, 255, 255, 0.38)',
        'rgba(214, 214, 214, 0.25)'
      ],
      veinColors: [
        'rgba(168, 168, 168, 0.36)',
        'rgba(192, 192, 192, 0.24)',
        'rgba(142, 142, 142, 0.22)'
      ],
      seed: 1945,
      withTileSeams: true,
      seamColor: 'rgba(156, 156, 156, 0.24)'
    });
  });
}

export function getNeutralMarbleWallTexture() {
  return getCachedTexture('neutral_marble_wall', 512, 512, (ctx, w, h) => {
    drawMarbleBase(ctx, w, h, {
      baseColor: '#f6f6f6',
      cloudColors: [
        'rgba(234, 234, 234, 0.28)',
        'rgba(255, 255, 255, 0.34)',
        'rgba(220, 220, 220, 0.22)'
      ],
      veinColors: [
        'rgba(178, 178, 178, 0.24)',
        'rgba(200, 200, 200, 0.18)',
        'rgba(156, 156, 156, 0.16)'
      ],
      seed: 1708,
      withTileSeams: false
    });
  });
}

export function getDarkMarbleTexture() {
  return getCachedTexture('dark_marble', 512, 512, (ctx, w, h) => {
    drawMarbleBase(ctx, w, h, {
      baseColor: '#1f1c19',
      cloudColors: [
        'rgba(52, 46, 40, 0.42)',
        'rgba(18, 16, 14, 0.45)',
        'rgba(66, 56, 46, 0.26)'
      ],
      veinColors: [
        'rgba(218, 189, 134, 0.42)',
        'rgba(166, 146, 118, 0.32)',
        'rgba(238, 220, 184, 0.28)'
      ],
      seed: 2045,
      withTileSeams: false
    });
  });
}

export function getTeakWoodTexture() {
  return getCachedTexture('teak_wood', 256, 512, (ctx, w, h) => {
    const rng = createSeededRng(4508);
    ctx.fillStyle = '#6c4327';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 18; i++) {
      const px = (i / 18) * w;
      const bandW = w / 18 + 2;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 55, 30, 0.22)' : 'rgba(130, 84, 48, 0.18)';
      ctx.fillRect(px, 0, bandW, h);
    }

    for (let s = 0; s < 140; s++) {
      const x = rng() * w;
      const amp = 2 + rng() * 6;
      const freq = 0.012 + rng() * 0.015;
      const phase = rng() * Math.PI * 2;
      ctx.beginPath();
      for (let y = 0; y <= h; y += 16) {
        const dx = Math.sin(y * freq + phase) * amp;
        if (y === 0) ctx.moveTo(x + dx, y);
        else ctx.lineTo(x + dx, y);
      }
      ctx.strokeStyle = s % 3 === 0 ? 'rgba(54, 30, 15, 0.34)' : 'rgba(154, 102, 60, 0.22)';
      ctx.lineWidth = 0.8 + rng() * 1.4;
      ctx.stroke();
    }
  });
}

export function getBrushedBrassTexture() {
  return getCachedTexture('brushed_brass', 256, 256, (ctx, w, h) => {
    const rng = createSeededRng(888);
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#c89a3f');
    grad.addColorStop(0.35, '#dfb860');
    grad.addColorStop(0.65, '#c29032');
    grad.addColorStop(1, '#d8ae52');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 240; i++) {
      const y = rng() * h;
      const x = rng() * w * 0.5;
      const len = w * (0.35 + rng() * 0.65);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(250, 228, 165, 0.16)' : 'rgba(138, 96, 26, 0.14)';
      ctx.lineWidth = 0.7 + rng() * 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y);
      ctx.stroke();
    }
  });
}

export function getFlutedBumpTexture() {
  return getCachedTexture(
    'fluted_bump',
    256,
    64,
    (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const flutes = 16;
      for (let x = 0; x < w; x++) {
        const u = (x / w) * flutes * Math.PI * 2;
        const val = Math.round(128 + 115 * Math.cos(u));
        for (let y = 0; y < h; y++) {
          const idx = (y * w + x) * 4;
          img.data[idx] = val;
          img.data[idx + 1] = val;
          img.data[idx + 2] = val;
          img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    },
    { colorSpace: THREE.NoColorSpace, anisotropy: 1 }
  );
}

export function getSunbeamGradientTexture() {
  return getCachedTexture(
    'sunbeam_grad',
    128,
    256,
    (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        const vy = 1 - y / (h - 1);
        const vFade = Math.pow(vy, 1.35) * Math.sin(Math.min(1, (1 - vy) * 4.5) * Math.PI * 0.5);
        for (let x = 0; x < w; x++) {
          const nx = (x / (w - 1)) * 2 - 1;
          const hFade = Math.max(0, 1 - nx * nx);
          const alpha = Math.round(255 * vFade * Math.pow(hFade, 1.6));
          const idx = (y * w + x) * 4;
          img.data[idx] = 255;
          img.data[idx + 1] = 244;
          img.data[idx + 2] = 212;
          img.data[idx + 3] = alpha;
        }
      }
      ctx.putImageData(img, 0, 0);
    },
    { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: 1 }
  );
}

export function getFloorRingGlowTexture() {
  return getCachedTexture(
    'floor_ring_glow',
    256,
    256,
    (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      const grad = ctx.createRadialGradient(cx, cy, w * 0.28, cx, cy, w * 0.5);
      grad.addColorStop(0, 'rgba(255, 240, 190, 0)');
      grad.addColorStop(0.32, 'rgba(255, 224, 140, 0.35)');
      grad.addColorStop(0.55, 'rgba(255, 246, 210, 1)');
      grad.addColorStop(0.76, 'rgba(245, 190, 88, 0.42)');
      grad.addColorStop(1, 'rgba(245, 175, 65, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },
    { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: 1 }
  );
}

export function getPortalGlowTexture() {
  return getCachedTexture(
    'portal_glow',
    128,
    256,
    (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 6, w * 0.5, h * 0.48, h * 0.58);
      grad.addColorStop(0, 'rgba(255, 252, 238, 0.96)');
      grad.addColorStop(0.45, 'rgba(252, 232, 185, 0.65)');
      grad.addColorStop(1, 'rgba(235, 195, 120, 0.25)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },
    { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: 1 }
  );
}

export function getMuseumEnvTexture() {
  return getCachedTexture(
    'museum_env',
    128,
    64,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#fcfbf8');
      grad.addColorStop(0.42, '#ebe9e4');
      grad.addColorStop(0.55, '#cfccc6');
      grad.addColorStop(1, '#8a867e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },
    {
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      mapping: THREE.EquirectangularReflectionMapping,
      anisotropy: 1
    }
  );
}

export function scalePlaneUVs(geo, rx, ry) {
  const uv = geo.attributes.uv;
  if (!uv) return geo;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry);
  }
  uv.needsUpdate = true;
  return geo;
}

export function scaleShapeUVs(geo, tileSize = 3.4) {
  return scalePlaneUVs(geo, 1 / tileSize, 1 / tileSize);
}

export function scaleBoxUVs(geo, w, h, d, tileSize = 3.2) {
  const uv = geo.attributes.uv;
  if (!uv || uv.count < 24) return geo;
  const faceScales = [
    [d / tileSize, h / tileSize],
    [d / tileSize, h / tileSize],
    [w / tileSize, d / tileSize],
    [w / tileSize, d / tileSize],
    [w / tileSize, h / tileSize],
    [w / tileSize, h / tileSize]
  ];
  for (let f = 0; f < 6; f++) {
    const [sx, sy] = faceScales[f];
    for (let k = 0; k < 4; k++) {
      const idx = f * 4 + k;
      uv.setXY(idx, uv.getX(idx) * sx, uv.getY(idx) * sy);
    }
  }
  uv.needsUpdate = true;
  return geo;
}

const PLAQUE_STYLES = {
  'explore:fresh': { bg: '#1a1613', border: '#34d399', subColor: '#6ee7b7', textColor: '#faf6ee', subText: '✓ DIPELAJARI' },
  'explore:due': { bg: '#1a1613', border: '#fb923c', subColor: '#fdba74', textColor: '#faf6ee', subText: '↻ PERLU PATROLI' },
  'explore:new': { bg: '#1a1613', border: '#d9a441', subColor: '#f5c66b', textColor: '#faf6ee', subText: 'PERIKSA OBJEK' },
  'patrol:mystery': { bg: '#1b1d36', border: '#818cf8', subColor: '#c7d2fe', textColor: '#eef2ff', subText: 'PATROLI SENJA' },
  'patrol:solved': { bg: '#15221d', border: '#34d399', subColor: '#6ee7b7', textColor: '#faf6ee', subText: '✓ TERUNGKAP' },
  'twk:hidden': { bg: '#181e2c', border: '#60a5fa', subColor: '#93c5fd', textColor: '#eff6ff', subText: 'KASUS TWK' },
  'twk:revealed': { bg: '#15221d', border: '#34d399', subColor: '#6ee7b7', textColor: '#faf6ee', subText: '✓ TEPAT' }
};

export function createPlaqueTexture(mainText, styleKey, orderLabel = null, badgeMode = 'none') {
  const style = PLAQUE_STYLES[styleKey] || PLAQUE_STYLES['explore:new'];
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = style.bg;
  ctx.fillRect(0, 0, 384, 144);

  ctx.strokeStyle = style.border;
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 372, 132);

  ctx.strokeStyle = 'rgba(245, 198, 107, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 356, 116);

  const subPrefix = badgeMode === 'branch' ? '★ SISIPAN • ' : badgeMode === 'abolished' ? '⊘ DIHAPUS • ' : '';
  const subTitle = orderLabel ? `${style.subText} • ${orderLabel}` : `${subPrefix}${style.subText}`;

  ctx.fillStyle = style.subColor;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(subTitle, 192, 42);

  const displayMain = badgeMode === 'branch' ? `★ ${mainText}` : badgeMode === 'abolished' ? `⊘ ${mainText}` : mainText;
  const fontSize = displayMain.length > 15 ? 32 : displayMain.length > 11 ? 37 : 44;
  ctx.fillStyle = style.textColor;
  ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
  ctx.fillText(displayMain, 192, 94);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

export function createPortalSignTexture(label) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');

  const bgGrad = ctx.createLinearGradient(0, 0, 0, 144);
  bgGrad.addColorStop(0, '#2a2219');
  bgGrad.addColorStop(1, '#19140e');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 144);

  ctx.strokeStyle = '#e5b963';
  ctx.lineWidth = 8;
  ctx.strokeRect(5, 5, 502, 134);

  ctx.strokeStyle = 'rgba(245, 198, 107, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 484, 116);

  ctx.fillStyle = '#f8dea0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let fontSize = label.length > 26 ? 30 : label.length > 18 ? 35 : 42;
  ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
  const lines = wrapLines(ctx, label, 452);

  if (lines.length === 1) {
    ctx.fillText(lines[0], 256, 74);
  } else {
    fontSize = Math.min(fontSize, 31);
    ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
    ctx.fillText(lines[0], 256, 52);
    ctx.fillText(lines[1], 256, 94);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
