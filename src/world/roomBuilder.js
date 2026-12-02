import * as THREE from 'three';
import { createMnemonicMesh } from './objectFactory.js';

const ZONE_THEMES = {
  zona0: {
    floorBase: '#f3ead8',
    floorAlt: '#faf4e8',
    floorVein: '#d6c5a9',
    grout: '#d8cbb4',
    wallBase: '#faf6ee',
    wallPanel: '#fffdf9',
    wallTrim: '#38bdf8',
    pillar: '#ffffff',
    pillarCap: '#f59e0b',
    baseboard: '#e7decb',
    beam: '#ede6d8',
    ceiling: '#f8fafc',
    ceilingTrim: '#bae6fd',
    skylightEmissive: '#7dd3fc',
    accent: '#f59e0b',
    guideBorder: '#0284c7',
    chevron: '#ffffff',
    skyBg: '#e0f2fe',
    fogColor: '#f8fafc',
    patrolFogColor: '#0f141e',
    fogDensity: 0.012
  },
  zona1: {
    floorBase: '#fef2f2',
    floorAlt: '#fff8f8',
    floorVein: '#fecdd3',
    grout: '#f3d1d6',
    wallBase: '#fff1f2',
    wallPanel: '#ffe4e6',
    wallTrim: '#e11d48',
    pillar: '#ffffff',
    pillarCap: '#eab308',
    baseboard: '#fecdd3',
    beam: '#ffe4e6',
    ceiling: '#fff9fa',
    ceilingTrim: '#fda4af',
    skylightEmissive: '#fde047',
    accent: '#e11d48',
    guideBorder: '#eab308',
    chevron: '#fef9c3',
    skyBg: '#ffe4e6',
    fogColor: '#fff5f6',
    patrolFogColor: '#1a1014',
    fogDensity: 0.012
  },
  zona2: {
    floorBase: '#f0fdf4',
    floorAlt: '#ecfdf5',
    floorVein: '#a7f3d0',
    grout: '#bbf7d0',
    wallBase: '#ecfdf5',
    wallPanel: '#d1fae5',
    wallTrim: '#06b6d4',
    pillar: '#ffffff',
    pillarCap: '#f59e0b',
    baseboard: '#a7f3d0',
    beam: '#d1fae5',
    ceiling: '#f4fbf8',
    ceilingTrim: '#99f6e4',
    skylightEmissive: '#5eead4',
    accent: '#10b981',
    guideBorder: '#0891b2',
    chevron: '#fef3c7',
    skyBg: '#d1fae5',
    fogColor: '#f0fdfa',
    patrolFogColor: '#0d1917',
    fogDensity: 0.012
  },
  zona3a: {
    floorBase: '#637485',
    floorAlt: '#708294',
    floorVein: '#94a3b8',
    grout: '#475569',
    wallBase: '#9db4c8',
    wallPanel: '#b4c7d8',
    wallTrim: '#1e3a8a',
    pillar: '#1e3a8a',
    pillarCap: '#d97706',
    baseboard: '#475569',
    beam: '#64748b',
    ceiling: '#b8c7d4',
    ceilingTrim: '#94a3b8',
    skylightEmissive: '#93c5fd',
    accent: '#d97706',
    guideBorder: '#1e3a8a',
    chevron: '#fef3c7',
    skyBg: '#cbd5e1',
    fogColor: '#bccbd9',
    patrolFogColor: '#0e1726',
    fogDensity: 0.012
  },
  zona3b: {
    floorBase: '#827556',
    floorAlt: '#918362',
    floorVein: '#b5a47d',
    grout: '#665b41',
    wallBase: '#d4c294',
    wallPanel: '#e1d2aa',
    wallTrim: '#c2410c',
    pillar: '#c2410c',
    pillarCap: '#1d4ed8',
    baseboard: '#786b4d',
    beam: '#9c8d6a',
    ceiling: '#ddd0b1',
    ceilingTrim: '#bfa878',
    skylightEmissive: '#fde68a',
    accent: '#c2410c',
    guideBorder: '#1d4ed8',
    chevron: '#fef3c7',
    skyBg: '#d8ccb0',
    fogColor: '#d4c7a9',
    patrolFogColor: '#1f190e',
    fogDensity: 0.012
  },
  zona3c: {
    floorBase: '#6e6073',
    floorAlt: '#7d6e82',
    floorVein: '#a696ab',
    grout: '#534757',
    wallBase: '#b8a4bc',
    wallPanel: '#cbbad0',
    wallTrim: '#991b1b',
    pillar: '#991b1b',
    pillarCap: '#64748b',
    baseboard: '#574a5c',
    beam: '#807185',
    ceiling: '#c9bad0',
    ceilingTrim: '#a896ad',
    skylightEmissive: '#e9d5ff',
    accent: '#991b1b',
    guideBorder: '#64748b',
    chevron: '#fecaca',
    skyBg: '#c8b8cc',
    fogColor: '#c2b0c6',
    patrolFogColor: '#1b121f',
    fogDensity: 0.012
  },
  zona3d: {
    floorBase: '#567275',
    floorAlt: '#638285',
    floorVein: '#85a6aa',
    grout: '#3f5659',
    wallBase: '#8eb6ba',
    wallPanel: '#a6c9cc',
    wallTrim: '#92400e',
    pillar: '#92400e',
    pillarCap: '#ca8a04',
    baseboard: '#41595c',
    beam: '#678588',
    ceiling: '#a8c7ca',
    ceilingTrim: '#85a8ab',
    skylightEmissive: '#99f6e4',
    accent: '#ca8a04',
    guideBorder: '#92400e',
    chevron: '#fef3c7',
    skyBg: '#b5d0d3',
    fogColor: '#a6c4c8',
    patrolFogColor: '#0d1c1e',
    fogDensity: 0.012
  },
  zona4: {
    floorBase: '#746458',
    floorAlt: '#827164',
    floorVein: '#a89688',
    grout: '#5c4e44',
    wallBase: '#c5a88e',
    wallPanel: '#d4bca4',
    wallTrim: '#78350f',
    pillar: '#78350f',
    pillarCap: '#d97706',
    baseboard: '#5e4c3f',
    beam: '#947e6c',
    ceiling: '#cbb49f',
    ceilingTrim: '#b0967f',
    skylightEmissive: '#fde68a',
    accent: '#d97706',
    guideBorder: '#78350f',
    chevron: '#fef3c7',
    skyBg: '#cbb4a0',
    fogColor: '#c7b09c',
    patrolFogColor: '#1c140e',
    fogDensity: 0.012
  },
  zona5: {
    floorBase: '#687054',
    floorAlt: '#767f60',
    floorVein: '#9aa480',
    grout: '#525942',
    wallBase: '#aeb88f',
    wallPanel: '#c0ca9f',
    wallTrim: '#3f6212',
    pillar: '#3f6212',
    pillarCap: '#c2410c',
    baseboard: '#555d45',
    beam: '#8a9470',
    ceiling: '#bcc4a2',
    ceilingTrim: '#9fa884',
    skylightEmissive: '#fed7aa',
    accent: '#c2410c',
    guideBorder: '#3f6212',
    chevron: '#fef3c7',
    skyBg: '#b8c19e',
    fogColor: '#b3bc98',
    patrolFogColor: '#151a0f',
    fogDensity: 0.012
  },
  zona6: {
    floorBase: '#5d647a',
    floorAlt: '#697188',
    floorVein: '#8b94ad',
    grout: '#474d60',
    wallBase: '#9aa4c4',
    wallPanel: '#adb7d4',
    wallTrim: '#312e81',
    pillar: '#312e81',
    pillarCap: '#ca8a04',
    baseboard: '#4b5266',
    beam: '#7b84a1',
    ceiling: '#aeb7d1',
    ceilingTrim: '#8f99b8',
    skylightEmissive: '#fde047',
    accent: '#ca8a04',
    guideBorder: '#312e81',
    chevron: '#fef3c7',
    skyBg: '#aab3ce',
    fogColor: '#a2acc7',
    patrolFogColor: '#111424',
    fogDensity: 0.012
  },
  zona7: {
    floorBase: '#785c64',
    floorAlt: '#876972',
    floorVein: '#ac8e97',
    grout: '#5e474e',
    wallBase: '#c9a0ab',
    wallPanel: '#d8b4be',
    wallTrim: '#881337',
    pillar: '#881337',
    pillarCap: '#0284c7',
    baseboard: '#614950',
    beam: '#9c7d86',
    ceiling: '#cfaeb7',
    ceilingTrim: '#b38f99',
    skylightEmissive: '#bae6fd',
    accent: '#0284c7',
    guideBorder: '#881337',
    chevron: '#e0f2fe',
    skyBg: '#cfb0b8',
    fogColor: '#c9a8b1',
    patrolFogColor: '#1f1116',
    fogDensity: 0.012
  },
  zona8: {
    floorBase: '#506b58',
    floorAlt: '#5c7a65',
    floorVein: '#7c9c86',
    grout: '#3b5242',
    wallBase: '#86b394',
    wallPanel: '#9ac2a7',
    wallTrim: '#064e3b',
    pillar: '#064e3b',
    pillarCap: '#b45309',
    baseboard: '#405747',
    beam: '#6b9478',
    ceiling: '#99bea4',
    ceilingTrim: '#789e84',
    skylightEmissive: '#fef08a',
    accent: '#b45309',
    guideBorder: '#064e3b',
    chevron: '#fef3c7',
    skyBg: '#92bba0',
    fogColor: '#8ab598',
    patrolFogColor: '#0c1a11',
    fogDensity: 0.012
  },
  zona9: {
    floorBase: '#5e676e',
    floorAlt: '#6b757d',
    floorVein: '#8c969e',
    grout: '#474e54',
    wallBase: '#a3adb5',
    wallPanel: '#b4bdc4',
    wallTrim: '#1e3a8a',
    pillar: '#1e3a8a',
    pillarCap: '#d97706',
    baseboard: '#4b5359',
    beam: '#808b94',
    ceiling: '#b0b8bf',
    ceilingTrim: '#8e98a1',
    skylightEmissive: '#fde68a',
    accent: '#d97706',
    guideBorder: '#1e3a8a',
    chevron: '#fef3c7',
    skyBg: '#adb6bd',
    fogColor: '#a6afb7',
    patrolFogColor: '#12161a',
    fogDensity: 0.012
  },
  zona10: {
    floorBase: '#6e4e47',
    floorAlt: '#7c5951',
    floorVein: '#9e7a72',
    grout: '#543b35',
    wallBase: '#bd8f84',
    wallPanel: '#cca197',
    wallTrim: '#7f1d1d',
    pillar: '#7f1d1d',
    pillarCap: '#ca8a04',
    baseboard: '#573d37',
    beam: '#966c62',
    ceiling: '#c49b91',
    ceilingTrim: '#a67b70',
    skylightEmissive: '#fde047',
    accent: '#ca8a04',
    guideBorder: '#7f1d1d',
    chevron: '#fef3c7',
    skyBg: '#c3998f',
    fogColor: '#bc9085',
    patrolFogColor: '#1c100d',
    fogDensity: 0.012
  },
  zona11: {
    floorBase: '#7d634b',
    floorAlt: '#8c6f55',
    floorVein: '#b09176',
    grout: '#614b38',
    wallBase: '#d4ad88',
    wallPanel: '#e0bf9f',
    wallTrim: '#1d4ed8',
    pillar: '#1d4ed8',
    pillarCap: '#b91c1c',
    baseboard: '#664f3a',
    beam: '#9e7c5d',
    ceiling: '#d8b798',
    ceilingTrim: '#b89474',
    skylightEmissive: '#fed7aa',
    accent: '#b91c1c',
    guideBorder: '#1d4ed8',
    chevron: '#fef3c7',
    skyBg: '#d8b594',
    fogColor: '#cfa986',
    patrolFogColor: '#1f160d',
    fogDensity: 0.012
  },
  zona12a: {
    floorBase: '#556e7d',
    floorAlt: '#617d8e',
    floorVein: '#84a2b5',
    grout: '#405461',
    wallBase: '#8fb5cc',
    wallPanel: '#a6c6d9',
    wallTrim: '#0f766e',
    pillar: '#0f766e',
    pillarCap: '#d97706',
    baseboard: '#435866',
    beam: '#6e8c9e',
    ceiling: '#9ec0d4',
    ceilingTrim: '#7ba0b5',
    skylightEmissive: '#bae6fd',
    accent: '#d97706',
    guideBorder: '#0f766e',
    chevron: '#fef3c7',
    skyBg: '#9ac0d6',
    fogColor: '#91b8cf',
    patrolFogColor: '#0d1821',
    fogDensity: 0.012
  },
  zona12b: {
    floorBase: '#6a5c75',
    floorAlt: '#776883',
    floorVein: '#9a8aa6',
    grout: '#52465c',
    wallBase: '#b29ec4',
    wallPanel: '#c4b3d4',
    wallTrim: '#581c87',
    pillar: '#581c87',
    pillarCap: '#047857',
    baseboard: '#55495e',
    beam: '#8b799c',
    ceiling: '#bcabd0',
    ceilingTrim: '#9b87b0',
    skylightEmissive: '#e9d5ff',
    accent: '#047857',
    guideBorder: '#581c87',
    chevron: '#d1fae5',
    skyBg: '#b8a5c9',
    fogColor: '#ae9ac0',
    patrolFogColor: '#17111f',
    fogDensity: 0.012
  },
  zona13: {
    floorBase: '#756e52',
    floorAlt: '#847c5d',
    floorVein: '#a89f7c',
    grout: '#59533e',
    wallBase: '#cfc396',
    wallPanel: '#ddd3ab',
    wallTrim: '#1e3a8a',
    pillar: '#1e3a8a',
    pillarCap: '#92400e',
    baseboard: '#5c563f',
    beam: '#9c926d',
    ceiling: '#d4ca9f',
    ceilingTrim: '#b3a77d',
    skylightEmissive: '#fef08a',
    accent: '#92400e',
    guideBorder: '#1e3a8a',
    chevron: '#fef3c7',
    skyBg: '#d4c9a1',
    fogColor: '#cbc096',
    patrolFogColor: '#1c190f',
    fogDensity: 0.012
  },
  zona14: {
    floorBase: '#566b55',
    floorAlt: '#637a62',
    floorVein: '#849e83',
    grout: '#415240',
    wallBase: '#96b894',
    wallPanel: '#aac7a8',
    wallTrim: '#9a3412',
    pillar: '#9a3412',
    pillarCap: '#ca8a04',
    baseboard: '#445743',
    beam: '#769674',
    ceiling: '#a2c0a0',
    ceilingTrim: '#82a380',
    skylightEmissive: '#fde68a',
    accent: '#ca8a04',
    guideBorder: '#9a3412',
    chevron: '#fef3c7',
    skyBg: '#9ec09c',
    fogColor: '#95b893',
    patrolFogColor: '#0f1c10',
    fogDensity: 0.012
  },
  zona15: {
    floorBase: '#636870',
    floorAlt: '#707680',
    floorVein: '#9299a3',
    grout: '#4b4f56',
    wallBase: '#b6bcc4',
    wallPanel: '#c7ccd4',
    wallTrim: '#991b1b',
    pillar: '#991b1b',
    pillarCap: '#b45309',
    baseboard: '#4d5259',
    beam: '#8b929c',
    ceiling: '#c1c6ce',
    ceilingTrim: '#a1a8b2',
    skylightEmissive: '#fed7aa',
    accent: '#b45309',
    guideBorder: '#991b1b',
    chevron: '#fef3c7',
    skyBg: '#bcc2ca',
    fogColor: '#b3b9c2',
    patrolFogColor: '#15171c',
    fogDensity: 0.012
  },
  zona16: {
    floorBase: '#6b564c',
    floorAlt: '#7a6358',
    floorVein: '#9e8579',
    grout: '#52413a',
    wallBase: '#b89b8c',
    wallPanel: '#c9afa2',
    wallTrim: '#7f1d1d',
    pillar: '#7f1d1d',
    pillarCap: '#1e3a8a',
    baseboard: '#57453d',
    beam: '#917669',
    ceiling: '#c2a799',
    ceilingTrim: '#a38779',
    skylightEmissive: '#fde047',
    accent: '#7f1d1d',
    guideBorder: '#1e3a8a',
    chevron: '#fef3c7',
    skyBg: '#bfA294',
    fogColor: '#b59889',
    patrolFogColor: '#1c130f',
    fogDensity: 0.012
  }
};

