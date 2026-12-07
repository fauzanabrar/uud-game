import * as THREE from 'three';
import { createMnemonicMesh } from './objectFactory.js';

export const ZONE_TEMPLATE_MAP = {
  zona0: 'heritage_hall',
  zona11: 'heritage_hall',
  zona14: 'heritage_hall',

  zona1: 'domed_rotunda',
  zona10: 'domed_rotunda',
  zona16: 'domed_rotunda',

  zona2: 'parliament_chamber',
  zona6: 'parliament_chamber',
  zona7: 'parliament_chamber',

  zona3a: 'executive_archive',
  zona3b: 'executive_archive',
  zona3c: 'executive_archive',
  zona3d: 'executive_archive',
  zona4: 'executive_archive',
  zona8: 'executive_archive',
  zona9: 'executive_archive',

  zona5: 'atrium_gallery',
  zona12a: 'atrium_gallery',
  zona12b: 'atrium_gallery',
  zona13: 'atrium_gallery',
  zona15: 'atrium_gallery'
};

export function getZoneTemplate(zone) {
  return zone?.room?.template || ZONE_TEMPLATE_MAP[zone?.id] || 'heritage_hall';
}

const ZONE_THEMES = {
  zona0: { accent: '#f59e0b', wallTint: '#faf5ea', floorTint: '#f2e8d6', skylight: '#fff4d4', guideBorder: '#b45309' },
  zona1: { accent: '#e11d48', wallTint: '#fbf2ef', floorTint: '#f3e7de', skylight: '#fff3d6', guideBorder: '#9f1239' },
  zona2: { accent: '#10b981', wallTint: '#f3f7f2', floorTint: '#ebe7db', skylight: '#eefcf4', guideBorder: '#047857' },
  zona3a: { accent: '#d97706', wallTint: '#ece6da', floorTint: '#e2d7c4', skylight: '#fde9c2', guideBorder: '#92400e' },
  zona3b: { accent: '#c2410c', wallTint: '#f0e7d8', floorTint: '#e5d8c2', skylight: '#fde6bd', guideBorder: '#9a3412' },
  zona3c: { accent: '#991b1b', wallTint: '#efe5de', floorTint: '#e3d5ca', skylight: '#fbe4cf', guideBorder: '#7f1d1d' },
  zona3d: { accent: '#ca8a04', wallTint: '#ebe9df', floorTint: '#e0d9c8', skylight: '#fef0c7', guideBorder: '#854d0e' },
  zona4: { accent: '#d97706', wallTint: '#efe6d8', floorTint: '#e4d6c1', skylight: '#fde6bf', guideBorder: '#78350f' },
  zona5: { accent: '#c2410c', wallTint: '#f3f0e5', floorTint: '#ebe3d1', skylight: '#e8f4fc', guideBorder: '#3f6212' },
  zona6: { accent: '#ca8a04', wallTint: '#f1eef3', floorTint: '#e9e3d8', skylight: '#f3f0ff', guideBorder: '#312e81' },
  zona7: { accent: '#0284c7', wallTint: '#f7eef0', floorTint: '#ede2d8', skylight: '#eef8ff', guideBorder: '#881337' },
  zona8: { accent: '#b45309', wallTint: '#eaece4', floorTint: '#dfdacc', skylight: '#fef3c7', guideBorder: '#064e3b' },
  zona9: { accent: '#d97706', wallTint: '#ecebe7', floorTint: '#e1dbd0', skylight: '#fdebc8', guideBorder: '#1e3a8a' },
  zona10: { accent: '#ca8a04', wallTint: '#f6ece5', floorTint: '#ede0d2', skylight: '#fff2cf', guideBorder: '#7f1d1d' },
  zona11: { accent: '#b91c1c', wallTint: '#f8efe2', floorTint: '#efe3d0', skylight: '#ffefd6', guideBorder: '#991b1b' },
  zona12a: { accent: '#d97706', wallTint: '#eef3f6', floorTint: '#e7e2d7', skylight: '#e2f2ff', guideBorder: '#0f766e' },
  zona12b: { accent: '#047857', wallTint: '#f2eef6', floorTint: '#e9e2d8', skylight: '#f2ebff', guideBorder: '#581c87' },
  zona13: { accent: '#92400e', wallTint: '#f6f1e4', floorTint: '#ece3cf', skylight: '#f5f7ea', guideBorder: '#78350f' },
  zona14: { accent: '#ca8a04', wallTint: '#eff4ec', floorTint: '#e8e4d4', skylight: '#fff4d4', guideBorder: '#854d0e' },
  zona15: { accent: '#991b1b', wallTint: '#f3f2ef', floorTint: '#ebe4d8', skylight: '#eef5fc', guideBorder: '#991b1b' },
  zona16: { accent: '#7f1d1d', wallTint: '#f5ece6', floorTint: '#ece0d2', skylight: '#fff0cc', guideBorder: '#7f1d1d' }
};

function mixColors(hexA, hexB, t) {
  const c = new THREE.Color(hexA);
  c.lerp(new THREE.Color(hexB), t);
  return c;
}

function getTheme(zone) {
  const preset = ZONE_THEMES[zone.id];
  const accent = preset?.accent || zone.room?.accentColor || '#f59e0b';
  const wallTint = preset?.wallTint || mixColors('#f5efe4', zone.room?.wallColor || '#faf6ee', 0.24).getStyle();
  const floorTint = preset?.floorTint || mixColors('#efe5d4', zone.room?.floorColor || '#f3ead8', 0.2).getStyle();
  const skylight = preset?.skylight || '#fff4d4';
  const guideBorder = preset?.guideBorder || accent;

  // Warna panji & kain upacara mengikuti accentColor namun bergradasi beludru elegan
  const bannerColor = mixColors(accent, '#241418', 0.42).getStyle();
  const fogColor = mixColors(wallTint, '#efe7d8', 0.5).getStyle();
  const skyBg = mixColors(wallTint, '#f7f1e6', 0.4).getStyle();
  const patrolFogColor = mixColors('#1f284a', accent, 0.08).getStyle();

  return {
    accent,
    wallTint,
    floorTint,
    skylight,
    guideBorder,
    bannerColor,
    skyBg,
    fogColor,
    patrolFogColor,
    fogDensity: 0.0085
  };
}

// ============================================================================
// GENERATOR TEKSTUR PROSEDURAL RINGAN & CACHE GLOBAL
// ============================================================================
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

function getWarmMarbleFloorTexture() {
  return getCachedTexture('warm_marble_floor', 512, 512, (ctx, w, h) => {
    drawMarbleBase(ctx, w, h, {
      baseColor: '#f4ede1',
      cloudColors: [
        'rgba(232, 219, 198, 0.34)',
        'rgba(255, 252, 245, 0.36)',
        'rgba(220, 203, 178, 0.25)'
      ],
      veinColors: [
        'rgba(182, 160, 128, 0.36)',
        'rgba(205, 180, 140, 0.24)',
        'rgba(155, 134, 106, 0.22)'
      ],
      seed: 1945,
      withTileSeams: true
    });
  });
}

function getWarmMarbleWallTexture() {
  return getCachedTexture('warm_marble_wall', 512, 512, (ctx, w, h) => {
    drawMarbleBase(ctx, w, h, {
      baseColor: '#f7f2e9',
      cloudColors: [
        'rgba(236, 224, 206, 0.28)',
        'rgba(255, 253, 248, 0.32)',
        'rgba(226, 212, 190, 0.22)'
      ],
      veinColors: [
        'rgba(190, 170, 140, 0.24)',
        'rgba(208, 188, 154, 0.18)',
        'rgba(168, 148, 122, 0.16)'
      ],
      seed: 1708,
      withTileSeams: false
    });
  });
}

