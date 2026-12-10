import * as THREE from 'three';

const WARM_IVORY = new THREE.Color('#efe7d8');
const PARTICLE_TEXTURE_CACHE = { tex: null };

/**
 * Mengembalikan tekstur titik partikel emas berkilau yang di-cache secara global.
 * Ditandai `isCachedShared = true` agar tidak terhapus saat `RoomBuilder.dispose()`.
 *
 * @returns {THREE.CanvasTexture}
 */
export function getGoldenParticleTexture() {
  if (PARTICLE_TEXTURE_CACHE.tex) return PARTICLE_TEXTURE_CACHE.tex;
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
  grad.addColorStop(0, 'rgba(255, 252, 232, 1)');
  grad.addColorStop(0.38, 'rgba(253, 224, 138, 0.85)');
  grad.addColorStop(0.75, 'rgba(245, 180, 66, 0.25)');
  grad.addColorStop(1, 'rgba(245, 165, 45, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 32);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData.isCachedShared = true;
  PARTICLE_TEXTURE_CACHE.tex = tex;
  return tex;
}

/**
 * Membuat aura partikel emas lembut di sekitar benda mnemonik pada podium aktif.
 *
 * @param {number} [count=7]
 */
export function createGoldenParticleAura(count = 7) {
  const positions = new Float32Array(count * 3);
  const seeds = [];

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 2) * 0.35;
    const radius = 0.36 + (i % 3) * 0.085;
    const baseY = -0.22 + ((i * 0.19) % 0.62);
    seeds.push({
      angle,
      radius,
      baseY,
      speed: 0.42 + (i % 3) * 0.14,
      bobAmp: 0.045 + (i % 2) * 0.025,
      phase: i * 1.15
    });
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = baseY;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: '#fde68a',
    map: getGoldenParticleTexture(),
    size: 0.085,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const points = new THREE.Points(geo, mat);
  points.visible = false;
  points.frustumCulled = false;

  return {
    points,
    material: mat,
    update(time, activeAlpha = 0) {
      if (activeAlpha <= 0.02) {
        points.visible = false;
        return;
      }
      points.visible = true;
      mat.opacity = activeAlpha * (0.76 + 0.18 * Math.sin(time * 2.4));

      const attr = geo.attributes.position;
      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        const ang = s.angle + time * s.speed * 0.35;
        const r = s.radius + Math.sin(time * 1.1 + s.phase) * 0.03;
        const drift = ((time * 0.11 + s.phase * 0.17) % 1) * 0.24 - 0.12;
        attr.setXYZ(
          i,
          Math.cos(ang) * r,
          s.baseY + drift + Math.sin(time * 1.7 + s.phase) * s.bobAmp,
          Math.sin(ang) * r
        );
      }
      attr.needsUpdate = true;
    }
  };
}

function harmonizeColor(hexOrColor) {
  const c = new THREE.Color(hexOrColor);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);

  const isGoldHue = hsl.h >= 0.075 && hsl.h <= 0.145 && hsl.s > 0.45 && hsl.l >= 0.35;
  if (isGoldHue) {
    c.setHSL(
      THREE.MathUtils.lerp(hsl.h, 0.108, 0.35),
      Math.min(hsl.s, 0.72),
      THREE.MathUtils.clamp(hsl.l, 0.44, 0.64)
    );
    return { color: c, isGold: true };
  }

  if (hsl.s < 0.12 && hsl.l > 0.88) {
    c.lerp(WARM_IVORY, 0.42);
    return { color: c, isGold: false };
  }

  if (hsl.s > 0.68) {
    c.setHSL(hsl.h, 0.66, hsl.l);
    c.lerp(WARM_IVORY, 0.1);
  } else if (hsl.s > 0.35) {
    c.lerp(WARM_IVORY, 0.06);
  }
  return { color: c, isGold: false };
}

/**
 * Membuat MeshStandardMaterial dengan palet warna yang diharmonisasi agar
 * selaras dengan pencahayaan museum.
 *
 * @param {string | number} color
 * @param {string | number} [emissive='#000000']
 * @param {number} [intensity=0.1]
 * @param {number} [roughness=0.44]
 * @param {number} [metalness=0.12]
 * @returns {THREE.MeshStandardMaterial}
 */
export function stdMat(color, emissive = '#000000', intensity = 0.1, roughness = 0.44, metalness = 0.12) {
  const { color: tunedColor, isGold } = harmonizeColor(color);
  const tunedEmissive = new THREE.Color(emissive);
  if (intensity > 0 && tunedEmissive.getHex() !== 0) {
    const eHsl = { h: 0, s: 0, l: 0 };
    tunedEmissive.getHSL(eHsl);
    tunedEmissive.setHSL(eHsl.h, Math.min(eHsl.s, 0.6), Math.min(eHsl.l, 0.52));
  }

  const finalRoughness = isGold
    ? THREE.MathUtils.clamp(roughness * 0.76, 0.26, 0.36)
    : THREE.MathUtils.clamp(roughness + 0.06, 0.36, 0.68);
  const finalMetalness = isGold
    ? Math.max(metalness, 0.56)
    : THREE.MathUtils.clamp(metalness, 0.05, 0.24);
  const finalIntensity = intensity >= 0.28
    ? Math.min(intensity * 0.82, 0.28)
    : Math.min(intensity * 0.72, 0.16);

  return new THREE.MeshStandardMaterial({
    color: tunedColor,
    emissive: tunedEmissive,
    emissiveIntensity: finalIntensity,
    roughness: finalRoughness,
    metalness: finalMetalness,
    flatShading: true
  });
}

/**
 * Membuat tekstur lencana angka bundar (misal: '5', '20', '30', '03') untuk objek 3D.
 *
 * @param {string} text
 * @param {string} [bgColor='#ffffff']
 * @param {string} [fgColor='#059669']
 * @returns {THREE.CanvasTexture}
 */
export function createNumeralTexture(text, bgColor = '#ffffff', fgColor = '#059669') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = fgColor;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(64, 64, 53, 0, Math.PI * 2);
  ctx.stroke();

  const fontSize = String(text).length > 1 ? 54 : 74;
  ctx.fillStyle = '#0f172a';
  ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Helper bersama untuk membuat roda gigi 3D (digunakan di beberapa objek regulasi/kelembagaan).
 *
 * @param {number} radius
 * @param {number} teeth
 * @param {THREE.Material} mat
 * @param {number} [toothW=0.06]
 * @returns {THREE.Group}
 */
export function buildGear(radius, teeth, mat, toothW = 0.06) {
  const gg = new THREE.Group();
  const core = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.07, 12), mat);
  core.rotation.x = Math.PI / 2;
  gg.add(core);
  for (let i = 0; i < teeth; i++) {
    const ang = (i * Math.PI * 2) / teeth;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(toothW, 0.08, 0.07), mat);
    tooth.position.set(Math.cos(ang) * (radius + 0.025), Math.sin(ang) * (radius + 0.025), 0);
    tooth.rotation.z = ang;
    gg.add(tooth);
  }
  return gg;
}