function getTheme(zone) {
  return ZONE_THEMES[zone.id] || {
    floorBase: zone.room.floorColor,
    floorAlt: '#ffffff',
    floorVein: zone.room.accentColor,
    grout: '#cbd5e1',
    wallBase: zone.room.wallColor,
    wallPanel: '#ffffff',
    wallTrim: zone.room.accentColor,
    pillar: '#ffffff',
    pillarCap: zone.room.accentColor,
    baseboard: '#e2e8f0',
    beam: '#e2e8f0',
    ceiling: '#f8fafc',
    ceilingTrim: '#bae6fd',
    skylightEmissive: '#7dd3fc',
    accent: zone.room.accentColor,
    guideBorder: '#334155',
    chevron: '#ffffff',
    skyBg: '#e0f2fe',
    fogColor: '#f8fafc',
    patrolFogColor: '#11161f',
    fogDensity: 0.012
  };
}

function createFloorTexture(theme, repeatX, repeatY) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = theme.floorBase;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = theme.floorAlt;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);

  // Serat marmer & bintik teraso lembut
  ctx.strokeStyle = theme.floorVein;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, 34);
  ctx.lineTo(116, 94);
  ctx.moveTo(142, 218);
  ctx.lineTo(240, 148);
  ctx.stroke();

  ctx.fillStyle = theme.floorVein;
  ctx.globalAlpha = 0.35;
  [
    [28, 86], [76, 44], [102, 108],
    [166, 36], [212, 84], [48, 178],
    [94, 224], [164, 172], [220, 212]
  ].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Nat ubin terang yang halus
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = theme.grout;
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 125, 125);
  ctx.strokeRect(129.5, 1.5, 125, 125);
  ctx.strokeRect(1.5, 129.5, 125, 125);
  ctx.strokeRect(129.5, 129.5, 125, 125);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