function getDarkMarbleTexture() {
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

function getTeakWoodTexture() {
  return getCachedTexture('teak_wood', 256, 512, (ctx, w, h) => {
    const rng = createSeededRng(4508);
    ctx.fillStyle = '#6c4327';
    ctx.fillRect(0, 0, w, h);

    // Pita serat kayu jati hangat vertikal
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

function getBrushedBrassTexture() {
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

function getFlutedBumpTexture() {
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

function getSunbeamGradientTexture() {
  return getCachedTexture(
    'sunbeam_grad',
    128,
    256,
    (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        const vy = 1 - y / (h - 1); // 1 di atas (jendela), 0 di bawah (lantai)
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

function getFloorRingGlowTexture() {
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

function getPortalGlowTexture() {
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

function getMuseumEnvTexture() {
  return getCachedTexture(
    'museum_env',
    128,
    64,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#fff7e6');
      grad.addColorStop(0.42, '#f4e3c3');
      grad.addColorStop(0.55, '#d8c29e');
      grad.addColorStop(1, '#8c785c');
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

function scalePlaneUVs(geo, rx, ry) {
  const uv = geo.attributes.uv;
  if (!uv) return geo;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry);
  }
  uv.needsUpdate = true;
  return geo;
}

function scaleShapeUVs(geo, tileSize = 3.4) {
  return scalePlaneUVs(geo, 1 / tileSize, 1 / tileSize);
}

function scaleBoxUVs(geo, w, h, d, tileSize = 3.2) {
  const uv = geo.attributes.uv;
  if (!uv || uv.count < 24) return geo;
  // Urutan face pada Three.js BoxGeometry: +X, -X, +Y, -Y, +Z, -Z (masing-masing 4 vertex)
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

// ============================================================================
// TEKSTUR DINAMIS PER ZONA (PLAKAT PODIUM & PAPAN NAMA PORTAL)
// ============================================================================
const PLAQUE_STYLES = {
  'explore:fresh': { bg: '#1a1613', border: '#34d399', subColor: '#6ee7b7', textColor: '#faf6ee', subText: '✓ DIPELAJARI' },
  'explore:due': { bg: '#1a1613', border: '#fb923c', subColor: '#fdba74', textColor: '#faf6ee', subText: '↻ PERLU PATROLI' },
  'explore:new': { bg: '#1a1613', border: '#d9a441', subColor: '#f5c66b', textColor: '#faf6ee', subText: 'PERIKSA OBJEK' },
  'patrol:mystery': { bg: '#1b1d36', border: '#818cf8', subColor: '#c7d2fe', textColor: '#eef2ff', subText: 'PATROLI SENJA' },
  'patrol:solved': { bg: '#15221d', border: '#34d399', subColor: '#6ee7b7', textColor: '#faf6ee', subText: '✓ TERUNGKAP' },
  'twk:hidden': { bg: '#181e2c', border: '#60a5fa', subColor: '#93c5fd', textColor: '#eff6ff', subText: 'KASUS TWK' },
  'twk:revealed': { bg: '#15221d', border: '#34d399', subColor: '#6ee7b7', textColor: '#faf6ee', subText: '✓ TEPAT' }
};

function createPlaqueTexture(mainText, styleKey, orderLabel = null, badgeMode = 'none') {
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

function createPortalSignTexture(label) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');

  // Latar perunggu gelap elegan
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 144);
  bgGrad.addColorStop(0, '#2a2219');
  bgGrad.addColorStop(1, '#19140e');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 144);

  // Bingkai kuningan ganda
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

function createChevronGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.14);
  shape.lineTo(0.15, 0.04);
  shape.lineTo(0.09, 0.1);
  shape.lineTo(0, -0.02);
  shape.lineTo(-0.09, 0.1);
  shape.lineTo(-0.15, 0.04);
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

// ============================================================================
// PEMBANTU GEOMETRI & TEMPLAT ARSITEKTUR
// ============================================================================
function createSharedMaterialSet(theme) {
  const floorWarmTex = getWarmMarbleFloorTexture();
  const wallWarmTex = getWarmMarbleWallTexture();
  const darkMarbleTex = getDarkMarbleTexture();
  const teakTex = getTeakWoodTexture();
  const brassTex = getBrushedBrassTexture();
  const flutedBump = getFlutedBumpTexture();

  return {
    floor: new THREE.MeshStandardMaterial({
      color: theme.floorTint,
      map: floorWarmTex,
      roughness: 0.36,
      metalness: 0.06
    }),
    wall: new THREE.MeshStandardMaterial({
      color: theme.wallTint,
      map: wallWarmTex,
      roughness: 0.7,
      metalness: 0.04
    }),
    stoneTrim: new THREE.MeshStandardMaterial({
      color: mixColors(theme.wallTint, '#e7dcc8', 0.5),
      map: wallWarmTex,
      roughness: 0.62,
      metalness: 0.05
    }),
    flutedStone: new THREE.MeshStandardMaterial({
      color: mixColors(theme.wallTint, '#f2eadc', 0.6),
      map: wallWarmTex,
      bumpMap: flutedBump,
      bumpScale: 0.032,
      roughness: 0.58,
      metalness: 0.04
    }),
    teak: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: teakTex,
      roughness: 0.56,
      metalness: 0.06
    }),
    darkWood: new THREE.MeshStandardMaterial({
      color: '#8f6c53',
      map: teakTex,
      roughness: 0.52,
      metalness: 0.08
    }),
    darkMarble: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: darkMarbleTex,
      roughness: 0.28,
      metalness: 0.12
    }),
    brass: new THREE.MeshStandardMaterial({
      color: '#f5d284',
      map: brassTex,
      emissive: '#785116',
      emissiveIntensity: 0.08,
      roughness: 0.3,
      metalness: 0.72
    }),
    banner: new THREE.MeshStandardMaterial({
      color: theme.bannerColor,
      roughness: 0.85,
      metalness: 0.04,
      side: THREE.DoubleSide
    }),
    accentTrim: new THREE.MeshStandardMaterial({
      color: theme.accent,
      emissive: theme.accent,
      emissiveIntensity: 0.14,
      roughness: 0.36,
      metalness: 0.32
    })
  };
}

function addWallBox(parent, w, h, d, x, y, z, mat) {
  const geo = scaleBoxUVs(new THREE.BoxGeometry(w, h, d), w, h, d, 3.4);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function buildPerimeterWalls(root, width, depth, wallHeight, mats) {
  const floorGeo = scalePlaneUVs(new THREE.PlaneGeometry(width, depth), width / 3.0, depth / 3.0);
  const floor = new THREE.Mesh(floorGeo, mats.floor);
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);

  addWallBox(root, width, wallHeight, 0.3, 0, wallHeight / 2, -depth / 2, mats.wall);
  addWallBox(root, width, wallHeight, 0.3, 0, wallHeight / 2, depth / 2, mats.wall);
  addWallBox(root, 0.3, wallHeight, depth, -width / 2, wallHeight / 2, 0, mats.wall);
  addWallBox(root, 0.3, wallHeight, depth, width / 2, wallHeight / 2, 0, mats.wall);

  // Lis dasar (baseboard) & cornice atas
  [
    { w: width, d: 0.14, x: 0, z: -depth / 2 + 0.16 },
    { w: width, d: 0.14, x: 0, z: depth / 2 - 0.16 },
    { w: 0.14, d: depth, x: -width / 2 + 0.16, z: 0 },
    { w: 0.14, d: depth, x: width / 2 - 0.16, z: 0 }
  ].forEach(({ w, d, x, z }) => {
    addWallBox(root, w, 0.24, d, x, 0.12, z, mats.stoneTrim);
    addWallBox(root, w, 0.16, d, x, wallHeight - 0.08, z, mats.stoneTrim);
  });
}

function addGoldAisleLines(root, width, depth, portalZ, mats) {
  const aisleHalf = Math.min(1.05, width * 0.12);
  const lineLen = depth - 1.2;
  const lineGeo = new THREE.PlaneGeometry(0.06, lineLen);
  [-aisleHalf, aisleHalf].forEach((lx) => {
    const line = new THREE.Mesh(lineGeo, mats.brass);
    line.rotation.x = -Math.PI / 2;
    line.position.set(lx, 0.006, 0);
    root.add(line);
  });

  // Garis lintang depan portal
  const crossGeo = new THREE.PlaneGeometry(aisleHalf * 2 + 0.6, 0.06);
  const cross = new THREE.Mesh(crossGeo, mats.brass);
  cross.rotation.x = -Math.PI / 2;
  cross.position.set(0, 0.007, portalZ + 1.15);
  root.add(cross);
}

// ----------------------------------------------------------------------------
// TEMPLAT 1: HERITAGE HALL (zona0, zona11, zona14)
// ----------------------------------------------------------------------------
function buildHeritageHall(ctx) {
  const { root, width, depth, mats, theme, skylightMat, sunbeamMats } = ctx;
  const wallH = 4.35;
  const peakY = 6.25;
  const rise = peakY - wallH;
  const halfW = width / 2;
  const slopeLen = Math.hypot(halfW, rise);
  const slopeAng = Math.atan2(rise, halfW);

  buildPerimeterWalls(root, width, depth, wallH, mats);
  addGoldAisleLines(root, width, depth, ctx.zone.portal.z, mats);

  // Plafon miring kiri & kanan + dinding segitiga ujung
  const roofGeoL = scalePlaneUVs(new THREE.PlaneGeometry(slopeLen + 0.1, depth), slopeLen / 3.2, depth / 3.2);
  const roofL = new THREE.Mesh(roofGeoL, mats.wall);
  roofL.position.set(-halfW / 2, wallH + rise / 2, 0);
  roofL.rotation.order = 'ZXY';
  roofL.rotation.set(Math.PI / 2, 0, slopeAng);
  root.add(roofL);

  const roofGeoR = scalePlaneUVs(new THREE.PlaneGeometry(slopeLen + 0.1, depth), slopeLen / 3.2, depth / 3.2);
  const roofR = new THREE.Mesh(roofGeoR, mats.wall);
  roofR.position.set(halfW / 2, wallH + rise / 2, 0);
  roofR.rotation.order = 'ZXY';
  roofR.rotation.set(Math.PI / 2, 0, -slopeAng);
  root.add(roofR);

  const gableShape = new THREE.Shape();
  gableShape.moveTo(-halfW, 0);
  gableShape.lineTo(halfW, 0);
  gableShape.lineTo(0, rise);
  gableShape.closePath();
  const gableGeo = scaleShapeUVs(new THREE.ShapeGeometry(gableShape), 3.4);
  [-depth / 2 + 0.05, depth / 2 - 0.05].forEach((gz, idx) => {
    const gable = new THREE.Mesh(gableGeo, mats.wall);
    gable.position.set(0, wallH, gz);
    if (idx === 1) gable.rotation.y = Math.PI;
    root.add(gable);
  });

  // Balok nok kayu jati di puncak
  addWallBox(root, 0.28, 0.28, depth, 0, peakY - 0.12, 0, mats.teak);

  const bayCount = Math.max(3, Math.round(depth / 4.2));
  const baySpacing = (depth - 1.2) / bayCount;
  const beamGeo = scaleBoxUVs(new THREE.BoxGeometry(slopeLen + 0.08, 0.22, 0.22), slopeLen, 0.22, 0.22, 2.5);
  const pilasterGeo = scaleBoxUVs(new THREE.BoxGeometry(0.18, wallH, 0.34), 0.18, wallH, 0.34, 2.5);
  const plinthGeo = scaleBoxUVs(new THREE.BoxGeometry(0.28, 0.92, 0.46), 0.28, 0.92, 0.46, 2.5);

  for (let i = 0; i <= bayCount; i++) {
    const pz = -depth / 2 + 0.6 + i * baySpacing;

    // Pilar kayu jati & alas podium dinding
    [-halfW + 0.18, halfW - 0.18].forEach((px) => {
      const pilaster = new THREE.Mesh(pilasterGeo, mats.teak);
      pilaster.position.set(px, wallH / 2, pz);
      const plinth = new THREE.Mesh(plinthGeo, mats.teak);
      plinth.position.set(px, 0.46, pz);
      root.add(pilaster, plinth);
    });

    // Kuda-kuda balok kayu jati miring
    if (i > 0 && i < bayCount) {
      const rafterL = new THREE.Mesh(beamGeo, mats.teak);
      rafterL.position.set(-halfW / 2, wallH + rise / 2 - 0.08, pz);
      rafterL.rotation.z = slopeAng;
      const rafterR = new THREE.Mesh(beamGeo, mats.teak);
      rafterR.position.set(halfW / 2, wallH + rise / 2 - 0.08, pz);
      rafterR.rotation.z = -slopeAng;
      root.add(rafterL, rafterR);
    }
  }

  // Bingkai dinding kuningan (kiri) & jendela lengkung tinggi + berkas cahaya (kanan)
  const beamTex = getSunbeamGradientTexture();
  const winPaneMat = skylightMat;
  const sunbeamMat = new THREE.MeshBasicMaterial({
    color: theme.skylight,
    map: beamTex,
    transparent: true,
    opacity: 0.17,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  sunbeamMats.push(sunbeamMat);

  const archShape = new THREE.Shape();
  const winW = Math.min(1.65, baySpacing * 0.56);
  const winRectH = 2.05;
  const winR = winW / 2;
  archShape.moveTo(-winR, 0);
  archShape.lineTo(winR, 0);
  archShape.lineTo(winR, winRectH);
  archShape.absarc(0, winRectH, winR, 0, Math.PI, false);
  archShape.closePath();
  const winGlassGeo = new THREE.ShapeGeometry(archShape, 16);

  const bayPanelW = Math.max(1.2, baySpacing - 0.68);
  const beamW = Math.max(1.4, winW + 0.4);
  const beamLen = Math.hypot(width * 0.65, 3.9);
  const beamPlaneGeo = new THREE.PlaneGeometry(beamW, beamLen);

  for (let i = 0; i < bayCount; i++) {
    const cz = -depth / 2 + 0.6 + (i + 0.5) * baySpacing;

    // Dinding kiri: bingkai panel kuningan persegi tinggi
    const leftX = -halfW + 0.16;
    const panelH = 2.55;
    const panelCenterY = 2.25;
    addWallBox(root, 0.03, 0.045, bayPanelW, leftX, panelCenterY + panelH / 2, cz, mats.brass);
    addWallBox(root, 0.03, 0.045, bayPanelW, leftX, panelCenterY - panelH / 2, cz, mats.brass);
    addWallBox(root, 0.03, panelH, 0.045, leftX, panelCenterY, cz - bayPanelW / 2, mats.brass);
    addWallBox(root, 0.03, panelH, 0.045, leftX, panelCenterY, cz + bayPanelW / 2, mats.brass);

    // Dinding kanan: jendela lengkung tinggi bercahaya + kusen
    const rightX = halfW - 0.165;
    const winGlass = new THREE.Mesh(winGlassGeo, winPaneMat);
    winGlass.position.set(rightX, 1.05, cz);
    winGlass.rotation.y = -Math.PI / 2;
    root.add(winGlass);

    // Kusen kayu/batu & palang jendela
    addWallBox(root, 0.08, 0.1, winW + 0.18, rightX - 0.02, 1.03, cz, mats.stoneTrim);
    addWallBox(root, 0.05, winRectH, 0.06, rightX - 0.02, 1.05 + winRectH / 2, cz - winR, mats.teak);
    addWallBox(root, 0.05, winRectH, 0.06, rightX - 0.02, 1.05 + winRectH / 2, cz + winR, mats.teak);
    addWallBox(root, 0.04, winRectH + winR * 0.85, 0.04, rightX - 0.03, 1.05 + (winRectH + winR * 0.85) / 2, cz, mats.teak);
    addWallBox(root, 0.04, 0.04, winW, rightX - 0.03, 2.2, cz, mats.teak);
    addWallBox(root, 0.04, 0.04, winW, rightX - 0.03, 3.05, cz, mats.teak);

    const archFrame = new THREE.Mesh(new THREE.TorusGeometry(winR + 0.03, 0.045, 6, 18, Math.PI), mats.teak);
    archFrame.position.set(rightX - 0.02, 1.05 + winRectH, cz);
    archFrame.rotation.y = -Math.PI / 2;
    root.add(archFrame);

    // Berkas cahaya matahari miring dari jendela kanan menyentuh lantai
    const sunbeam = new THREE.Mesh(beamPlaneGeo, sunbeamMat);
    const beamTilt = 0.82;
    const beamDirX = Math.sin(beamTilt);
    const beamDirY = Math.cos(beamTilt);
    sunbeam.position.set(
      rightX - 0.1 - beamDirX * (beamLen * 0.45),
      3.55 - beamDirY * (beamLen * 0.45),
      cz
    );
    sunbeam.rotation.order = 'YXZ';
    sunbeam.rotation.set(beamTilt, Math.PI / 2, 0);
    root.add(sunbeam);
  }
}

// ----------------------------------------------------------------------------
// TEMPLAT 2: DOMED ROTUNDA (zona1, zona10, zona16)
// ----------------------------------------------------------------------------
function sampleStadiumColonnade(width, depth, targetSpacing = 2.45) {
  const rx = width / 2 - 0.32;
  const straightHalf = Math.max(0, (depth - width) / 2);
  const arcLen = Math.PI * rx;
  const totalPerimeter = 2 * arcLen + 4 * straightHalf;
  const count = Math.max(12, Math.round(totalPerimeter / targetSpacing));
  const points = [];

  for (let i = 0; i < count; i++) {
    const s = (i / count) * totalPerimeter;
    let x = 0;
    let z = 0;
    if (s < straightHalf * 2) {
      // Sisi kanan dari belakang ke depan
      x = rx;
      z = -straightHalf + s;
    } else if (s < straightHalf * 2 + arcLen) {
      // Apse depan (+Z)
      const a = ((s - straightHalf * 2) / arcLen) * Math.PI;
      x = Math.cos(a) * rx;
      z = straightHalf + Math.sin(a) * rx;
    } else if (s < straightHalf * 4 + arcLen) {
      // Sisi kiri dari depan ke belakang
      const d = s - (straightHalf * 2 + arcLen);
      x = -rx;
      z = straightHalf - d;
    } else {
      // Apse belakang (-Z)
      const a = Math.PI + ((s - (straightHalf * 4 + arcLen)) / arcLen) * Math.PI;
      x = Math.cos(a) * rx;
      z = -straightHalf + Math.sin(a) * rx;
    }
    points.push({ x, z, angle: Math.atan2(-x, -z) });
  }
  return points;
}

function createBannerGeometry(w, h) {
  const tipDrop = 0.34;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(w / 2, 0);
  shape.lineTo(w / 2, -h + tipDrop);
  shape.lineTo(0, -h);
  shape.lineTo(-w / 2, -h + tipDrop);
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

function buildDomedRotunda(ctx) {
  const { root, width, depth, zone, mats, skylightMat, obstacles } = ctx;
  const wallH = 4.6;
  const domeR = Math.min(width, depth) * 0.42;

  buildPerimeterWalls(root, width, depth, wallH, mats);

  // Cincin emas konsentris di lantai marmer
  const innerRingR = Math.min(2.1, width * 0.175);
  const outerRingR = Math.min(3.3, width * 0.275);
  [
    [innerRingR, innerRingR + 0.08],
    [innerRingR + 0.24, innerRingR + 0.29],
    [outerRingR, outerRingR + 0.09]
  ].forEach(([rIn, rOut]) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 48), mats.brass);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.007;
    root.add(ring);
  });

  // Garis jalur emas sejajar menuju tengah & portal
  const runnerLen = depth - 1.2;
  const runnerGeo = new THREE.PlaneGeometry(0.06, runnerLen);
  [-0.95, 0.95].forEach((rx) => {
    const runner = new THREE.Mesh(runnerGeo, mats.brass);
    runner.rotation.x = -Math.PI / 2;
    runner.position.set(rx, 0.006, 0);
    root.add(runner);
  });

  // Kolonade pilar batu bergalur mengelilingi ruangan
  const ringPoints = sampleStadiumColonnade(width, depth, 2.5);
  const shaftGeo = new THREE.CylinderGeometry(0.19, 0.22, 3.84, 16);
  const basePlinthGeo = new THREE.BoxGeometry(0.56, 0.28, 0.56);
  const baseTorusGeo = new THREE.CylinderGeometry(0.24, 0.27, 0.12, 16);
  const neckGeo = new THREE.CylinderGeometry(0.22, 0.2, 0.08, 16);
  const capBlockGeo = new THREE.BoxGeometry(0.56, 0.22, 0.56);

  const pillarList = [];
  ringPoints.forEach((pt) => {
    // Sisakan bukaan lebar untuk gerbang portal di dinding belakang (z < 0)
    if (pt.z < -depth / 2 + 2.4 && Math.abs(pt.x) < 2.05) return;

    const col = new THREE.Group();
    col.position.set(pt.x, 0, pt.z);

    const plinth = new THREE.Mesh(basePlinthGeo, mats.stoneTrim);
    plinth.position.y = 0.14;
    const baseRing = new THREE.Mesh(baseTorusGeo, mats.stoneTrim);
    baseRing.position.y = 0.34;
    const shaft = new THREE.Mesh(shaftGeo, mats.flutedStone);
    shaft.position.y = 2.32;
    const neck = new THREE.Mesh(neckGeo, mats.brass);
    neck.position.y = 4.28;
    const cap = new THREE.Mesh(capBlockGeo, mats.stoneTrim);
    cap.position.y = 4.43;

    col.add(plinth, baseRing, shaft, neck, cap);
    root.add(col);
    pillarList.push(pt);
    obstacles.push({ x: pt.x, z: pt.z, r: 0.22 });
  });

  // Panji kain vertikal berlis emas di antara pilar
  const bannerW = 0.94;
  const bannerH = 2.55;
  const bannerGeo = createBannerGeometry(bannerW, bannerH);
  const rodGeo = new THREE.CylinderGeometry(0.025, 0.025, bannerW + 0.14, 8);
  const trimVertGeo = new THREE.BoxGeometry(0.04, bannerH - 0.34, 0.02);
  const tipLen = Math.hypot(bannerW / 2, 0.34);
  const tipAng = Math.atan2(0.34, bannerW / 2);
  const trimTipGeo = new THREE.BoxGeometry(tipLen + 0.02, 0.04, 0.02);

  for (let i = 0; i < pillarList.length; i++) {
    const a = pillarList[i];
    const b = pillarList[(i + 1) % pillarList.length];
    if (Math.hypot(b.x - a.x, b.z - a.z) > 4.1) continue;

    const mx = (a.x + b.x) * 0.5;
    const mz = (a.z + b.z) * 0.5;
    if (mz < -depth / 2 + 2.2 && Math.abs(mx) < 2.2) continue;

    const bayGroup = new THREE.Group();
    // Dorong sedikit ke luar garis pilar agar tidak menyentuh jalur berjalan
    const dirLen = Math.hypot(mx, mz) || 1;
    const pushOut = 0.08;
    bayGroup.position.set(mx + (mx / dirLen) * pushOut, 4.18, mz + (mz / dirLen) * pushOut);
    bayGroup.rotation.y = Math.atan2(-mx, -mz);

    const cloth = new THREE.Mesh(bannerGeo, mats.banner);
    const rod = new THREE.Mesh(rodGeo, mats.brass);
    rod.rotation.z = Math.PI / 2;

    const trimL = new THREE.Mesh(trimVertGeo, mats.brass);
    trimL.position.set(-bannerW / 2 + 0.02, -(bannerH - 0.34) / 2, 0.012);
    const trimR = trimL.clone();
    trimR.position.x = bannerW / 2 - 0.02;

    const tipL = new THREE.Mesh(trimTipGeo, mats.brass);
    tipL.position.set(-bannerW / 4, -bannerH + 0.17, 0.012);
    tipL.rotation.z = -tipAng;
    const tipR = new THREE.Mesh(trimTipGeo, mats.brass);
    tipR.position.set(bannerW / 4, -bannerH + 0.17, 0.012);
    tipR.rotation.z = tipAng;

    bayGroup.add(cloth, rod, trimL, trimR, tipL, tipR);
    root.add(bayGroup);
  }

  // Plafon keliling dengan lubang lingkaran untuk kubah bertingkat
  const ceilOuter = new THREE.Shape();
  ceilOuter.moveTo(-width / 2, -depth / 2);
  ceilOuter.lineTo(width / 2, -depth / 2);
  ceilOuter.lineTo(width / 2, depth / 2);
  ceilOuter.lineTo(-width / 2, depth / 2);
  ceilOuter.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, domeR, 0, Math.PI * 2, true);
  ceilOuter.holes.push(hole);

  const soffitGeo = scaleShapeUVs(new THREE.ShapeGeometry(ceilOuter, 32), 3.4);
  const soffit = new THREE.Mesh(soffitGeo, mats.wall);
  soffit.rotation.x = Math.PI / 2;
  soffit.position.y = wallH;
  root.add(soffit);

  // Kubah bertingkat (drum cincin + kubah berusuk + skylight oculus terang)
  const drumRing1 = new THREE.Mesh(
    new THREE.CylinderGeometry(domeR * 0.94, domeR, 0.36, 32, 1, true),
    mats.stoneTrim
  );
  drumRing1.material = mats.stoneTrim.clone();
  drumRing1.material.side = THREE.BackSide;
  drumRing1.position.y = wallH + 0.18;

  const corniceTorus1 = new THREE.Mesh(new THREE.TorusGeometry(domeR, 0.1, 8, 36), mats.stoneTrim);
  corniceTorus1.rotation.x = Math.PI / 2;
  corniceTorus1.position.y = wallH + 0.02;

  const drumRing2 = new THREE.Mesh(
    new THREE.CylinderGeometry(domeR * 0.84, domeR * 0.92, 0.32, 32, 1, true),
    drumRing1.material
  );
  drumRing2.position.y = wallH + 0.52;

  const corniceTorus2 = new THREE.Mesh(new THREE.TorusGeometry(domeR * 0.9, 0.075, 8, 36), mats.brass);
  corniceTorus2.rotation.x = Math.PI / 2;
  corniceTorus2.position.y = wallH + 0.38;

  const oculusR = domeR * 0.38;
  const domeShellMat = mats.wall.clone();
  domeShellMat.side = THREE.BackSide;
  const domeShell = new THREE.Mesh(
    new THREE.SphereGeometry(domeR * 0.85, 28, 10, 0, Math.PI * 2, 0.42, Math.PI / 2 - 0.42),
    domeShellMat
  );
  domeShell.scale.y = 0.58;
  domeShell.position.y = wallH + 0.68;

  // Rusuk kubah (coffered ribs)
  const ribGeo = new THREE.TorusGeometry(domeR * 0.84, 0.055, 6, 16, Math.PI * 0.34);
  for (let i = 0; i < 12; i++) {
    const rib = new THREE.Mesh(ribGeo, mats.stoneTrim);
    rib.position.y = wallH + 0.68;
    rib.scale.y = 0.58;
    rib.rotation.y = (i / 12) * Math.PI * 2;
    root.add(rib);
  }

  // Puncak skylight oculus terang
  const oculusY = wallH + 0.68 + Math.cos(0.42) * domeR * 0.85 * 0.58;
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(oculusR + 0.04, 0.07, 8, 28), mats.stoneTrim);
  oculusRing.rotation.x = Math.PI / 2;
  oculusRing.position.y = oculusY - 0.04;

  const oculusDisc = new THREE.Mesh(new THREE.CircleGeometry(oculusR + 0.08, 28), skylightMat);
  oculusDisc.rotation.x = Math.PI / 2;
  oculusDisc.position.y = oculusY + 0.04;

  // Palang kisi-kisi kaca skylight
  const mullionGeo = new THREE.BoxGeometry(oculusR * 2, 0.04, 0.04);
  for (let m = 0; m < 4; m++) {
    const bar = new THREE.Mesh(mullionGeo, mats.stoneTrim);
    bar.position.y = oculusY - 0.01;
    bar.rotation.y = (m / 4) * Math.PI;
    root.add(bar);
  }

  root.add(drumRing1, corniceTorus1, drumRing2, corniceTorus2, domeShell, oculusRing, oculusDisc);
}

// ----------------------------------------------------------------------------
// TEMPLAT 3: PARLIAMENT CHAMBER (zona2, zona6, zona7)
// ----------------------------------------------------------------------------
function buildParliamentChamber(ctx) {
  const { root, width, depth, zone, mats, skylightMat } = ctx;
  const wallH = 4.4;
  const halfW = width / 2;

  buildPerimeterWalls(root, width, depth, wallH, mats);
  addGoldAisleLines(root, width, depth, zone.portal.z, mats);

  // Plafon utama dengan ceruk skylight pusat
  const ceilW = Math.min(width * 0.48, 5.2);
  const ceilD = Math.min(depth * 0.48, 7.2);
  const ceilOuter = new THREE.Shape();
  ceilOuter.moveTo(-halfW, -depth / 2);
  ceilOuter.lineTo(halfW, -depth / 2);
  ceilOuter.lineTo(halfW, depth / 2);
  ceilOuter.lineTo(-halfW, depth / 2);
  ceilOuter.closePath();

  const wellHole = new THREE.Path();
  wellHole.moveTo(-ceilW / 2, -ceilD / 2);
  wellHole.lineTo(-ceilW / 2, ceilD / 2);
  wellHole.lineTo(ceilW / 2, ceilD / 2);
  wellHole.lineTo(ceilW / 2, -ceilD / 2);
  wellHole.closePath();
  ceilOuter.holes.push(wellHole);

  const ceilSoffit = new THREE.Mesh(scaleShapeUVs(new THREE.ShapeGeometry(ceilOuter), 3.4), mats.wall);
  ceilSoffit.rotation.x = Math.PI / 2;
  ceilSoffit.position.y = wallH;
  root.add(ceilSoffit);

  // Ceruk pencahayaan plafon terpusat + lampu cincin seremonial
  const skylightY = wallH + 0.42;
  const skylightWell = new THREE.Mesh(new THREE.PlaneGeometry(ceilW + 0.1, ceilD + 0.1), skylightMat);
  skylightWell.rotation.x = Math.PI / 2;
  skylightWell.position.y = skylightY;
  root.add(skylightWell);

  addWallBox(root, ceilW + 0.24, 0.45, 0.14, 0, wallH + 0.22, -ceilD / 2, mats.stoneTrim);
  addWallBox(root, ceilW + 0.24, 0.45, 0.14, 0, wallH + 0.22, ceilD / 2, mats.stoneTrim);
  addWallBox(root, 0.14, 0.45, ceilD, -ceilW / 2, wallH + 0.22, 0, mats.stoneTrim);
  addWallBox(root, 0.14, 0.45, ceilD, ceilW / 2, wallH + 0.22, 0, mats.stoneTrim);

  // Kisi-kisi kuningan di langit-langit terpusat
  for (let i = -1; i <= 1; i++) {
    addWallBox(root, ceilW, 0.07, 0.08, 0, skylightY - 0.05, (i * ceilD) / 4, mats.brass);
    addWallBox(root, 0.08, 0.07, ceilD, (i * ceilW) / 4, skylightY - 0.05, 0, mats.brass);
  }

  // Cincin gantung seremonial di tengah balai parlemen
  const chandelierR = Math.min(ceilW, ceilD) * 0.34;
  const chandelier = new THREE.Mesh(new THREE.TorusGeometry(chandelierR, 0.055, 8, 32), mats.brass);
  chandelier.rotation.x = Math.PI / 2;
  chandelier.position.y = wallH - 0.26;
  root.add(chandelier);

  // Panel dinding berbingkai vertikal + alas kayu gelap di sisi kiri & kanan
  const bayCount = Math.max(3, Math.round(depth / 3.6));
  const baySpacing = (depth - 1.2) / bayCount;
  const pilasterGeo = scaleBoxUVs(new THREE.BoxGeometry(0.18, wallH, 0.28), 0.18, wallH, 0.28, 2.8);

  addWallBox(root, 0.08, 1.05, depth - 0.4, -halfW + 0.17, 0.525, 0, mats.darkWood);
  addWallBox(root, 0.08, 1.05, depth - 0.4, halfW - 0.17, 0.525, 0, mats.darkWood);

  for (let i = 0; i <= bayCount; i++) {
    const pz = -depth / 2 + 0.6 + i * baySpacing;
    [-halfW + 0.18, halfW - 0.18].forEach((px) => {
      const pilaster = new THREE.Mesh(pilasterGeo, mats.stoneTrim);
      pilaster.position.set(px, wallH / 2, pz);
      const brassCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.34), mats.brass);
      brassCap.position.set(px, wallH - 0.22, pz);
      root.add(pilaster, brassCap);
    });

    if (i < bayCount) {
      const cz = pz + baySpacing / 2;
      const pw = Math.max(1.0, baySpacing - 0.58);
      [-halfW + 0.17, halfW - 0.17].forEach((px) => {
        // Bingkai panel vertikal ganda
        addWallBox(root, 0.04, 2.55, 0.05, px, 2.5, cz - pw / 2, mats.brass);
        addWallBox(root, 0.04, 2.55, 0.05, px, 2.5, cz + pw / 2, mats.brass);
        addWallBox(root, 0.04, 0.05, pw, px, 3.76, cz, mats.brass);
        addWallBox(root, 0.04, 0.05, pw, px, 1.22, cz, mats.brass);
        addWallBox(root, 0.04, 2.4, 0.04, px, 2.5, cz, mats.accentTrim);
      });
    }
  }

  // Aksen lengkung panggung di area portal
  const stageZ = -depth / 2 + 1.25;
  const stageW = Math.min(width * 0.54, 6.2);
  const stageFloor = new THREE.Mesh(new THREE.BoxGeometry(stageW, 0.024, 2.1), mats.darkMarble);
  stageFloor.position.set(0, 0.012, stageZ);
  const stageEdge = new THREE.Mesh(new THREE.BoxGeometry(stageW + 0.08, 0.028, 0.07), mats.brass);
  stageEdge.position.set(0, 0.014, stageZ + 1.05);
  root.add(stageFloor, stageEdge);

  // Lengkung proscenium panggung megah di dinding belakang
  const proscZ = -depth / 2 + 0.26;
  const proscR = Math.min(2.35, stageW * 0.42);
  const proscPillarGeo = new THREE.CylinderGeometry(0.18, 0.2, 2.45, 14);
  [-proscR, proscR].forEach((px) => {
    const p = new THREE.Mesh(proscPillarGeo, mats.flutedStone);
    p.position.set(px, 1.225, proscZ);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.46), mats.brass);
    cap.position.set(px, 2.5, proscZ);
    root.add(p, cap);
  });

  const proscArch = new THREE.Mesh(new THREE.TorusGeometry(proscR, 0.13, 8, 28, Math.PI), mats.stoneTrim);
  proscArch.position.set(0, 2.52, proscZ);
  const proscBrassArch = new THREE.Mesh(new THREE.TorusGeometry(proscR - 0.14, 0.04, 6, 28, Math.PI), mats.brass);
  proscBrassArch.position.set(0, 2.52, proscZ + 0.04);
  root.add(proscArch, proscBrassArch);
}