function createWallTexture(theme, repeatX) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = theme.wallBase;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = theme.wallPanel;
  ctx.fillRect(18, 22, 220, 152);
  ctx.fillRect(14, 192, 228, 52);

  ctx.strokeStyle = theme.wallTrim;
  ctx.lineWidth = 4;
  ctx.globalAlpha = 0.72;
  ctx.strokeRect(22, 26, 212, 144);

  ctx.globalAlpha = 0.9;
  ctx.fillStyle = theme.wallTrim;
  ctx.fillRect(0, 182, 256, 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, 1);
  return tex;
}

function createCeilingTexture(theme, repeatX, repeatY) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = theme.ceiling;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = theme.ceilingTrim;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 236, 236);
  ctx.strokeRect(32, 32, 192, 192);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

const PLAQUE_STYLES = {
  'explore:fresh': { bg: '#ffffff', border: '#10b981', subColor: '#047857', textColor: '#0f172a', subText: '✓ SUDAH DIPELAJARI' },
  'explore:due': { bg: '#ffffff', border: '#f97316', subColor: '#c2410c', textColor: '#0f172a', subText: '↻ PERLU PATROLI' },
  'explore:new': { bg: '#ffffff', border: '#3b82f6', subColor: '#1d4ed8', textColor: '#0f172a', subText: 'KETUK / BIDIK PERIKSA' },
  'patrol:mystery': { bg: '#f3e8ff', border: '#8b5cf6', subColor: '#6d28d9', textColor: '#312e81', subText: 'PATROLI BERKABUT' },
  'patrol:solved': { bg: '#ffffff', border: '#10b981', subColor: '#047857', textColor: '#0f172a', subText: '✓ LOLOS PATROLI' },
  'twk:hidden': { bg: '#eff6ff', border: '#3b82f6', subColor: '#1d4ed8', textColor: '#1e3a8a', subText: 'KASUS TWK' },
  'twk:revealed': { bg: '#ffffff', border: '#10b981', subColor: '#047857', textColor: '#0f172a', subText: '✓ JAWABAN BENAR' }
};

function createPlaqueTexture(mainText, styleKey, orderLabel = null, badgeMode = 'none') {
  const style = PLAQUE_STYLES[styleKey] || PLAQUE_STYLES['explore:new'];
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = style.bg;
  ctx.fillRect(0, 0, 384, 128);

  ctx.strokeStyle = style.border;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 374, 118);

  const subPrefix = badgeMode === 'branch' ? '★ SISIPAN • ' : badgeMode === 'abolished' ? '⊘ DIHAPUS • ' : '';
  const subTitle = orderLabel ? `${style.subText} • ${orderLabel}` : `${subPrefix}${style.subText}`;

  ctx.fillStyle = style.subColor;
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(subTitle, 192, 34);

  const displayMain = badgeMode === 'branch' ? `★ ${mainText}` : badgeMode === 'abolished' ? `⊘ ${mainText}` : mainText;
  const fontSize = displayMain.length > 14 ? 30 : displayMain.length > 10 ? 35 : 42;
  ctx.fillStyle = style.textColor;
  ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
  ctx.fillText(displayMain, 192, 82);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPortalSignTexture(label, accent) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 9;
  ctx.strokeRect(5, 5, 502, 118);

  ctx.fillStyle = accent;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PORTAL ZONA BERIKUTNYA', 256, 34);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(label, 256, 82);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createChevronGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.15);
  shape.lineTo(0.16, 0.04);
  shape.lineTo(0.1, 0.11);
  shape.lineTo(0, -0.02);
  shape.lineTo(-0.1, 0.11);
  shape.lineTo(-0.16, 0.04);
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