// ----------------------------------------------------------------------------
// TEMPLAT 4: EXECUTIVE ARCHIVE (zona3a..3d, zona4, zona8, zona9)
// ----------------------------------------------------------------------------
function buildExecutiveArchive(ctx) {
  const { root, width, depth, zone, mats, skylightMat, spotBeamMats } = ctx;
  const wallH = 4.35;
  const halfW = width / 2;

  buildPerimeterWalls(root, width, depth, wallH, mats);
  addGoldAisleLines(root, width, depth, zone.portal.z, mats);

  // Plafon panel kayu gelap dengan jalur skylight linier di tengah
  const ceilGeo = scalePlaneUVs(new THREE.PlaneGeometry(width, depth), width / 3.0, depth / 3.0);
  const ceil = new THREE.Mesh(ceilGeo, mats.darkWood);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = wallH;
  root.add(ceil);

  const skyStrip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, depth - 2.4), skylightMat);
  skyStrip.position.set(0, wallH - 0.03, 0);
  root.add(skyStrip);

  // Balok plafon kayu gelap & lis kuningan
  const bayCount = Math.max(3, Math.round(depth / 3.5));
  const baySpacing = (depth - 1.2) / bayCount;
  for (let i = 1; i < bayCount; i++) {
    const bz = -depth / 2 + 0.6 + i * baySpacing;
    addWallBox(root, width - 0.3, 0.18, 0.24, 0, wallH - 0.09, bz, mats.darkWood);
  }

  // Panel kayu gelap & kolom kuningan di sisi kiri-kanan ruangan
  addWallBox(root, 0.1, 1.32, depth - 0.4, -halfW + 0.17, 0.66, 0, mats.darkWood);
  addWallBox(root, 0.1, 1.32, depth - 0.4, halfW - 0.17, 0.66, 0, mats.darkWood);
  addWallBox(root, 0.12, 0.05, depth - 0.4, -halfW + 0.18, 1.33, 0, mats.brass);
  addWallBox(root, 0.12, 0.05, depth - 0.4, halfW - 0.18, 1.33, 0, mats.brass);

  const colGeo = new THREE.CylinderGeometry(0.11, 0.13, wallH - 0.36, 12);
  const pedGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);

  for (let i = 0; i <= bayCount; i++) {
    const pz = -depth / 2 + 0.6 + i * baySpacing;
    [-halfW + 0.2, halfW - 0.2].forEach((px) => {
      const ped = new THREE.Mesh(pedGeo, mats.darkMarble);
      ped.position.set(px, 0.16, pz);
      const col = new THREE.Mesh(colGeo, mats.brass);
      col.position.set(px, 0.32 + (wallH - 0.36) / 2, pz);
      const cap = new THREE.Mesh(pedGeo, mats.brass);
      cap.scale.y = 0.5;
      cap.position.set(px, wallH - 0.12, pz);
      root.add(ped, col, cap);
    });

    // Rak arsip kayu gelap tipis di tiap teluk dinding
    if (i < bayCount) {
      const cz = pz + baySpacing / 2;
      const shelfW = Math.max(0.9, baySpacing - 0.56);
      [-halfW + 0.17, halfW - 0.17].forEach((px) => {
        addWallBox(root, 0.08, 2.35, shelfW, px, 2.55, cz, mats.darkWood);
        [1.95, 2.55, 3.15].forEach((sy) => {
          addWallBox(root, 0.11, 0.04, shelfW - 0.14, px, sy, cz, mats.brass);
        });
      });
    }
  }

  // Tata lampu sorot hangat terarah di tiap lokus (cone cahaya aditif ringan + rumah lampu kuningan)
  const coneGeo = new THREE.ConeGeometry(1.18, 3.2, 16, 1, true);
  const fixtureGeo = new THREE.CylinderGeometry(0.16, 0.22, 0.22, 12);
  const bulbGeo = new THREE.CircleGeometry(0.16, 12);
  const poolGeo = new THREE.CircleGeometry(1.12, 24);
  const beamTex = getSunbeamGradientTexture();

  const coneMat = new THREE.MeshBasicMaterial({
    color: '#ffe3a8',
    map: beamTex,
    transparent: true,
    opacity: 0.11,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const poolMat = new THREE.MeshBasicMaterial({
    color: '#ffd98e',
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff3c4' });
  spotBeamMats.push(coneMat, poolMat);

  zone.loci.forEach((locus) => {
    const [lx, , lz] = locus.position;
    const housing = new THREE.Mesh(fixtureGeo, mats.brass);
    housing.position.set(lx, wallH - 0.14, lz);

    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set(lx, wallH - 0.255, lz);

    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(lx, wallH - 1.82, lz);

    const pool = new THREE.Mesh(poolGeo, poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(lx, 0.009, lz);

    root.add(housing, bulb, cone, pool);
  });
}

// ----------------------------------------------------------------------------
// TEMPLAT 5: ATRIUM GALLERY (zona5, zona12a, zona12b, zona13, zona15)
// ----------------------------------------------------------------------------
function buildAtriumGallery(ctx) {
  const { root, width, depth, zone, mats, skylightMat, sunbeamMats } = ctx;
  const wallH = 4.4;
  const skyY = 5.15;
  const halfW = width / 2;

  buildPerimeterWalls(root, width, depth, wallH, mats);
  addGoldAisleLines(root, width, depth, zone.portal.z, mats);

  // Plafon rangka kaca tinggi (skylight grid atrium)
  const skyW = width * 0.68;
  const skyD = depth * 0.72;
  const outer = new THREE.Shape();
  outer.moveTo(-halfW, -depth / 2);
  outer.lineTo(halfW, -depth / 2);
  outer.lineTo(halfW, depth / 2);
  outer.lineTo(-halfW, depth / 2);
  outer.closePath();

  const skyHole = new THREE.Path();
  skyHole.moveTo(-skyW / 2, -skyD / 2);
  skyHole.lineTo(-skyW / 2, skyD / 2);
  skyHole.lineTo(skyW / 2, skyD / 2);
  skyHole.lineTo(skyW / 2, -skyD / 2);
  skyHole.closePath();
  outer.holes.push(skyHole);

  const perimeterCeil = new THREE.Mesh(scaleShapeUVs(new THREE.ShapeGeometry(outer), 3.4), mats.wall);
  perimeterCeil.rotation.x = Math.PI / 2;
  perimeterCeil.position.y = wallH;
  root.add(perimeterCeil);

  // Dinding clerestory naik ke skylight grid
  const clereH = skyY - wallH;
  addWallBox(root, skyW + 0.2, clereH, 0.14, 0, wallH + clereH / 2, -skyD / 2, mats.stoneTrim);
  addWallBox(root, skyW + 0.2, clereH, 0.14, 0, wallH + clereH / 2, skyD / 2, mats.stoneTrim);
  addWallBox(root, 0.14, clereH, skyD, -skyW / 2, wallH + clereH / 2, 0, mats.stoneTrim);
  addWallBox(root, 0.14, clereH, skyD, skyW / 2, wallH + clereH / 2, 0, mats.stoneTrim);

  const skyGlass = new THREE.Mesh(new THREE.PlaneGeometry(skyW + 0.1, skyD + 0.1), skylightMat);
  skyGlass.rotation.x = Math.PI / 2;
  skyGlass.position.y = skyY;
  root.add(skyGlass);

  // Rangka kaca grid (mullions)
  const cols = Math.max(3, Math.round(skyW / 2.2));
  const rows = Math.max(4, Math.round(skyD / 2.4));
  for (let c = 1; c < cols; c++) {
    const gx = -skyW / 2 + (skyW * c) / cols;
    addWallBox(root, 0.08, 0.1, skyD, gx, skyY - 0.05, 0, mats.brass);
  }
  for (let r = 1; r < rows; r++) {
    const gz = -skyD / 2 + (skyD * r) / rows;
    addWallBox(root, skyW, 0.1, 0.08, 0, skyY - 0.05, gz, mats.brass);
  }

  // Berkas cahaya lembut turun dari skylight grid
  const shaftMat = new THREE.MeshBasicMaterial({
    color: themeColorSafe(ctx.theme.skylight),
    map: getSunbeamGradientTexture(),
    transparent: true,
    opacity: 0.09,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  sunbeamMats.push(shaftMat);
  const shaftPlane = new THREE.Mesh(new THREE.PlaneGeometry(skyW * 0.65, 4.4), shaftMat);
  shaftPlane.position.set(0, 2.7, 0);
  root.add(shaftPlane);

  // Pilar galeri terang sepanjang sisi ruangan
  const bayCount = Math.max(3, Math.round(depth / 3.8));
  const baySpacing = (depth - 1.4) / bayCount;
  const shaftGeo = new THREE.CylinderGeometry(0.18, 0.21, wallH - 0.45, 16);
  const collarGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.09, 16);

  for (let i = 0; i <= bayCount; i++) {
    const pz = -depth / 2 + 0.7 + i * baySpacing;
    [-halfW + 0.24, halfW - 0.24].forEach((px) => {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.26, 0.52), mats.stoneTrim);
      plinth.position.set(px, 0.13, pz);
      const shaft = new THREE.Mesh(shaftGeo, mats.flutedStone);
      shaft.position.set(px, 0.26 + (wallH - 0.45) / 2, pz);
      const collar = new THREE.Mesh(collarGeo, mats.brass);
      collar.position.set(px, wallH - 0.18, pz);
      root.add(plinth, shaft, collar);
    });
  }

  // Aksen Gapura Nusantara bertingkat di ujung ruangan (mengapit portal)
  const gapuraZ = -depth / 2 + 0.24;
  [-1.78, 1.78].forEach((gx) => {
    const sign = Math.sign(gx);
    // Tiga undakan batu candi/gapura + aksen ukiran kuningan
    addWallBox(root, 0.78, 0.45, 0.34, gx + sign * 0.15, 0.225, gapuraZ, mats.stoneTrim);
    addWallBox(root, 0.64, 2.45, 0.3, gx + sign * 0.08, 1.67, gapuraZ, mats.stoneTrim);
    addWallBox(root, 0.68, 0.07, 0.34, gx + sign * 0.08, 1.6, gapuraZ, mats.brass);
    addWallBox(root, 0.68, 0.07, 0.34, gx + sign * 0.08, 2.85, gapuraZ, mats.brass);

    // Atap undakan piramidal sayap gapura
    addWallBox(root, 0.82, 0.22, 0.34, gx + sign * 0.02, 3.0, gapuraZ, mats.stoneTrim);
    addWallBox(root, 0.58, 0.22, 0.28, gx - sign * 0.08, 3.22, gapuraZ, mats.stoneTrim);
    addWallBox(root, 0.36, 0.2, 0.22, gx - sign * 0.16, 3.43, gapuraZ, mats.brass);
  });

  // Mahkota puncak Gapura Nusantara di atas lengkung portal
  addWallBox(root, 2.9, 0.22, 0.32, 0, 3.55, gapuraZ, mats.stoneTrim);
  addWallBox(root, 2.1, 0.2, 0.28, 0, 3.76, gapuraZ, mats.stoneTrim);
  addWallBox(root, 1.25, 0.18, 0.24, 0, 3.95, gapuraZ, mats.brass);
  const kemuncak = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.48, 4), mats.brass);
  kemuncak.rotation.y = Math.PI / 4;
  kemuncak.position.set(0, 4.24, gapuraZ);
  root.add(kemuncak);
}

function themeColorSafe(c) {
  return c || '#fff4d4';
}

// ============================================================================
// PODIUM OKTAGONAL BERTINGKAT & GERBANG PORTAL LENGKUNG
// ============================================================================
function buildUpgradedPodiums(ctx) {
  const { root, zone, mats, theme, podiumStates, animations, interactables, obstacles } = ctx;

  const branchTrimMat = new THREE.MeshStandardMaterial({
    color: '#e5b85c',
    map: getBrushedBrassTexture(),
    emissive: '#a16207',
    emissiveIntensity: 0.18,
    roughness: 0.28,
    metalness: 0.72
  });
  const abolishedTrimMat = new THREE.MeshStandardMaterial({
    color: '#b91c1c',
    emissive: '#991b1b',
    emissiveIntensity: 0.18,
    roughness: 0.4,
    metalness: 0.22
  });

  // Geometri bersama untuk seluruh podium di ruangan (di-dispose bersih saat ganti zona)
  const plinthGeo = new THREE.CylinderGeometry(0.7, 0.74, 0.12, 8);
  const lowerBrassGeo = new THREE.CylinderGeometry(0.62, 0.66, 0.06, 8);
  const stepNeckGeo = new THREE.CylinderGeometry(0.57, 0.6, 0.05, 8);
  const shaftGeo = new THREE.CylinderGeometry(0.52, 0.55, 0.54, 8);
  const upperBrassGeo = new THREE.CylinderGeometry(0.6, 0.55, 0.06, 8);
  const topCapGeo = new THREE.CylinderGeometry(0.65, 0.62, 0.11, 8);
  const statusRingGeo = new THREE.TorusGeometry(0.58, 0.02, 8, 24);
  const plaqueGeo = new THREE.PlaneGeometry(0.38, 0.145);
  const floorRingGeo = new THREE.RingGeometry(0.81, 0.94, 40);
  const floorHaloGeo = new THREE.RingGeometry(0.72, 1.12, 40);
  const hitboxGeo = new THREE.CylinderGeometry(0.88, 0.88, 2.35, 8);
  const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
  const floorGlowTex = getFloorRingGlowTexture();

  const octAlign = Math.PI / 8;

  zone.loci.forEach((locus) => {
    const [px, , pz] = locus.position;
    const podiumGroup = new THREE.Group();
    podiumGroup.position.set(px, 0, pz);

    const isAbolished = Boolean(locus.isAbolished);
    const colMat = isAbolished ? mats.darkMarble.clone() : mats.darkMarble;

    const plinth = new THREE.Mesh(plinthGeo, mats.darkMarble);
    plinth.position.y = 0.06;
    plinth.rotation.y = octAlign;

    const lowerBrass = new THREE.Mesh(lowerBrassGeo, mats.brass);
    lowerBrass.position.y = 0.15;
    lowerBrass.rotation.y = octAlign;

    const stepNeck = new THREE.Mesh(stepNeckGeo, mats.darkMarble);
    stepNeck.position.y = 0.205;
    stepNeck.rotation.y = octAlign;

    const shaft = new THREE.Mesh(shaftGeo, colMat);
    shaft.position.y = 0.5;
    shaft.rotation.y = octAlign;

    const upperBrass = new THREE.Mesh(upperBrassGeo, mats.brass);
    upperBrass.position.y = 0.8;
    upperBrass.rotation.y = octAlign;

    const topCap = new THREE.Mesh(topCapGeo, mats.darkMarble);
    topCap.position.y = 0.885;
    topCap.rotation.y = octAlign;

    podiumGroup.add(plinth, lowerBrass, stepNeck, shaft, upperBrass, topCap);

    // Kerah ganda aksen emas khusus pasal sisipan amandemen
    if (locus.isAmendmentBranch) {
      const midLower = new THREE.Mesh(new THREE.CylinderGeometry(0.555, 0.565, 0.032, 8), branchTrimMat);
      midLower.position.y = 0.245;
      midLower.rotation.y = octAlign;
      const midUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.545, 0.032, 8), branchTrimMat);
      midUpper.position.y = 0.755;
      midUpper.rotation.y = octAlign;
      podiumGroup.add(midLower, midUpper);
    }

    // Penanda monumen Bab Dihapus (aktif di Eksplorasi; netral di Patroli/TWK)
    let abolishedTrimGroup = null;
    if (isAbolished) {
      abolishedTrimGroup = new THREE.Group();
      const diagGeo = new THREE.BoxGeometry(0.42, 0.038, 0.03);
      [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ang) => {
        const ribA = new THREE.Mesh(diagGeo, abolishedTrimMat);
        ribA.position.set(Math.sin(ang) * 0.5, 0.5, Math.cos(ang) * 0.5);
        ribA.rotation.y = ang;
        ribA.rotation.z = 0.45;
        const ribB = new THREE.Mesh(diagGeo, branchTrimMat);
        ribB.position.set(Math.sin(ang) * 0.5, 0.5, Math.cos(ang) * 0.5);
        ribB.rotation.y = ang;
        ribB.rotation.z = -0.45;
        abolishedTrimGroup.add(ribA, ribB);
      });
      podiumGroup.add(abolishedTrimGroup);
    }

    // Cincin LED status di bibir atas podium
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#3b82f6',
      emissive: '#2563eb',
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.14
    });
    const statusRing = new THREE.Mesh(statusRingGeo, ringMat);
    statusRing.rotation.x = Math.PI / 2;
    statusRing.position.y = 0.945;
    podiumGroup.add(statusRing);

    // Cincin lantai bercahaya (aktif untuk podium dibidik / terdekat)
    const floorRingMat = new THREE.MeshBasicMaterial({
      color: '#fde68a',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const floorHaloMat = new THREE.MeshBasicMaterial({
      color: '#fbbf24',
      map: floorGlowTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const floorRingGroup = new THREE.Group();
    const floorRingMesh = new THREE.Mesh(floorRingGeo, floorRingMat);
    floorRingMesh.rotation.x = -Math.PI / 2;
    floorRingMesh.position.y = 0.016;
    const floorHaloMesh = new THREE.Mesh(floorHaloGeo, floorHaloMat);
    floorHaloMesh.rotation.x = -Math.PI / 2;
    floorHaloMesh.position.y = 0.013;
    floorRingGroup.add(floorHaloMesh, floorRingMesh);
    podiumGroup.add(floorRingGroup);

    // 4 Plakat museum ramping rata dengan sisi datar oktagonal
    const plaqueMat = new THREE.MeshBasicMaterial({ map: null });
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ang) => {
      const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaque.position.set(Math.sin(ang) * 0.498, 0.51, Math.cos(ang) * 0.498);
      plaque.rotation.y = ang;
      podiumGroup.add(plaque);
    });

    const { group: objGroup, animate, particles } = createMnemonicMesh(locus.meshType, theme.accent);
    objGroup.position.y = 1.64;
    podiumGroup.add(objGroup);
    if (particles?.points) {
      particles.points.position.y = 1.56;
      podiumGroup.add(particles.points);
    }
    animations.push(animate);

    const hitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
    hitbox.position.y = 1.25;
    hitbox.userData = { kind: 'locus', locus };
    podiumGroup.add(hitbox);

    podiumStates.set(locus.id, {
      px,
      pz,
      plaqueMat,
      ringMat,
      floorRingGroup,
      floorRingMat,
      floorHaloMat,
      floorGlowAlpha: 0,
      objGroup,
      particles,
      code: locus.code,
      order: locus.order,
      isAmendmentBranch: Boolean(locus.isAmendmentBranch),
      isAbolished,
      abolishedBodyMat: isAbolished ? colMat : null,
      abolishedTrimGroup,
      plaqueKey: null,
      ringColor: '#3b82f6',
      baseEmissive: 0.65,
      pulseRing: false,
      flashColor: null,
      flashUntil: 0,
      focusScale: 1
    });

    interactables.push(hitbox);
    obstacles.push({ x: px, z: pz, r: 0.88 });
    root.add(podiumGroup);
  });
}

function buildArchedPortal(ctx) {
  const { root, zone, mats, theme, interactables } = ctx;
  const portalGroup = new THREE.Group();
  portalGroup.position.set(zone.portal.x, 0, zone.portal.z + 0.18);

  const jambH = 2.15;
  const archR = 1.04;

  // Pilar kusen marmer kiri & kanan
  const postGeo = new THREE.BoxGeometry(0.32, jambH, 0.34);
  const leftPost = new THREE.Mesh(postGeo, mats.stoneTrim);
  const rightPost = new THREE.Mesh(postGeo, mats.stoneTrim);
  leftPost.position.set(-archR - 0.14, jambH / 2, 0);
  rightPost.position.set(archR + 0.14, jambH / 2, 0);

  // Lengkung batu luar + lis kuningan bercahaya bagian dalam
  const outerArch = new THREE.Mesh(
    new THREE.TorusGeometry(archR + 0.14, 0.17, 10, 28, Math.PI),
    mats.stoneTrim
  );
  outerArch.position.set(0, jambH, 0);

  const glowFrameMat = new THREE.MeshStandardMaterial({
    color: '#fde68a',
    emissive: '#f5b942',
    emissiveIntensity: 1.25,
    roughness: 0.25,
    metalness: 0.45
  });
  const innerGlowArch = new THREE.Mesh(
    new THREE.TorusGeometry(archR - 0.01, 0.052, 8, 28, Math.PI),
    glowFrameMat
  );
  innerGlowArch.position.set(0, jambH, 0.04);

  const stripGeo = new THREE.BoxGeometry(0.08, jambH, 0.1);
  const leftGlowStrip = new THREE.Mesh(stripGeo, glowFrameMat);
  const rightGlowStrip = new THREE.Mesh(stripGeo, glowFrameMat);
  leftGlowStrip.position.set(-archR + 0.01, jambH / 2, 0.04);
  rightGlowStrip.position.set(archR - 0.01, jambH / 2, 0.04);

  // Isi membran portal lengkung bercahaya (area raycast interaksi)
  const archCoreShape = new THREE.Shape();
  archCoreShape.moveTo(-archR + 0.02, 0);
  archCoreShape.lineTo(archR - 0.02, 0);
  archCoreShape.lineTo(archR - 0.02, jambH);
  archCoreShape.absarc(0, jambH, archR - 0.02, 0, Math.PI, false);
  archCoreShape.closePath();

  const portalCoreGeo = new THREE.ExtrudeGeometry(archCoreShape, {
    depth: 0.08,
    bevelEnabled: false,
    curveSegments: 20
  });
  portalCoreGeo.translate(0, 0, -0.04);

  const portalCoreMat = new THREE.MeshStandardMaterial({
    color: mixColors(theme.accent, '#fff1cc', 0.45),
    map: getPortalGlowTexture(),
    emissive: '#f5c25b',
    emissiveIntensity: 0.72,
    transparent: true,
    opacity: 0.68,
    roughness: 0.22
  });
  const portalCore = new THREE.Mesh(portalCoreGeo, portalCoreMat);
  portalCore.userData = { kind: 'portal', nextZoneId: zone.nextZoneId, label: zone.portal.label };

  // Papan nama gantung kuningan di dalam lengkungan portal
  const signW = 1.5;
  const signH = 0.42;
  const signY = 2.46;
  const signZ = 0.08;

  const rodGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.56, 6);
  const rodL = new THREE.Mesh(rodGeo, mats.brass);
  const rodR = new THREE.Mesh(rodGeo, mats.brass);
  rodL.position.set(-0.56, signY + 0.36, signZ - 0.02);
  rodR.position.set(0.56, signY + 0.36, signZ - 0.02);

  const signBack = new THREE.Mesh(new THREE.BoxGeometry(signW + 0.08, signH + 0.08, 0.06), mats.brass);
  signBack.position.set(0, signY, signZ - 0.02);

  const signMat = new THREE.MeshBasicMaterial({ map: createPortalSignTexture(zone.portal.label) });
  const signFront = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), signMat);
  signFront.position.set(0, signY, signZ + 0.016);

  portalGroup.add(
    leftPost,
    rightPost,
    outerArch,
    innerGlowArch,
    leftGlowStrip,
    rightGlowStrip,
    portalCore,
    rodL,
    rodR,
    signBack,
    signFront
  );

  interactables.push(portalCore);
  root.add(portalGroup);

  return { mat: portalCoreMat, frameMat: glowFrameMat, mesh: portalCore };
}