export class RoomBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = null;
    this.guideGroup = null;
    this.theme = null;

    // Referensi lampu ruangan & lentera Mode Patroli
    this.hemiLight = null;
    this.dirLight = null;
    this.lanternLight = null;
    this.skylightMat = null;
    this.normalHemiIntensity = 1.35;
    this.normalDirIntensity = 1.1;
    this.normalSkylightEmissive = 0.65;
    this.normalExposure = 1.1;

    // Target interpolasi halus untuk kabut, warna langit, cahaya, & eksposur
    this.fogDensityTarget = 0.012;
    this.fogColorTarget = new THREE.Color('#f8fafc');
    this.bgColorTarget = new THREE.Color('#e0f2fe');
    this.hemiIntensityTarget = this.normalHemiIntensity;
    this.dirIntensityTarget = this.normalDirIntensity;
    this.lanternIntensityTarget = 0;
    this.skylightTarget = this.normalSkylightEmissive;
    this.exposureTarget = this.normalExposure;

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
            if (m[field]) textures.add(m[field]);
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
    const height = 4.6;
    const theme = getTheme(zone);
    this.theme = theme;

    this.scene.background = new THREE.Color(theme.skyBg);
    this.scene.fog = new THREE.FogExp2(theme.fogColor, theme.fogDensity);
    this.fogDensityTarget = theme.fogDensity;

    // Pencahayaan galeri siang cerah + 1 PointLight lentera jarak dekat khusus Mode Patroli
    this.hemiLight = new THREE.HemisphereLight('#ffffff', '#fef3c7', this.normalHemiIntensity);
    root.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight('#fffbeb', this.normalDirIntensity);
    this.dirLight.position.set(5, 10, 6);
    root.add(this.dirLight);

    this.lanternLight = new THREE.PointLight('#fde68a', 0, 7.5, 2);
    root.add(this.lanternLight);

    // Lantai & Langit-langit cerah bertekstur prosedural
    const floorTex = createFloorTexture(theme, Math.max(2, Math.round(width / 2.2)), Math.max(2, Math.round(depth / 2.2)));
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(width, depth),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.65, metalness: 0.05 })
    );
    floor.rotation.x = -Math.PI / 2;
    root.add(floor);

    const ceilTex = createCeilingTexture(theme, Math.max(2, Math.round(width / 3)), Math.max(2, Math.round(depth / 3)));
    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(width, depth),
      new THREE.MeshStandardMaterial({ map: ceilTex, roughness: 0.85, metalness: 0.04 })
    );
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = height;
    root.add(ceil);

    // 4 Dinding terang dengan panel berbingkai proporsional
    const wallMatFB = new THREE.MeshStandardMaterial({
      map: createWallTexture(theme, Math.max(2, Math.round(width / 2.6))),
      roughness: 0.72,
      metalness: 0.04
    });
    const wallMatLR = new THREE.MeshStandardMaterial({
      map: createWallTexture(theme, Math.max(3, Math.round(depth / 2.6))),
      roughness: 0.72,
      metalness: 0.04
    });

    const wallSpecs = [
      { w: width, d: 0.3, x: 0, z: -depth / 2, mat: wallMatFB },
      { w: width, d: 0.3, x: 0, z: depth / 2, mat: wallMatFB },
      { w: 0.3, d: depth, x: -width / 2, z: 0, mat: wallMatLR },
      { w: 0.3, d: depth, x: width / 2, z: 0, mat: wallMatLR }
    ];
    wallSpecs.forEach(({ w, d, x, z, mat }) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, height, d), mat);
      mesh.position.set(x, height / 2, z);
      root.add(mesh);
    });

    // Lis Bawah (Baseboard) & Lis Plafon
    const baseboardMat = new THREE.MeshStandardMaterial({ color: theme.baseboard, roughness: 0.55, metalness: 0.08 });
    const trimMat = new THREE.MeshStandardMaterial({
      color: theme.pillarCap,
      emissive: theme.pillarCap,
      emissiveIntensity: 0.12,
      roughness: 0.4,
      metalness: 0.16
    });

    [
      { w: width, d: 0.16, x: 0, z: -depth / 2 + 0.18 },
      { w: width, d: 0.16, x: 0, z: depth / 2 - 0.18 },
      { w: 0.16, d: depth, x: -width / 2 + 0.18, z: 0 },
      { w: 0.16, d: depth, x: width / 2 - 0.18, z: 0 }
    ].forEach(({ w, d, x, z }) => {
      const bb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, d), baseboardMat);
      bb.position.set(x, 0.12, z);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), trimMat);
      crown.position.set(x, height - 0.07, z);
      root.add(bb, crown);
    });

    // Pilar Arsitektural Putih Cerah dengan Kapitels Berwarna
    const pillarMat = new THREE.MeshStandardMaterial({ color: theme.pillar, roughness: 0.52, metalness: 0.06 });
    const pillarGeo = new THREE.BoxGeometry(0.42, height - 0.3, 0.42);
    const pillarCapGeo = new THREE.BoxGeometry(0.54, 0.18, 0.54);
    const zCount = Math.max(2, Math.round(depth / 4.5));

    for (let i = 0; i <= zCount; i++) {
      const pz = -depth / 2 + 0.35 + ((depth - 0.7) * i) / zCount;
      [-width / 2 + 0.22, width / 2 - 0.22].forEach((px) => {
        const shaft = new THREE.Mesh(pillarGeo, pillarMat);
        shaft.position.set(px, height / 2, pz);
        const baseCap = new THREE.Mesh(pillarCapGeo, trimMat);
        baseCap.position.set(px, 0.18, pz);
        const topCap = new THREE.Mesh(pillarCapGeo, trimMat);
        topCap.position.set(px, height - 0.16, pz);
        root.add(shaft, baseCap, topCap);
      });
    }

    // Balok Plafon & Panel Skylight Biru Langit / Putih Bercahaya Lembut
    const beamMat = new THREE.MeshStandardMaterial({ color: theme.beam, roughness: 0.65, metalness: 0.05 });
    const skylightMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: theme.skylightEmissive,
      emissiveIntensity: this.normalSkylightEmissive,
      roughness: 0.25
    });
    this.skylightMat = skylightMat;
    const skylight = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, depth - 2.2), skylightMat);
    skylight.position.set(0, height - 0.04, 0);
    root.add(skylight);

    for (let i = 1; i < zCount; i++) {
      const bz = -depth / 2 + (depth * i) / zCount;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(width - 0.4, 0.2, 0.24), beamMat);
      beam.position.set(0, height - 0.1, bz);
      root.add(beam);
    }

    // Jalur Panduan Lantai Berwarna Cerah dengan Tepi Kontras
    const guideGroup = new THREE.Group();
    const waypoints = [
      new THREE.Vector3(zone.spawn.x, 0, zone.spawn.z),
      ...zone.loci.map((l) => new THREE.Vector3(l.position[0], 0, l.position[2])),
      new THREE.Vector3(zone.portal.x, 0, zone.portal.z + 0.18)
    ];

    const stripMat = new THREE.MeshStandardMaterial({
      color: theme.accent,
      emissive: theme.accent,
      emissiveIntensity: 0.28,
      roughness: 0.38
    });
    const stripBorderMat = new THREE.MeshBasicMaterial({ color: theme.guideBorder });
    const chevronGeo = createChevronGeometry();
    const chevronMat = new THREE.MeshBasicMaterial({ color: theme.chevron });

    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      if (len < 0.1) continue;

      const segGroup = new THREE.Group();
      segGroup.position.set((a.x + b.x) / 2, 0.015, (a.z + b.z) / 2);
      segGroup.rotation.y = Math.atan2(dx, dz);

      const border = new THREE.Mesh(new THREE.PlaneGeometry(0.46, len), stripBorderMat);
      border.rotation.x = -Math.PI / 2;
      const core = new THREE.Mesh(new THREE.PlaneGeometry(0.3, len), stripMat);
      core.rotation.x = -Math.PI / 2;
      core.position.y = 0.004;
      segGroup.add(border, core);

      const arrowCount = Math.max(1, Math.floor(len / 2.2));
      for (let k = 1; k <= arrowCount; k++) {
        const zOff = -len / 2 + (len * k) / (arrowCount + 1);
        const arrow = new THREE.Mesh(chevronGeo, chevronMat);
        arrow.rotation.x = -Math.PI / 2;
        arrow.position.set(0, 0.01, zOff);
        segGroup.add(arrow);
      }

      guideGroup.add(segGroup);
    }
    this.guideGroup = guideGroup;
    root.add(guideGroup);

    // Podium Marmer Putih Terang, Cincin LED Status Kontras, Plakat Putih, & Objek Mnemonik
    const podiumStoneMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5, metalness: 0.08 });
    const podiumBodyMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0.05 });
    const branchTrimMat = new THREE.MeshStandardMaterial({
      color: '#d97706',
      emissive: '#f59e0b',
      emissiveIntensity: 0.14,
      roughness: 0.4,
      metalness: 0.18
    });
    const abolishedTrimMat = new THREE.MeshStandardMaterial({
      color: '#b91c1c',
      emissive: '#d97706',
      emissiveIntensity: 0.16,
      roughness: 0.44,
      metalness: 0.16
    });
    const plaqueGeo = new THREE.PlaneGeometry(0.86, 0.29);
    const hitboxGeo = new THREE.CylinderGeometry(0.88, 0.88, 2.35, 8);
    const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });

    zone.loci.forEach((locus) => {
      const [px, , pz] = locus.position;

      const podiumGroup = new THREE.Group();
      podiumGroup.position.set(px, 0, pz);

      const isAbolished = Boolean(locus.isAbolished);
      const colMat = isAbolished
        ? new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.58, metalness: 0.08 })
        : podiumBodyMat;

      const lowerPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 0.16, 8), podiumStoneMat);
      lowerPlinth.position.y = 0.08;
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.64, 0.72, 8), colMat);
      column.position.y = 0.52;
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.58, 0.12, 8), podiumStoneMat);
      topCap.position.y = 0.94;

      podiumGroup.add(lowerPlinth, column, topCap);

      // Penanda arsitektur halus untuk pasal sisipan amandemen: kerah ganda emas oktagonal
      if (locus.isAmendmentBranch) {
        const lowerCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.69, 0.055, 8), branchTrimMat);
        lowerCollar.position.y = 0.2;
        const upperCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.62, 0.05, 8), branchTrimMat);
        upperCollar.position.y = 0.85;
        podiumGroup.add(lowerCollar, upperCollar);
      }

      // Penanda monumen Bab Dihapus (aktif visual khas di Mode Eksplorasi; netral di Patroli/TWK)
      let abolishedTrimGroup = null;
      if (isAbolished) {
        abolishedTrimGroup = new THREE.Group();
        const diagGeo = new THREE.BoxGeometry(1.16, 0.05, 0.05);
        [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ang) => {
          const ribA = new THREE.Mesh(diagGeo, abolishedTrimMat);
          ribA.position.set(Math.sin(ang) * 0.59, 0.52, Math.cos(ang) * 0.59);
          ribA.rotation.y = ang;
          ribA.rotation.z = 0.42;
          const ribB = new THREE.Mesh(diagGeo, branchTrimMat);
          ribB.position.set(Math.sin(ang) * 0.59, 0.52, Math.cos(ang) * 0.59);
          ribB.rotation.y = ang;
          ribB.rotation.z = -0.42;
          abolishedTrimGroup.add(ribA, ribB);
        });
        podiumGroup.add(abolishedTrimGroup);
      }

      const ringMat = new THREE.MeshStandardMaterial({
        color: '#3b82f6',
        emissive: '#2563eb',
        emissiveIntensity: 0.7,
        roughness: 0.25,
        metalness: 0.12
      });
      const statusRing = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.034, 8, 24), ringMat);
      statusRing.rotation.x = Math.PI / 2;
      statusRing.position.y = 0.98;

      podiumGroup.add(statusRing);

      // 4 Plakat di sekeliling podium
      const plaqueMat = new THREE.MeshBasicMaterial({ map: null });
      [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ang) => {
        const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
        const dist = 0.61;
        plaque.position.set(Math.sin(ang) * dist, 0.54, Math.cos(ang) * dist);
        plaque.rotation.y = ang;
        podiumGroup.add(plaque);
      });

      const { group: objGroup, animate } = createMnemonicMesh(locus.meshType, theme.accent);
      objGroup.position.y = 1.66;
      podiumGroup.add(objGroup);
      this.animations.push(animate);

      const hitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
      hitbox.position.y = 1.25;
      hitbox.userData = { kind: 'locus', locus };
      podiumGroup.add(hitbox);

      this.podiumStates.set(locus.id, {
        plaqueMat,
        ringMat,
        objGroup,
        code: locus.code,
        order: locus.order,
        isAmendmentBranch: Boolean(locus.isAmendmentBranch),
        isAbolished,
        abolishedBodyMat: isAbolished ? colMat : null,
        abolishedTrimGroup,
        plaqueKey: null,
        ringColor: '#3b82f6',
        baseEmissive: 0.7,
        pulseRing: false,
        flashColor: null,
        flashUntil: 0,
        focusScale: 1
      });

      this.interactables.push(hitbox);
      this.obstacles.push({ x: px, z: pz, r: 0.88 });
      root.add(podiumGroup);
    });

    // Gerbang Portal 3D Terang Berbingkai + Papan Nama Putih Tajam
    const portalGroup = new THREE.Group();
    portalGroup.position.set(zone.portal.x, 0, zone.portal.z + 0.18);

    const frameMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0.08 });
    const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.0, 0.34), frameMat);
    const rightPost = leftPost.clone();
    leftPost.position.set(-1.14, 1.5, 0);
    rightPost.position.set(1.14, 1.5, 0);

    const topLintel = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.32, 0.42), frameMat);
    topLintel.position.set(0, 3.05, 0);

    const portalTrim = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.09, 0.46), trimMat);
    portalTrim.position.set(0, 3.24, 0);

    const signMat = new THREE.MeshBasicMaterial({ map: createPortalSignTexture(zone.portal.label, theme.accent) });
    const signBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 0.56), signMat);
    signBoard.position.set(0, 3.62, 0.08);

    const signBack = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.64, 0.12), podiumStoneMat);
    signBack.position.set(0, 3.62, 0);

    const portalCoreMat = new THREE.MeshStandardMaterial({
      color: theme.accent,
      emissive: theme.accent,
      emissiveIntensity: 0.58,
      transparent: true,
      opacity: 0.72,
      roughness: 0.25
    });
    const portalCore = new THREE.Mesh(new THREE.BoxGeometry(1.98, 2.86, 0.14), portalCoreMat);
    portalCore.position.set(0, 1.43, 0);
    portalCore.userData = { kind: 'portal', nextZoneId: zone.nextZoneId, label: zone.portal.label };

    portalGroup.add(leftPost, rightPost, topLintel, portalTrim, signBack, signBoard, portalCore);
    this.portalState = { mat: portalCoreMat, mesh: portalCore };
    this.interactables.push(portalCore);
    root.add(portalGroup);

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
          ringColor = '#8b5cf6';
          baseEmissive = 0.62;
          pulseRing = true;
        }
      } else if (isTwk) {
        const revealed = Boolean(twkRevealedIds && twkRevealedIds.has(locusId));
        if (revealed) {
          nextKey = 'twk:revealed';
          mainText = entry.code;
          ringColor = '#10b981';
          baseEmissive = 0.95;
        } else {
          nextKey = 'twk:hidden';
          mainText = '???';
          ringColor = '#3b82f6';
          baseEmissive = 0.72;
        }
      } else {
        const status = getLocusStatus(locusId);
        mainText = entry.code;
        if (status === 'fresh') {
          nextKey = 'explore:fresh';
          ringColor = '#10b981';
          baseEmissive = 0.85;
        } else if (status === 'due') {
          nextKey = 'explore:due';
          ringColor = '#f97316';
          baseEmissive = 0.85;
          pulseRing = true;
        } else {
          nextKey = 'explore:new';
          ringColor = '#3b82f6';
          baseEmissive = 0.7;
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
        entry.abolishedBodyMat.color.set(showAbolishedStyle ? '#334155' : '#ffffff');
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
        // 100% ruangan bersih: kabut hilang, suasana pulih mulus ke Mode Eksplorasi
        this.fogDensityTarget = 0;
        this.fogColorTarget.set(this.theme.fogColor);
        this.bgColorTarget.set(this.theme.skyBg);
        this.hemiIntensityTarget = this.normalHemiIntensity;
        this.dirIntensityTarget = this.normalDirIntensity;
        this.lanternIntensityTarget = 0;
        this.skylightTarget = this.normalSkylightEmissive;
        this.exposureTarget = this.normalExposure;
      } else {
        // 0% -> 0.26; menipis bertahap hingga ~0.10 pada objek terakhir
        const stepT = (remaining - 1) / Math.max(1, totalPodiums - 1);
        this.fogDensityTarget = 0.1 + stepT * 0.16;
        this.fogColorTarget.set(this.theme.patrolFogColor);
        this.bgColorTarget.set(this.theme.patrolFogColor);

        // Redupkan lampu saat 0% (hemi ~28%, dir ~22%, exposure 0.72), pulih bertahap
        const hemiScale = 0.28 + progress * (1 - 0.28);
        const dirScale = 0.22 + progress * (1 - 0.22);
        this.hemiIntensityTarget = this.normalHemiIntensity * hemiScale;
        this.dirIntensityTarget = this.normalDirIntensity * dirScale;
        this.lanternIntensityTarget = 1.4;
        this.skylightTarget = 0.1 + progress * (this.normalSkylightEmissive - 0.1);
        this.exposureTarget = 0.72 + progress * (this.normalExposure - 0.72);
      }
    } else {
      this.fogDensityTarget = this.theme.fogDensity;
      this.fogColorTarget.set(this.theme.fogColor);
      this.bgColorTarget.set(this.theme.skyBg);
      this.hemiIntensityTarget = this.normalHemiIntensity;
      this.dirIntensityTarget = this.normalDirIntensity;
      this.lanternIntensityTarget = 0;
      this.skylightTarget = this.normalSkylightEmissive;
      this.exposureTarget = this.normalExposure;
    }

    if (immediateFog) {
      if (this.scene.fog) {
        this.scene.fog.density = this.fogDensityTarget;
        this.scene.fog.color.copy(this.fogColorTarget);
      }
      if (this.scene.background?.isColor) {
        this.scene.background.copy(this.bgColorTarget);
      }
      if (this.hemiLight) this.hemiLight.intensity = this.hemiIntensityTarget;
      if (this.dirLight) this.dirLight.intensity = this.dirIntensityTarget;
      if (this.lanternLight) this.lanternLight.intensity = this.lanternIntensityTarget;
      if (this.skylightMat) this.skylightMat.emissiveIntensity = this.skylightTarget;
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
    if (this.hemiLight) {
      this.hemiLight.intensity = THREE.MathUtils.lerp(this.hemiLight.intensity, this.hemiIntensityTarget, alpha);
    }
    if (this.dirLight) {
      this.dirLight.intensity = THREE.MathUtils.lerp(this.dirLight.intensity, this.dirIntensityTarget, alpha);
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
    }

    const now = Date.now();
    this.podiumStates.forEach((state, id) => {
      const isFocused = this.focusedId === id;
      const targetScale = isFocused ? 1.12 : 1.0;
      state.focusScale += (targetScale - state.focusScale) * 0.16;
      state.objGroup.scale.setScalar(state.focusScale);

      if (state.flashUntil > 0) {
        if (now < state.flashUntil) {
          state.ringMat.emissiveIntensity = 1.65;
          return;
        }
        state.flashUntil = 0;
        state.flashColor = null;
        state.ringMat.color.set(state.ringColor);
        state.ringMat.emissive.set(state.ringColor);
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
      const pulse = Math.sin(time * 2.6) * 0.14;
      this.portalState.mat.emissiveIntensity = (isPortalFocused ? 1.1 : 0.58) + pulse;
      this.portalState.mat.opacity = isPortalFocused ? 0.85 : 0.68 + pulse * 0.3;
    }
  }
}