// ============================================================================
// KELAS UTAMA ROOM BUILDER
// ============================================================================
export class RoomBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = null;
    this.guideGroup = null;
    this.theme = null;

    this.hemiLight = null;
    this.dirLight = null;
    this.lanternLight = null;
    this.skylightMat = null;
    this.sunbeamMats = [];
    this.spotBeamMats = [];

    this.normalHemiIntensity = 1.24;
    this.normalDirIntensity = 1.2;
    this.normalSkylightEmissive = 0.85;
    this.normalExposure = 1.08;
    this.normalEnvIntensity = 0.42;

    // Warna target pencahayaan untuk interpolasi mulus antar mode
    this.hemiSkyColor = new THREE.Color('#fffbf0');
    this.hemiGroundColor = new THREE.Color('#e3d0b2');
    this.dirColor = new THREE.Color('#fff2d4');
    this.skylightNormalColor = new THREE.Color('#fff4d4');

    this.hemiSkyTarget = new THREE.Color('#fffbf0');
    this.hemiGroundTarget = new THREE.Color('#e3d0b2');
    this.dirColorTarget = new THREE.Color('#fff2d4');
    this.skylightEmissiveColorTarget = new THREE.Color('#fff4d4');

    this.fogDensityTarget = 0.0085;
    this.fogColorTarget = new THREE.Color('#f4ede1');
    this.bgColorTarget = new THREE.Color('#f5efe4');
    this.hemiIntensityTarget = this.normalHemiIntensity;
    this.dirIntensityTarget = this.normalDirIntensity;
    this.lanternIntensityTarget = 0;
    this.skylightTarget = this.normalSkylightEmissive;
    this.exposureTarget = this.normalExposure;
    this.envIntensityTarget = this.normalEnvIntensity;
    this.sunbeamAlphaScaleTarget = 1;
    this.spotBeamAlphaScaleTarget = 1;

    this.animations = [];
    this.interactables = [];
    this.obstacles = [];
    this.podiumStates = new Map();
    this.portalState = null;
    this.focusedId = null;
  }

  dispose() {
    if (!this.root) return;
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    const lights = new Set();
    const texFields = ['map', 'emissiveMap', 'alphaMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'normalMap'];

    this.root.traverse((obj) => {
      if (obj.isLight) lights.add(obj);
      if (obj.geometry) geometries.add(obj.geometry);
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          materials.add(m);
          texFields.forEach((field) => {
            const tex = m[field];
            // Jangan buang tekstur prosedural yang di-cache bersama lintas zona
            if (tex && !tex.userData?.isCachedShared) {
              textures.add(tex);
            }
          });
        });
      }
    });

    lights.forEach((l) => l.dispose?.());
    textures.forEach((t) => t.dispose());
    materials.forEach((m) => m.dispose());
    geometries.forEach((g) => g.dispose());

    this.scene.remove(this.root);
    this.scene.fog = null;
    this.root = null;
    this.guideGroup = null;
    this.theme = null;
    this.hemiLight = null;
    this.dirLight = null;
    this.lanternLight = null;
    this.skylightMat = null;
    this.sunbeamMats = [];
    this.spotBeamMats = [];
    this.animations = [];
    this.interactables = [];
    this.obstacles = [];
    this.podiumStates.clear();
    this.portalState = null;
    this.focusedId = null;
  }

  build(zone, { mode = 'explore', patrolSolvedSet = null, twkRevealedIds = null, getLocusStatus = () => 'new' } = {}) {
    this.dispose();
    const root = new THREE.Group();
    const { width, depth } = zone.room;
    const theme = getTheme(zone);
    const template = getZoneTemplate(zone);
    this.theme = theme;

    // Lingkungan refleksi ringan bersama agar kuningan & marmer memantul lembut di mobile
    if (!this.scene.environment) {
      this.scene.environment = getMuseumEnvTexture();
    }
    this.scene.environmentIntensity = this.normalEnvIntensity;
    this.scene.background = new THREE.Color(theme.skyBg);
    this.scene.fog = new THREE.FogExp2(theme.fogColor, theme.fogDensity);
    this.fogDensityTarget = theme.fogDensity;

    // Pencahayaan hangat utama (Hemisphere + Directional miring) + Lentera Mode Patroli
    this.hemiLight = new THREE.HemisphereLight('#fffbf0', '#e3d0b2', this.normalHemiIntensity);
    root.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight('#fff2d4', this.normalDirIntensity);
    this.dirLight.position.set(6, 10, 5);
    root.add(this.dirLight);

    this.lanternLight = new THREE.PointLight('#fde68a', 0, 9.5, 1.8);
    root.add(this.lanternLight);

    this.skylightNormalColor.set(theme.skylight);
    this.skylightMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: theme.skylight,
      emissiveIntensity: this.normalSkylightEmissive,
      roughness: 0.25
    });

    const mats = createSharedMaterialSet(theme);
    const ctx = {
      root,
      zone,
      width,
      depth,
      theme,
      mats,
      skylightMat: this.skylightMat,
      sunbeamMats: this.sunbeamMats,
      spotBeamMats: this.spotBeamMats,
      podiumStates: this.podiumStates,
      animations: this.animations,
      interactables: this.interactables,
      obstacles: this.obstacles
    };

    if (template === 'domed_rotunda') {
      buildDomedRotunda(ctx);
    } else if (template === 'parliament_chamber') {
      buildParliamentChamber(ctx);
    } else if (template === 'executive_archive') {
      buildExecutiveArchive(ctx);
    } else if (template === 'atrium_gallery') {
      buildAtriumGallery(ctx);
    } else {
      buildHeritageHall(ctx);
    }

    // Simpan opasitas dasar berkas cahaya agar bisa diredupkan halus saat patroli
    this.sunbeamMats.forEach((m) => {
      m.userData.baseOpacity = m.opacity;
    });
    this.spotBeamMats.forEach((m) => {
      m.userData.baseOpacity = m.opacity;
    });

    // Jalur Panduan Lantai Berurutan Khusus Mode Eksplorasi
    const guideGroup = new THREE.Group();
    const waypoints = [
      new THREE.Vector3(zone.spawn.x, 0, zone.spawn.z),
      ...zone.loci.map((l) => new THREE.Vector3(l.position[0], 0, l.position[2])),
      new THREE.Vector3(zone.portal.x, 0, zone.portal.z + 0.18)
    ];

    const stripMat = new THREE.MeshStandardMaterial({
      color: theme.accent,
      emissive: theme.accent,
      emissiveIntensity: 0.26,
      roughness: 0.36
    });
    const stripBorderMat = new THREE.MeshBasicMaterial({ color: theme.guideBorder });
    const chevronGeo = createChevronGeometry();
    const chevronMat = new THREE.MeshBasicMaterial({ color: '#fff8e7' });

    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      if (len < 0.1) continue;

      const segGroup = new THREE.Group();
      segGroup.position.set((a.x + b.x) / 2, 0.012, (a.z + b.z) / 2);
      segGroup.rotation.y = Math.atan2(dx, dz);

      const border = new THREE.Mesh(new THREE.PlaneGeometry(0.38, len), stripBorderMat);
      border.rotation.x = -Math.PI / 2;
      const core = new THREE.Mesh(new THREE.PlaneGeometry(0.24, len), stripMat);
      core.rotation.x = -Math.PI / 2;
      core.position.y = 0.003;
      segGroup.add(border, core);

      const arrowCount = Math.max(1, Math.floor(len / 2.2));
      for (let k = 1; k <= arrowCount; k++) {
        const zOff = -len / 2 + (len * k) / (arrowCount + 1);
        const arrow = new THREE.Mesh(chevronGeo, chevronMat);
        arrow.rotation.x = -Math.PI / 2;
        arrow.position.set(0, 0.008, zOff);
        segGroup.add(arrow);
      }

      guideGroup.add(segGroup);
    }
    this.guideGroup = guideGroup;
    root.add(guideGroup);

    // Bangun Podium Oktagonal Marmer Gelap + Cincin Aktif + Gerbang Portal Lengkung
    buildUpgradedPodiums(ctx);
    this.portalState = buildArchedPortal(ctx);

    this.root = root;
    this.scene.add(root);

    this.applyModeState({ mode, patrolSolvedSet, twkRevealedIds, getLocusStatus, immediateFog: true });

    return {
      bounds: {
        minX: -width / 2 + 0.65,
        maxX: width / 2 - 0.65,
        minZ: -depth / 2 + 0.65,
        maxZ: depth / 2 - 0.65
      },
      obstacles: this.obstacles
    };
  }

  applyModeState({
    mode = 'explore',
    patrolSolvedSet = null,
    twkRevealedIds = null,
    getLocusStatus = () => 'new',
    immediateFog = false
  } = {}) {
    if (!this.root || !this.theme) return;

    const isPatrol = mode === 'patrol';
    const isTwk = mode === 'twk';
    if (this.guideGroup) {
      this.guideGroup.visible = mode === 'explore';
    }

    if (this.scene.fog === null) {
      this.scene.fog = new THREE.FogExp2(this.theme.fogColor, this.theme.fogDensity);
    }

    let patrolSolvedCount = 0;
    const totalPodiums = this.podiumStates.size;
    const now = Date.now();

    this.podiumStates.forEach((entry, locusId) => {
      let nextKey;
      let mainText;
      let orderLabel = null;
      let ringColor;
      let baseEmissive;
      let pulseRing = false;

      if (isPatrol) {
        const solved = Boolean(patrolSolvedSet && patrolSolvedSet.has(locusId));
        if (solved) {
          patrolSolvedCount += 1;
          nextKey = 'patrol:solved';
          mainText = entry.code;
          ringColor = '#10b981';
          baseEmissive = 0.85;
        } else {
          nextKey = 'patrol:mystery';
          mainText = '???';
          orderLabel = `#${entry.order}`;
          ringColor = '#818cf8';
          baseEmissive = 0.7;
          pulseRing = true;
        }
      } else if (isTwk) {
        const revealed = Boolean(twkRevealedIds && twkRevealedIds.has(locusId));
        if (revealed) {
          nextKey = 'twk:revealed';
          mainText = entry.code;
          ringColor = '#10b981';
          baseEmissive = 0.92;
        } else {
          nextKey = 'twk:hidden';
          mainText = '???';
          ringColor = '#60a5fa';
          baseEmissive = 0.72;
        }
      } else {
        const status = getLocusStatus(locusId);
        mainText = entry.code;
        if (status === 'fresh') {
          nextKey = 'explore:fresh';
          ringColor = '#10b981';
          baseEmissive = 0.82;
        } else if (status === 'due') {
          nextKey = 'explore:due';
          ringColor = '#f97316';
          baseEmissive = 0.85;
          pulseRing = true;
        } else {
          nextKey = 'explore:new';
          ringColor = '#f59e0b';
          baseEmissive = 0.65;
        }
      }

      const badgeMode = mode !== 'explore'
        ? 'none'
        : entry.isAbolished
          ? 'abolished'
          : entry.isAmendmentBranch
            ? 'branch'
            : 'none';

      if (entry.isAbolished && entry.abolishedBodyMat) {
        const showAbolishedStyle = mode === 'explore';
        entry.abolishedBodyMat.color.set(showAbolishedStyle ? '#94a3b8' : '#ffffff');
        if (entry.abolishedTrimGroup) {
          entry.abolishedTrimGroup.visible = showAbolishedStyle;
        }
      }

      const fullCacheKey = `${nextKey}:${mainText}:${badgeMode}`;
      if (entry.plaqueKey !== fullCacheKey) {
        if (entry.plaqueMat.map) {
          entry.plaqueMat.map.dispose();
        }
        entry.plaqueMat.map = createPlaqueTexture(mainText, nextKey, orderLabel, badgeMode);
        entry.plaqueMat.needsUpdate = true;
        entry.plaqueKey = fullCacheKey;
      }

      entry.ringColor = ringColor;
      if (!entry.flashUntil || now >= entry.flashUntil) {
        entry.ringMat.color.set(ringColor);
        entry.ringMat.emissive.set(ringColor);
      }
      entry.baseEmissive = baseEmissive;
      entry.pulseRing = pulseRing;
    });

    if (isPatrol) {
      const remaining = Math.max(0, totalPodiums - patrolSolvedCount);
      const progress = patrolSolvedCount / Math.max(1, totalPodiums);

      if (remaining === 0) {
        // 100% ruangan bersih: kabut & atmosfer kembali ke terang hangat
        this.fogDensityTarget = this.theme.fogDensity;
        this.fogColorTarget.set(this.theme.fogColor);
        this.bgColorTarget.set(this.theme.skyBg);
        this.hemiSkyTarget.copy(this.hemiSkyColor);
        this.hemiGroundTarget.copy(this.hemiGroundColor);
        this.dirColorTarget.copy(this.dirColor);
        this.skylightEmissiveColorTarget.copy(this.skylightNormalColor);
        this.hemiIntensityTarget = this.normalHemiIntensity;
        this.dirIntensityTarget = this.normalDirIntensity;
        this.lanternIntensityTarget = 0;
        this.skylightTarget = this.normalSkylightEmissive;
        this.exposureTarget = this.normalExposure;
        this.envIntensityTarget = this.normalEnvIntensity;
        this.sunbeamAlphaScaleTarget = 1;
        this.spotBeamAlphaScaleTarget = 1;
      } else {
        // Atmosfer senja biru-nila temaram (twilight indigo) dengan fog sedang
        // sehingga siluet pilar, kubah, portal & podium tetap terbaca jelas
        const stepT = (remaining - 1) / Math.max(1, totalPodiums - 1);
        this.fogDensityTarget = 0.042 + stepT * 0.038; // 0.042 .. 0.080
        this.fogColorTarget.set(this.theme.patrolFogColor);
        this.bgColorTarget.set(this.theme.patrolFogColor);

        this.hemiSkyTarget.set('#7a92d6').lerp(this.hemiSkyColor, progress);
        this.hemiGroundTarget.set('#3f3954').lerp(this.hemiGroundColor, progress);
        this.dirColorTarget.set('#9cb4f2').lerp(this.dirColor, progress);
        this.skylightEmissiveColorTarget.set('#637ec9').lerp(this.skylightNormalColor, progress);

        const hemiScale = 0.52 + progress * (1 - 0.52);
        const dirScale = 0.45 + progress * (1 - 0.45);
        this.hemiIntensityTarget = this.normalHemiIntensity * hemiScale;
        this.dirIntensityTarget = this.normalDirIntensity * dirScale;
        this.lanternIntensityTarget = 1.15;
        this.skylightTarget = 0.32 + progress * (this.normalSkylightEmissive - 0.32);
        this.exposureTarget = 0.9 + progress * (this.normalExposure - 0.9);
        this.envIntensityTarget = 0.2 + progress * (this.normalEnvIntensity - 0.2);
        this.sunbeamAlphaScaleTarget = 0.16 + progress * 0.84;
        this.spotBeamAlphaScaleTarget = 0.65 + progress * 0.35;
      }
    } else {
      this.fogDensityTarget = this.theme.fogDensity;
      this.fogColorTarget.set(this.theme.fogColor);
      this.bgColorTarget.set(this.theme.skyBg);
      this.hemiSkyTarget.copy(this.hemiSkyColor);
      this.hemiGroundTarget.copy(this.hemiGroundColor);
      this.dirColorTarget.copy(this.dirColor);
      this.skylightEmissiveColorTarget.copy(this.skylightNormalColor);
      this.hemiIntensityTarget = this.normalHemiIntensity;
      this.dirIntensityTarget = this.normalDirIntensity;
      this.lanternIntensityTarget = 0;
      this.skylightTarget = this.normalSkylightEmissive;
      this.exposureTarget = this.normalExposure;
      this.envIntensityTarget = this.normalEnvIntensity;
      this.sunbeamAlphaScaleTarget = 1;
      this.spotBeamAlphaScaleTarget = 1;
    }

    if (immediateFog) {
      if (this.scene.fog) {
        this.scene.fog.density = this.fogDensityTarget;
        this.scene.fog.color.copy(this.fogColorTarget);
      }
      if (this.scene.background?.isColor) {
        this.scene.background.copy(this.bgColorTarget);
      }
      this.scene.environmentIntensity = this.envIntensityTarget;
      if (this.hemiLight) {
        this.hemiLight.intensity = this.hemiIntensityTarget;
        this.hemiLight.color.copy(this.hemiSkyTarget);
        this.hemiLight.groundColor.copy(this.hemiGroundTarget);
      }
      if (this.dirLight) {
        this.dirLight.intensity = this.dirIntensityTarget;
        this.dirLight.color.copy(this.dirColorTarget);
      }
      if (this.lanternLight) this.lanternLight.intensity = this.lanternIntensityTarget;
      if (this.skylightMat) {
        this.skylightMat.emissiveIntensity = this.skylightTarget;
        this.skylightMat.emissive.copy(this.skylightEmissiveColorTarget);
      }
      this.sunbeamMats.forEach((m) => {
        m.opacity = (m.userData.baseOpacity ?? 0.16) * this.sunbeamAlphaScaleTarget;
      });
      this.spotBeamMats.forEach((m) => {
        m.opacity = (m.userData.baseOpacity ?? 0.11) * this.spotBeamAlphaScaleTarget;
      });
    }
  }

  flashPodiumRing(locusId, color = '#ef4444', durationMs = 850) {
    const entry = this.podiumStates.get(locusId);
    if (!entry) return;
    entry.flashColor = color;
    entry.flashUntil = Date.now() + durationMs;
    entry.ringMat.color.set(color);
    entry.ringMat.emissive.set(color);
    entry.ringMat.emissiveIntensity = 1.65;
    entry.floorRingMat.color.set(color);
    entry.floorHaloMat.color.set(color);
  }

  setFocusedTarget(target) {
    if (!target) {
      this.focusedId = null;
      return;
    }
    this.focusedId = target.kind === 'portal' ? '__portal__' : target.locus.id;
  }

  update(time, dt = 0.016, camera = null) {
    for (let i = 0; i < this.animations.length; i++) {
      this.animations[i](time);
    }

    const alpha = 1 - Math.exp(-4.2 * Math.max(0.001, dt));

    if (this.scene.fog) {
      this.scene.fog.density = THREE.MathUtils.lerp(this.scene.fog.density, this.fogDensityTarget, alpha);
      this.scene.fog.color.lerp(this.fogColorTarget, alpha);
    }
    if (this.scene.background?.isColor) {
      this.scene.background.lerp(this.bgColorTarget, alpha);
    }
    this.scene.environmentIntensity = THREE.MathUtils.lerp(
      this.scene.environmentIntensity,
      this.envIntensityTarget,
      alpha
    );
    if (this.hemiLight) {
      this.hemiLight.intensity = THREE.MathUtils.lerp(this.hemiLight.intensity, this.hemiIntensityTarget, alpha);
      this.hemiLight.color.lerp(this.hemiSkyTarget, alpha);
      this.hemiLight.groundColor.lerp(this.hemiGroundTarget, alpha);
    }
    if (this.dirLight) {
      this.dirLight.intensity = THREE.MathUtils.lerp(this.dirLight.intensity, this.dirIntensityTarget, alpha);
      this.dirLight.color.lerp(this.dirColorTarget, alpha);
    }
    if (this.lanternLight) {
      this.lanternLight.intensity = THREE.MathUtils.lerp(this.lanternLight.intensity, this.lanternIntensityTarget, alpha);
      if (camera) {
        this.lanternLight.position.copy(camera.position);
      }
    }
    if (this.skylightMat) {
      this.skylightMat.emissiveIntensity = THREE.MathUtils.lerp(
        this.skylightMat.emissiveIntensity,
        this.skylightTarget,
        alpha
      );
      this.skylightMat.emissive.lerp(this.skylightEmissiveColorTarget, alpha);
    }
    for (let i = 0; i < this.sunbeamMats.length; i++) {
      const m = this.sunbeamMats[i];
      const targetOp = (m.userData.baseOpacity ?? 0.16) * this.sunbeamAlphaScaleTarget;
      m.opacity = THREE.MathUtils.lerp(m.opacity, targetOp, alpha);
    }
    for (let i = 0; i < this.spotBeamMats.length; i++) {
      const m = this.spotBeamMats[i];
      const targetOp = (m.userData.baseOpacity ?? 0.11) * this.spotBeamAlphaScaleTarget;
      m.opacity = THREE.MathUtils.lerp(m.opacity, targetOp, alpha);
    }

    // Tentukan podium aktif untuk cincin lantai bercahaya:
    // Prioritas 1: podium yang sedang dibidik; Prioritas 2: podium terdekat dengan pemain
    let activeFloorRingId = this.podiumStates.has(this.focusedId) ? this.focusedId : null;
    if (!activeFloorRingId && camera) {
      let bestDistSq = Infinity;
      this.podiumStates.forEach((state, id) => {
        const dx = state.px - camera.position.x;
        const dz = state.pz - camera.position.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          activeFloorRingId = id;
        }
      });
    }

    const now = Date.now();
    const ringPulse = 0.85 + 0.15 * Math.sin(time * 3.1);
    const ringScale = 1 + 0.022 * Math.sin(time * 3.1);

    this.podiumStates.forEach((state, id) => {
      const isFocused = this.focusedId === id;
      const isRingActive = id === activeFloorRingId;
      const targetScale = isFocused ? 1.12 : 1.0;
      state.focusScale += (targetScale - state.focusScale) * 0.16;
      state.objGroup.scale.setScalar(state.focusScale);

      // Animasi halus cincin lantai bercahaya
      const targetGlow = isRingActive ? (isFocused ? 1.0 : 0.78) : 0;
      state.floorGlowAlpha = THREE.MathUtils.lerp(state.floorGlowAlpha, targetGlow, alpha * 1.4);
      state.floorRingGroup.visible = state.floorGlowAlpha > 0.015;
      if (state.floorRingGroup.visible) {
        state.floorRingGroup.scale.setScalar(isFocused ? ringScale * 1.03 : ringScale);
        state.floorRingMat.opacity = state.floorGlowAlpha * 0.92 * ringPulse;
        state.floorHaloMat.opacity = state.floorGlowAlpha * 0.68 * ringPulse;
      }
      state.particles?.update(time, state.floorGlowAlpha);

      if (state.flashUntil > 0) {
        if (now < state.flashUntil) {
          state.ringMat.emissiveIntensity = 1.65;
          return;
        }
        state.flashUntil = 0;
        state.flashColor = null;
        state.ringMat.color.set(state.ringColor);
        state.ringMat.emissive.set(state.ringColor);
        state.floorRingMat.color.set('#fde68a');
        state.floorHaloMat.color.set('#fbbf24');
      }

      if (isFocused) {
        state.ringMat.emissiveIntensity = 1.4 + Math.sin(time * 5) * 0.25;
      } else if (state.pulseRing) {
        const swing = state.plaqueKey === 'patrol:mystery' ? 0.08 : 0.22;
        state.ringMat.emissiveIntensity = state.baseEmissive + Math.sin(time * 2.8) * swing;
      } else {
        state.ringMat.emissiveIntensity = state.baseEmissive;
      }
    });

    if (this.portalState) {
      const isPortalFocused = this.focusedId === '__portal__';
      const pulse = Math.sin(time * 2.6) * 0.12;
      this.portalState.mat.emissiveIntensity = (isPortalFocused ? 1.05 : 0.72) + pulse;
      this.portalState.mat.opacity = isPortalFocused ? 0.84 : 0.66 + pulse * 0.25;
      if (this.portalState.frameMat) {
        this.portalState.frameMat.emissiveIntensity = (isPortalFocused ? 1.6 : 1.2) + pulse * 0.8;
      }
    }
  }
}
