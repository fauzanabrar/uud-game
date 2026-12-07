import * as THREE from 'three';

const WARM_IVORY = new THREE.Color('#efe7d8');
const PARTICLE_TEXTURE_CACHE = { tex: null };

function getGoldenParticleTexture() {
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

function createGoldenParticleAura(count = 7) {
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

function stdMat(color, emissive = '#000000', intensity = 0.1, roughness = 0.44, metalness = 0.12) {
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

function createNumeralTexture(text, bgColor = '#ffffff', fgColor = '#059669') {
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

const BUILDERS = {
  broken_chain(accent) {
    const g = new THREE.Group();
    const cluster = new THREE.Group();
    const goldMat = stdMat('#f59e0b', accent, 0.12, 0.38, 0.18);
    const blueMat = stdMat('#3b82f6', '#2563eb', 0.1, 0.42, 0.15);
    const sparkMat = stdMat('#fb7185', '#f43f5e', 0.35, 0.35, 0.08);

    const leftGroup = new THREE.Group();
    const linkL1 = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 8, 14), goldMat);
    const linkL2 = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 8, 14), blueMat);
    linkL1.position.set(-0.22, 0, 0);
    linkL2.position.set(-0.42, 0.06, 0);
    linkL2.rotation.x = Math.PI / 2;
    leftGroup.add(linkL1, linkL2);

    const rightGroup = new THREE.Group();
    const linkR1 = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 8, 14), goldMat);
    const linkR2 = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 8, 14), blueMat);
    linkR1.position.set(0.22, 0, 0);
    linkR1.rotation.y = Math.PI / 4;
    linkR2.position.set(0.42, -0.06, 0);
    linkR2.rotation.x = Math.PI / 2;
    rightGroup.add(linkR1, linkR2);

    const sparks = [];
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), sparkMat);
      sparks.push(s);
      cluster.add(s);
    }

    cluster.add(leftGroup, rightGroup);
    g.add(cluster);
    return {
      group: g,
      animate(t) {
        const gap = Math.sin(t * 2.2) * 0.07;
        leftGroup.position.x = -0.04 - gap;
        leftGroup.rotation.z = 0.15 + gap * 1.4;
        rightGroup.position.x = 0.04 + gap;
        rightGroup.rotation.z = -0.15 - gap * 1.4;

        sparks.forEach((s, idx) => {
          const angle = t * 2.6 + (idx * Math.PI) / 2;
          s.position.set(Math.cos(angle) * 0.06, Math.sin(angle) * 0.16, Math.sin(angle * 0.7) * 0.08);
          s.rotation.y = t * 3 + idx;
        });

        cluster.position.y = Math.sin(t * 1.8) * 0.04;
        g.rotation.y = t * 0.55;
      }
    };
  },

  golden_gate(accent) {
    const g = new THREE.Group();
    const baseMat = stdMat('#38bdf8', '#0ea5e9', 0.08, 0.5, 0.08);
    const goldMat = stdMat('#fbbf24', accent, 0.14, 0.36, 0.18);
    const spireMat = stdMat('#10b981', '#059669', 0.12, 0.4, 0.12);
    const glowMat = new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.42 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.1, 0.38), baseMat);
    base.position.y = -0.38;

    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.74, 0.18), goldMat);
    const rightPillar = leftPillar.clone();
    leftPillar.position.set(-0.34, 0.04, 0);
    rightPillar.position.set(0.34, 0.04, 0);

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.12, 0.24), goldMat);
    lintel.position.y = 0.42;

    const portalGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.68), glowMat);
    portalGlow.position.set(0, 0.02, 0);
    portalGlow.material.side = THREE.DoubleSide;

    // 5 pilar kecil mahkota melambangkan 5 cita-cita nasional Alinea 2
    for (let i = 0; i < 5; i++) {
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.16, 6), i % 2 === 0 ? goldMat : spireMat);
      spire.position.set(-0.28 + i * 0.14, 0.55, 0);
      g.add(spire);
    }

    g.add(base, leftPillar, rightPillar, lintel, portalGlow);
    return {
      group: g,
      animate(t) {
        g.rotation.y = Math.sin(t * 0.75) * 0.5;
        glowMat.opacity = 0.34 + Math.sin(t * 2.5) * 0.12;
      }
    };
  },

  flag_light(accent) {
    const g = new THREE.Group();
    const poleMat = stdMat('#64748b', '#475569', 0.05, 0.42, 0.18);
    const goldMat = stdMat('#f59e0b', accent, 0.16, 0.36, 0.18);
    const redMat = stdMat('#ef4444', '#dc2626', 0.14, 0.45, 0.06);
    const whiteMat = stdMat('#ffffff', '#e2e8f0', 0.12, 0.45, 0.05);
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#fde047',
      transparent: true,
      opacity: 0.26,
      depthWrite: false
    });

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.08, 8), goldMat);
    plinth.position.y = -0.44;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.92, 8), poleMat);
    pole.position.set(-0.26, 0, 0);
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), goldMat);
    finial.position.set(-0.26, 0.5, 0);

    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.08, 12, 1, true), beamMat);
    beam.position.set(0.04, 0.04, 0);
    beam.material.side = THREE.DoubleSide;

    const segments = [];
    for (let i = 0; i < 3; i++) {
      const seg = new THREE.Group();
      seg.position.set(-0.15 + i * 0.18, 0.22, 0);
      const red = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.16, 0.035), redMat);
      const white = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.16, 0.035), whiteMat);
      red.position.y = 0.08;
      white.position.y = -0.08;
      seg.add(red, white);
      segments.push(seg);
      g.add(seg);
    }

    g.add(plinth, pole, finial, beam);
    return {
      group: g,
      animate(t) {
        segments.forEach((seg, i) => {
          seg.position.z = Math.sin(t * 3.4 - i * 0.9) * 0.045;
          seg.rotation.y = Math.cos(t * 3.4 - i * 0.9) * 0.18;
        });
        beamMat.opacity = 0.2 + Math.sin(t * 2.2) * 0.08;
        g.rotation.y = Math.sin(t * 0.45) * 0.35;
      }
    };
  },

  four_pillars_shield(accent) {
    const g = new THREE.Group();
    const baseMat = stdMat('#0ea5e9', '#0284c7', 0.08, 0.48, 0.1);
    const pillarMat = stdMat('#ffffff', '#bae6fd', 0.08, 0.42, 0.08);
    const shieldMat = stdMat('#f59e0b', accent, 0.15, 0.36, 0.18);
    const coreMat = stdMat('#ef4444', '#dc2626', 0.22, 0.38, 0.1);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.68), baseMat);
    base.position.y = -0.36;
    g.add(base);

    const offsets = [
      [-0.22, -0.22],
      [0.22, -0.22],
      [-0.22, 0.22],
      [0.22, 0.22]
    ];
    offsets.forEach(([ox, oz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.44, 6), pillarMat);
      p.position.set(ox, -0.1, oz);
      g.add(p);
    });

    const shieldGroup = new THREE.Group();
    shieldGroup.position.y = 0.28;
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.26, 0.1, 5), shieldMat);
    shield.rotation.x = Math.PI / 2;
    const starCore = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.13, 5), coreMat);
    starCore.rotation.x = Math.PI / 2;
    shieldGroup.add(shield, starCore);
    g.add(shieldGroup);

    return {
      group: g,
      animate(t) {
        g.rotation.y = t * 0.65;
        shieldGroup.position.y = 0.28 + Math.sin(t * 2.2) * 0.04;
      }
    };
  },

  archipelago_podium(accent) {
    const g = new THREE.Group();
    const oceanMat = stdMat('#06b6d4', '#0891b2', 0.1, 0.42, 0.12);
    const landMat = stdMat('#10b981', '#059669', 0.12, 0.48, 0.08);
    const crownMat = stdMat('#f59e0b', accent, 0.18, 0.35, 0.18);

    const sea = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.1, 10), oceanMat);
    sea.position.y = -0.25;
    g.add(sea);

    const islands = [
      { s: [0.22, 0.09, 0.12], p: [-0.22, -0.16, -0.06], ry: -0.5 },
      { s: [0.24, 0.07, 0.08], p: [-0.04, -0.17, 0.14], ry: 0.05 },
      { s: [0.16, 0.1, 0.16], p: [0.02, -0.15, -0.06], ry: 0.3 },
      { s: [0.12, 0.09, 0.14], p: [0.18, -0.16, -0.04], ry: -0.3 },
      { s: [0.18, 0.1, 0.12], p: [0.28, -0.15, 0.06], ry: 0.25 }
    ];
    islands.forEach(({ s, p, ry }) => {
      const isl = new THREE.Mesh(new THREE.BoxGeometry(...s), landMat);
      isl.position.set(...p);
      isl.rotation.y = ry;
      g.add(isl);
    });

    const unitySpire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.44, 6), crownMat);
    unitySpire.position.y = 0.22;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 12), stdMat('#fbbf24', '#f59e0b', 0.2, 0.35, 0.16));
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.08;
    g.add(unitySpire, halo);

    return {
      group: g,
      animate(t) {
        g.rotation.y = t * 0.7;
        unitySpire.position.y = 0.22 + Math.sin(t * 2.4) * 0.05;
        halo.rotation.z = t * 1.1;
      }
    };
  },

  ballot_book(accent) {
    const g = new THREE.Group();
    const coverMat = stdMat('#2563eb', '#1d4ed8', 0.1, 0.45, 0.12);
    const pageMat = stdMat('#ffffff', '#f1f5f9', 0.08, 0.55, 0.05);
    const boxMat = stdMat('#38bdf8', '#0ea5e9', 0.1, 0.4, 0.1);
    const slotMat = stdMat('#0f172a', '#000000', 0, 0.6, 0.05);
    const cardMat = stdMat('#f59e0b', accent, 0.22, 0.36, 0.14);

    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.56), coverMat);
    cover.position.y = -0.26;
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.5), pageMat);
    pages.position.set(0.02, -0.2, 0);

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.42), boxMat);
    box.position.y = 0.06;
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.05), slotMat);
    slot.position.y = 0.23;

    const ballotCard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.02), cardMat);
    ballotCard.position.y = 0.42;

    g.add(cover, pages, box, slot, ballotCard);
    return {
      group: g,
      animate(t) {
        ballotCard.position.y = 0.38 + Math.sin(t * 2.8) * 0.08;
        g.rotation.y = t * 0.55;
      }
    };
  },

  justice_scales(accent) {
    const g = new THREE.Group();
    const baseMat = stdMat('#38bdf8', '#0284c7', 0.08, 0.48, 0.1);
    const goldMat = stdMat('#f59e0b', '#d97706', 0.14, 0.36, 0.18);
    const panLeftMat = stdMat('#e11d48', accent, 0.14, 0.4, 0.12);
    const panRightMat = stdMat('#10b981', '#059669', 0.14, 0.4, 0.12);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.1, 8), baseMat);
    base.position.y = -0.38;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.065, 0.78, 8), goldMat);
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), goldMat);
    finial.position.y = 0.44;

    const beam = new THREE.Group();
    beam.position.y = 0.32;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.045, 0.045), goldMat);
    const rodL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), goldMat);
    const rodR = rodL.clone();
    rodL.position.set(-0.38, -0.14, 0);
    rodR.position.set(0.38, -0.14, 0);

    const panL = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.09, 0.08, 8), panLeftMat);
    const panR = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.09, 0.08, 8), panRightMat);
    panL.position.set(-0.38, -0.29, 0);
    panR.position.set(0.38, -0.29, 0);

    beam.add(bar, rodL, rodR, panL, panR);
    g.add(base, post, finial, beam);

    return {
      group: g,
      animate(t) {
        beam.rotation.z = Math.sin(t * 1.9) * 0.14;
        g.rotation.y = Math.sin(t * 0.45) * 0.55;
      }
    };
  },

  twin_assembly(accent) {
    const g = new THREE.Group();
    const dprMat = stdMat('#0ea5e9', '#0284c7', 0.12, 0.4, 0.12);
    const dpdMat = stdMat('#f43f5e', '#e11d48', 0.12, 0.4, 0.12);
    const goldMat = stdMat('#fbbf24', accent, 0.2, 0.36, 0.18);

    const arcDpr1 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 8, 16, Math.PI * 0.85), dprMat);
    const arcDpr2 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 14, Math.PI * 0.85), dprMat);
    arcDpr1.rotation.set(Math.PI / 2, 0, 0.23);
    arcDpr2.rotation.set(Math.PI / 2, 0, 0.23);
    arcDpr2.position.y = -0.1;

    const arcDpd1 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 8, 16, Math.PI * 0.85), dpdMat);
    const arcDpd2 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 14, Math.PI * 0.85), dpdMat);
    arcDpd1.rotation.set(Math.PI / 2, 0, Math.PI + 0.23);
    arcDpd2.rotation.set(Math.PI / 2, 0, Math.PI + 0.23);
    arcDpd2.position.y = -0.1;

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), goldMat);
    core.position.y = 0.08;

    g.add(arcDpr1, arcDpr2, arcDpd1, arcDpd2, core);
    return {
      group: g,
      animate(t) {
        g.rotation.y = t * 0.75;
        core.position.y = 0.08 + Math.sin(t * 2.4) * 0.05;
        core.rotation.y = -t * 1.4;
      }
    };
  },

  hourglass_five(accent) {
    const g = new THREE.Group();
    const brassMat = stdMat('#f59e0b', '#d97706', 0.12, 0.36, 0.18);
    const glassMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    });
    const sandMat = stdMat('#facc15', accent, 0.2, 0.5, 0.06);
    const badgeMat = new THREE.MeshBasicMaterial({ map: createNumeralTexture('5', '#ffffff', '#059669') });

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 8), brassMat);
    const botCap = topCap.clone();
    topCap.position.y = 0.4;
    botCap.position.y = -0.4;

    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.78, 6), brassMat);
      rod.position.set(Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25);
      g.add(rod);
    }

    const upperBulb = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.36, 10), glassMat);
    upperBulb.rotation.x = Math.PI;
    upperBulb.position.y = 0.19;
    const lowerBulb = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.36, 10), glassMat);
    lowerBulb.position.y = -0.19;

    const upperSand = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.22, 8), sandMat);
    upperSand.rotation.x = Math.PI;
    upperSand.position.y = 0.13;

    const lowerSand = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.2, 8), sandMat);
    lowerSand.position.y = -0.26;

    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 6), sandMat);
    stream.position.y = -0.09;

    const badgeFront = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), badgeMat);
    badgeFront.position.set(0, 0, 0.27);
    const badgeBack = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), badgeMat);
    badgeBack.position.set(0, 0, -0.27);
    badgeBack.rotation.y = Math.PI;

    g.add(topCap, botCap, upperBulb, lowerBulb, upperSand, lowerSand, stream, badgeFront, badgeBack);
    return {
      group: g,
      animate(t) {
        const pulse = (Math.sin(t * 2.2) + 1) * 0.5;
        upperSand.scale.setScalar(0.75 + (1 - pulse) * 0.28);
        lowerSand.scale.setScalar(0.75 + pulse * 0.28);
        stream.scale.x = 0.8 + Math.sin(t * 9) * 0.25;
        stream.scale.z = stream.scale.x;
        g.rotation.y = t * 0.55;
      }
    };
  },

  majority_cube(accent) {
    const g = new THREE.Group();
    const baseMat = stdMat('#38bdf8', '#0284c7', 0.08, 0.48, 0.1);
    const minorMat = stdMat('#8b5cf6', '#7c3aed', 0.1, 0.44, 0.12);
    const majorMat = stdMat('#10b981', accent, 0.12, 0.4, 0.12);
    const crownMat = stdMat('#fbbf24', '#f59e0b', 0.24, 0.35, 0.16);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.52), baseMat);
    base.position.y = -0.34;
    g.add(base);

    for (let i = 0; i < 2; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), minorMat);
      m.position.set(-0.22, -0.22 + i * 0.17, (i - 0.5) * 0.08);
      g.add(m);
    }

    const stackCoords = [
      [0.08, -0.22, -0.1],
      [0.26, -0.22, -0.1],
      [0.08, -0.22, 0.1],
      [0.26, -0.22, 0.1],
      [0.17, -0.05, -0.06],
      [0.17, -0.05, 0.08],
      [0.17, 0.12, 0]
    ];
    stackCoords.forEach(([x, y, z]) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), majorMat);
      c.position.set(x, y, z);
      g.add(c);
    });

    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), crownMat);
    crown.position.set(0.17, 0.36, 0);
    g.add(crown);

    return {
      group: g,
      animate(t) {
        crown.position.y = 0.36 + Math.sin(t * 2.8) * 0.055;
        crown.rotation.y = t * 1.8;
        g.rotation.y = t * 0.5;
      }
    };
  },

  constitution_pen(accent) {
    const g = new THREE.Group();
    const coverMat = stdMat('#e11d48', '#be123c', 0.12, 0.44, 0.12);
    const pageMat = stdMat('#ffffff', '#f1f5f9', 0.08, 0.55, 0.05);
    const goldMat = stdMat('#f59e0b', accent, 0.16, 0.36, 0.18);
    const plumeMat = stdMat('#06b6d4', '#0891b2', 0.16, 0.38, 0.1);

    const bookGroup = new THREE.Group();
    bookGroup.position.y = -0.2;
    bookGroup.rotation.x = 0.18;

    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.11, 0.52), coverMat);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.46), pageMat);
    pages.position.set(0.02, 0.04, 0);
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.54), goldMat);
    spine.position.x = -0.34;
    bookGroup.add(cover, pages, spine);

    const penGroup = new THREE.Group();
    const nib = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), goldMat);
    nib.rotation.x = Math.PI;
    nib.position.y = -0.22;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.42, 6), goldMat);
    barrel.position.y = 0.08;
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 4), plumeMat);
    plume.position.y = 0.36;
    penGroup.add(nib, barrel, plume);
    penGroup.rotation.z = -0.35;
    penGroup.position.set(0.08, 0.24, 0);

    g.add(bookGroup, penGroup);
    return {
      group: g,
      animate(t) {
        penGroup.position.x = Math.cos(t * 2.2) * 0.1;
        penGroup.position.z = Math.sin(t * 2.2) * 0.08;
        penGroup.position.y = 0.24 + Math.sin(t * 4.4) * 0.035;
        g.rotation.y = t * 0.45;
      }
    };
  },

  inauguration_sash(accent) {
    const g = new THREE.Group();
    const goldMat = stdMat('#f59e0b', accent, 0.15, 0.36, 0.18);
    const sashMat = stdMat('#8b5cf6', '#7c3aed', 0.14, 0.4, 0.12);
    const gemAMat = stdMat('#06b6d4', '#0891b2', 0.2, 0.35, 0.14);
    const gemBMat = stdMat('#f43f5e', '#e11d48', 0.2, 0.35, 0.14);

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 8, 20), goldMat);
    ring1.rotation.set(0.55, 0.3, 0);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 8, 20), sashMat);
    ring2.rotation.set(-0.55, -0.3, 0);

    const starA = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), gemAMat);
    starA.position.set(-0.14, 0.05, 0);
    const starB = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), gemBMat);
    starB.position.set(0.14, -0.05, 0);

    g.add(ring1, ring2, starA, starB);
    return {
      group: g,
      animate(t) {
        ring1.rotation.z = t * 1.1;
        ring2.rotation.z = -t * 1.1;
        starA.rotation.y = t * 2.0;
        starB.rotation.y = -t * 2.0;
        g.rotation.y = t * 0.45;
      }
    };
  },

  gavel_stop(accent) {
    const g = new THREE.Group();
    const shieldMat = stdMat('#2563eb', '#1d4ed8', 0.12, 0.44, 0.12);
    const trimMat = stdMat('#f59e0b', accent, 0.16, 0.36, 0.18);
    const gavelHeadMat = stdMat('#ef4444', '#dc2626', 0.16, 0.38, 0.12);
    const handleMat = stdMat('#d97706', '#b45309', 0.08, 0.48, 0.12);

    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.09, 6), shieldMat);
    shield.position.y = -0.26;
    const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.03, 6, 12), trimMat);
    shieldRim.rotation.x = Math.PI / 2;
    shieldRim.position.y = -0.22;

    const soundBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.07, 8), trimMat);
    soundBlock.position.set(-0.08, -0.18, 0);

    const pivot = new THREE.Group();
    pivot.position.set(0.28, -0.06, 0);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.56, 8), handleMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(-0.22, 0.2, 0);

    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 10), gavelHeadMat);
    head.rotation.x = Math.PI / 2;
    head.position.set(-0.42, 0.2, 0);

    const band1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10), trimMat);
    band1.rotation.x = Math.PI / 2;
    band1.position.set(-0.42, 0.2, 0.12);
    const band2 = band1.clone();
    band2.position.z = -0.12;

    pivot.add(handle, head, band1, band2);
    g.add(shield, shieldRim, soundBlock, pivot);

    return {
      group: g,
      animate(t) {
        const strike = Math.pow(Math.abs(Math.sin(t * 2.3)), 1.6);
        pivot.rotation.z = -0.15 - strike * 0.58;
        g.rotation.y = Math.sin(t * 0.45) * 0.5;
      }
    };
  },

  presidential_desk(accent) {
    const g = new THREE.Group();
    const woodMat = stdMat('#7c2d12', '#431407', 0.08, 0.56, 0.1);
    const trimMat = stdMat('#d97706', accent, 0.14, 0.45, 0.16);
    const mainChairMat = stdMat('#1e3a8a', '#1d4ed8', 0.1, 0.52, 0.1);
    const vpChairMat = stdMat('#0284c7', '#0369a1', 0.1, 0.52, 0.1);
    const paperMat = stdMat('#fef3c7', '#fde68a', 0.1, 0.62, 0.05);

    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.07, 0.42), woodMat);
    deskTop.position.set(-0.08, -0.04, 0);
    const deskFront = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.34), woodMat);
    deskFront.position.set(-0.08, -0.21, 0);
    const deskPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.03), trimMat);
    deskPlaque.position.set(-0.08, -0.2, 0.18);
    const blotter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.22), paperMat);
    blotter.position.set(-0.08, 0.01, 0.02);

    // Kursi utama Presiden (tengah-belakang)
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.22), mainChairMat);
    chairSeat.position.set(-0.08, -0.18, -0.28);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.06), mainChairMat);
    chairBack.position.set(-0.08, 0.0, -0.37);

    // Kursi pendamping Wakil Presiden (sisi kanan)
    const vpSeat = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.2), vpChairMat);
    vpSeat.position.set(0.36, -0.22, -0.14);
    const vpBack = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.05), vpChairMat);
    vpBack.position.set(0.36, -0.07, -0.22);

    // Lambang mandat eksekutif melayang di atas meja
    const seal = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), trimMat);
    seal.position.set(-0.08, 0.26, 0);

    g.add(deskTop, deskFront, deskPlaque, blotter, chairSeat, chairBack, vpSeat, vpBack, seal);
    return {
      group: g,
      animate(t) {
        seal.position.y = 0.26 + Math.sin(t * 2.4) * 0.045;
        seal.rotation.y = t * 1.4;
        g.rotation.y = Math.sin(t * 0.5) * 0.45;
      }
    };
  },

  bill_stamp(accent) {
    const g = new THREE.Group();
    const paperMat = stdMat('#fef3c7', '#fde68a', 0.1, 0.62, 0.05);
    const ruuRibbonMat = stdMat('#2563eb', '#1d4ed8', 0.14, 0.48, 0.1);
    const stampBaseMat = stdMat('#b91c1c', '#991b1b', 0.12, 0.46, 0.12);
    const brassMat = stdMat('#d97706', accent, 0.16, 0.45, 0.18);
    const handleMat = stdMat('#78350f', '#451a03', 0.06, 0.58, 0.08);

    // Dokumen RUU di sisi kiri
    const docGroup = new THREE.Group();
    docGroup.position.set(-0.22, 0.04, 0);
    docGroup.rotation.z = 0.12;
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.04), paperMat);
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.055), ruuRibbonMat);
    ribbon.position.y = 0.12;
    const line1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.05), stdMat('#475569'));
    line1.position.y = -0.02;
    const line2 = line1.clone();
    line2.position.y = -0.11;
    docGroup.add(sheet, ribbon, line1, line2);

    // Landasan dokumen PP + Stempel bergerak di sisi kanan
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.36), paperMat);
    pad.position.set(0.22, -0.32, 0);

    const stamp = new THREE.Group();
    stamp.position.set(0.22, 0.02, 0);
    const stampHead = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.08, 10), stampBaseMat);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.06, 8), brassMat);
    collar.position.y = 0.07;
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.22, 8), handleMat);
    knob.position.y = 0.21;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), brassMat);
    cap.position.y = 0.33;
    stamp.add(stampHead, collar, knob, cap);

    g.add(docGroup, pad, stamp);
    return {
      group: g,
      animate(t) {
        docGroup.position.y = 0.05 + Math.sin(t * 2.1) * 0.05;
        const press = Math.max(0, Math.sin(t * 2.4));
        stamp.position.y = -0.18 + press * 0.22;
        g.rotation.y = Math.sin(t * 0.45) * 0.45;
      }
    };
  },

  citizen_passport(accent) {
    const g = new THREE.Group();
    const coverMat = stdMat('#065f46', '#047857', 0.12, 0.5, 0.1);
    const goldMat = stdMat('#d97706', accent, 0.16, 0.45, 0.18);
    const redMat = stdMat('#dc2626', '#b91c1c', 0.12, 0.5, 0.08);
    const whiteMat = stdMat('#f1f5f9', '#cbd5e1', 0.08, 0.55, 0.05);
    const mindMat = stdMat('#0284c7', '#0369a1', 0.2, 0.45, 0.12);
    const bodyMat = stdMat('#ea580c', '#c2410c', 0.2, 0.45, 0.12);

    const book = new THREE.Group();
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.1), coverMat);
    const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 6), goldMat);
    crest.rotation.x = Math.PI / 2;
    crest.position.y = 0.08;
    const bandR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.115), redMat);
    bandR.position.y = -0.14;
    const bandW = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.115), whiteMat);
    bandW.position.y = -0.21;
    book.add(cover, crest, bandR, bandW);

    // Kristal rohani (kiri) & jasmani (kanan) mengorbit lembut
    const crystalL = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), mindMat);
    crystalL.position.set(-0.36, 0.06, 0);
    const crystalR = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), bodyMat);
    crystalR.position.set(0.36, 0.06, 0);

    g.add(book, crystalL, crystalR);
    return {
      group: g,
      animate(t) {
        crystalL.position.y = 0.06 + Math.sin(t * 2.5) * 0.08;
        crystalR.position.y = 0.06 - Math.sin(t * 2.5) * 0.08;
        crystalL.rotation.y = t * 1.6;
        crystalR.rotation.y = -t * 1.6;
        g.rotation.y = t * 0.5;
      }
    };
  },

  election_ballot_chart(accent) {
    const g = new THREE.Group();
    const baseMat = stdMat('#334155', '#1e293b', 0.06, 0.58, 0.1);
    const boxMat = stdMat('#1d4ed8', '#1e40af', 0.12, 0.48, 0.1);
    const bar1Mat = stdMat('#0ea5e9', '#0284c7', 0.12, 0.48, 0.1);
    const bar2Mat = stdMat('#10b981', '#059669', 0.14, 0.48, 0.1);
    const bar3Mat = stdMat('#f59e0b', accent, 0.16, 0.45, 0.16);
    const slipMat = stdMat('#fef3c7', '#fde68a', 0.14, 0.55, 0.05);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.44), baseMat);
    base.position.y = -0.34;

    // Kotak suara kiri
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.3), boxMat);
    box.position.set(-0.22, -0.16, 0);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.05), baseMat);
    slot.position.set(-0.22, -0.02, 0);
    const slip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.02), slipMat);
    slip.position.set(-0.22, 0.14, 0);

    // 3 batang grafik hasil pemilu bertingkat (simbol >50% + ≥20% provinsi)
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.14), bar1Mat);
    bar1.position.set(0.06, -0.19, 0);
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.38, 0.14), bar2Mat);
    bar2.position.set(0.2, -0.11, 0);
    const bar3 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.58, 0.14), bar3Mat);
    bar3.position.set(0.34, -0.01, 0);

    // Cincin ambang batas 50%
    const thresholdBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.18), bar3Mat);
    thresholdBar.position.set(0.2, 0.06, 0);

    g.add(base, box, slot, slip, bar1, bar2, bar3, thresholdBar);
    return {
      group: g,
      animate(t) {
        slip.position.y = 0.13 + Math.sin(t * 2.8) * 0.06;
        g.rotation.y = t * 0.5;
      }
    };
  },

  five_year_dial(accent) {
    const g = new THREE.Group();
    const ringMat = stdMat('#d97706', accent, 0.14, 0.45, 0.18);
    const arcMat = stdMat('#2563eb', '#1d4ed8', 0.14, 0.48, 0.12);
    const badgeMat = new THREE.MeshBasicMaterial({ map: createNumeralTexture('5', '#fef3c7', '#b45309') });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 20), ringMat);
    const innerDiscFront = new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), badgeMat);
    innerDiscFront.position.z = 0.03;
    const innerDiscBack = new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), badgeMat);
    innerDiscBack.position.z = -0.03;
    innerDiscBack.rotation.y = Math.PI;

    // Penunjuk putaran + busur pengulangan maksimal 1 kali
    const handGroup = new THREE.Group();
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.08), ringMat);
    hand.position.y = 0.14;
    handGroup.add(hand);

    const repeatArc = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.03, 6, 16, Math.PI * 1.15), arcMat);
    const arrowTip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 6), arcMat);
    arrowTip.position.set(-0.45, 0.02, 0);
    arrowTip.rotation.z = Math.PI;

    const orbitGroup = new THREE.Group();
    orbitGroup.add(repeatArc, arrowTip);

    g.add(outerRing, innerDiscFront, innerDiscBack, handGroup, orbitGroup);
    return {
      group: g,
      animate(t) {
        handGroup.rotation.z = -t * 1.1;
        orbitGroup.rotation.z = Math.sin(t * 1.2) * 0.25;
        g.rotation.y = Math.sin(t * 0.5) * 0.5;
      }
    };
  },

  impeachment_list(accent) {
    const g = new THREE.Group();
    const boardMat = stdMat('#334155', '#1e293b', 0.06, 0.58, 0.1);
    const frameMat = stdMat('#94a3b8', '#64748b', 0.08, 0.48, 0.14);
    const sealMat = stdMat('#dc2626', '#b91c1c', 0.18, 0.45, 0.08);
    const barMat = stdMat('#e2e8f0', accent, 0.08, 0.55, 0.06);

    const board = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.08), boardMat);
    const header = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.11), frameMat);
    header.position.y = 0.34;
    g.add(board, header);

    // 5 segel merah pelanggaran hukum di Pasal 7A
    const seals = [];
    for (let i = 0; i < 5; i++) {
      const y = 0.18 - i * 0.115;
      const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.11, 8), sealMat);
      seal.rotation.x = Math.PI / 2;
      seal.position.set(-0.16, y, 0);
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.1), barMat);
      line.position.set(0.07, y, 0);
      seals.push(seal);
      g.add(seal, line);
    }

    return {
      group: g,
      animate(t) {
        seals.forEach((s, i) => {
          const scale = 1 + Math.sin(t * 3 - i * 0.6) * 0.1;
          s.scale.set(scale, 1, scale);
        });
        g.rotation.y = Math.sin(t * 0.55) * 0.55;
      }
    };
  },

  three_stage_relay(accent) {
    const g = new THREE.Group();
    const railMat = stdMat('#d97706', accent, 0.14, 0.45, 0.18);
    const dprMat = stdMat('#0284c7', '#0369a1', 0.12, 0.48, 0.12);
    const mkMat = stdMat('#ca8a04', '#a16207', 0.14, 0.46, 0.14);
    const mprMat = stdMat('#059669', '#047857', 0.12, 0.48, 0.12);
    const orbMat = stdMat('#fde047', '#f59e0b', 0.4, 0.35, 0.08);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.12), railMat);
    rail.position.y = -0.22;

    // Pos 1: DPR, Pos 2: MK (lebih tinggi), Pos 3: MPR
    const posDpr = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.3, 0.18), dprMat);
    posDpr.position.set(-0.32, -0.05, 0);

    const posMk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.44, 6), mkMat);
    posMk.position.set(0, 0.02, 0);

    const posMpr = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.36, 0.2), mprMat);
    posMpr.position.set(0.32, -0.02, 0);

    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), orbMat);
    orb.position.set(-0.32, 0.32, 0);

    g.add(rail, posDpr, posMk, posMpr, orb);
    return {
      group: g,
      animate(t) {
        const phase = (t * 0.55) % 1;
        orb.position.x = -0.32 + phase * 0.64;
        orb.position.y = 0.26 + Math.sin(phase * Math.PI) * 0.16;
        orb.rotation.y = t * 2.5;
        g.rotation.y = Math.sin(t * 0.45) * 0.45;
      }
    };
  },

  dpr_shield(accent) {
    const g = new THREE.Group();
    const chamberMat = stdMat('#0d9488', '#0f766e', 0.1, 0.52, 0.1);
    const seatMat = stdMat('#e2e8f0', '#cbd5e1', 0.06, 0.58, 0.06);
    const shieldMat = stdMat('#1d4ed8', '#1e40af', 0.14, 0.46, 0.14);
    const rimMat = stdMat('#f59e0b', accent, 0.18, 0.44, 0.18);

    // Miniatur ruang sidang DPR di belakang
    const chamber = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.12, 10, 1, false, 0, Math.PI), chamberMat);
    chamber.position.set(0, -0.24, -0.06);
    chamber.rotation.y = Math.PI;
    const podium = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.16), seatMat);
    podium.position.set(0, -0.14, -0.14);

    // Perisai pelindung di depan
    const shieldGroup = new THREE.Group();
    shieldGroup.position.set(0, 0.08, 0.14);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.08, 5), shieldMat);
    shield.rotation.x = Math.PI / 2;
    const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.1, 5), rimMat);
    emblem.rotation.x = Math.PI / 2;
    shieldGroup.add(shield, emblem);

    g.add(chamber, podium, shieldGroup);
    return {
      group: g,
      animate(t) {
        shieldGroup.position.y = 0.08 + Math.sin(t * 2.2) * 0.04;
        g.rotation.y = Math.sin(t * 0.5) * 0.55;
      }
    };
  },

  triumvirate_chairs(accent) {
    const g = new THREE.Group();
    const centerMat = stdMat('#d97706', accent, 0.14, 0.45, 0.18);
    const mColors = ['#0284c7', '#dc2626', '#15803d']; // Menlu, Mendagri, Menhan

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 0.08, 9), stdMat('#475569'));
    base.position.y = -0.32;
    const centerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.28, 6), centerMat);
    centerPost.position.y = -0.14;
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), centerMat);
    crest.position.y = 0.14;
    g.add(base, centerPost, crest);

    const orbit = new THREE.Group();
    mColors.forEach((col, i) => {
      const ang = (i * Math.PI * 2) / 3;
      const mat = stdMat(col, col, 0.12, 0.5, 0.12);
      const chair = new THREE.Group();
      chair.position.set(Math.cos(ang) * 0.28, -0.14, Math.sin(ang) * 0.28);
      chair.rotation.y = -ang + Math.PI / 2;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.14), mat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.24, 0.05), mat);
      back.position.set(0, 0.12, -0.05);
      chair.add(seat, back);
      orbit.add(chair);
    });
    g.add(orbit);

    return {
      group: g,
      animate(t) {
        orbit.rotation.y = t * 0.65;
        crest.position.y = 0.14 + Math.sin(t * 2.4) * 0.04;
        crest.rotation.y = -t * 1.2;
      }
    };
  },

  oath_pedestal(accent) {
    const g = new THREE.Group();
    const standMat = stdMat('#475569', '#334155', 0.06, 0.56, 0.1);
    const goldMat = stdMat('#d97706', accent, 0.16, 0.45, 0.18);
    const coverMat = stdMat('#991b1b', '#7f1d1d', 0.12, 0.5, 0.1);
    const pageMat = stdMat('#fef3c7', '#fde68a', 0.1, 0.6, 0.05);

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.34, 8), standMat);
    plinth.position.y = -0.22;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.4), goldMat);
    tray.position.y = -0.03;
    tray.rotation.x = 0.22;

    const book = new THREE.Group();
    book.position.y = 0.03;
    book.rotation.x = 0.22;
    const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.05, 0.34), pageMat);
    leftPage.position.x = -0.12;
    leftPage.rotation.z = -0.18;
    const rightPage = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.05, 0.34), pageMat);
    rightPage.position.x = 0.12;
    rightPage.rotation.z = 0.18;
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.36), coverMat);
    cover.position.y = -0.025;
    book.add(cover, leftPage, rightPage);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 6, 18), goldMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.28;

    g.add(plinth, tray, book, halo);
    return {
      group: g,
      animate(t) {
        halo.position.y = 0.28 + Math.sin(t * 2.2) * 0.05;
        halo.rotation.z = t * 1.1;
        g.rotation.y = Math.sin(t * 0.5) * 0.55;
      }
    };
  },

  tri_matra_emblem(accent) {
    const g = new THREE.Group();
    const axisMat = stdMat('#d97706', accent, 0.16, 0.45, 0.18);
    const armyMat = stdMat('#15803d', '#166534', 0.12, 0.5, 0.12);
    const navyMat = stdMat('#1d4ed8', '#1e40af', 0.12, 0.5, 0.12);
    const airMat = stdMat('#0284c7', '#0ea5e9', 0.14, 0.48, 0.12);

    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.68, 6), axisMat);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), axisMat);
    star.position.y = 0.36;

    const ring = new THREE.Group();
    const badges = [
      { mat: armyMat, geom: new THREE.BoxGeometry(0.2, 0.24, 0.08) },
      { mat: navyMat, geom: new THREE.CylinderGeometry(0.13, 0.13, 0.08, 8) },
      { mat: airMat, geom: new THREE.ConeGeometry(0.14, 0.26, 4) }
    ];
    badges.forEach((b, i) => {
      const ang = (i * Math.PI * 2) / 3;
      const m = new THREE.Mesh(b.geom, b.mat);
      m.position.set(Math.cos(ang) * 0.3, 0, Math.sin(ang) * 0.3);
      if (i === 1) m.rotation.x = Math.PI / 2;
      ring.add(m);
    });

    g.add(core, star, ring);
    return {
      group: g,
      animate(t) {
        ring.rotation.y = t * 0.9;
        star.rotation.y = -t * 1.5;
        star.position.y = 0.36 + Math.sin(t * 2.5) * 0.04;
      }
    };
  },

  war_peace_arch(accent) {
    const g = new THREE.Group();
    const archMat = stdMat('#1e40af', '#1d4ed8', 0.1, 0.5, 0.12);
    const trimMat = stdMat('#d97706', accent, 0.14, 0.45, 0.18);
    const cannonMat = stdMat('#475569', '#334155', 0.08, 0.52, 0.16);
    const leafMat = stdMat('#10b981', '#059669', 0.14, 0.48, 0.08);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 0.36), archMat);
    base.position.y = -0.34;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 8, 16, Math.PI), trimMat);
    arch.position.y = -0.02;

    // Sisi kiri: meriam kecil (perang)
    const cannon = new THREE.Group();
    cannon.position.set(-0.2, -0.22, 0);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 8), trimMat);
    wheel.rotation.x = Math.PI / 2;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.28, 8), cannonMat);
    barrel.rotation.z = -1.1;
    barrel.position.set(0.02, 0.08, 0);
    cannon.add(wheel, barrel);

    // Sisi kanan: ranting damai hijau
    const branch = new THREE.Group();
    branch.position.set(0.2, -0.2, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.3, 6), trimMat);
    stem.rotation.z = -0.25;
    const leaf1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), leafMat);
    leaf1.scale.set(1.3, 0.6, 0.5);
    leaf1.position.set(0.07, 0.08, 0);
    const leaf2 = leaf1.clone();
    leaf2.position.set(-0.04, 0.02, 0);
    branch.add(stem, leaf1, leaf2);

    g.add(base, arch, cannon, branch);
    return {
      group: g,
      animate(t) {
        branch.rotation.z = Math.sin(t * 2.2) * 0.12;
        g.rotation.y = Math.sin(t * 0.5) * 0.55;
      }
    };
  },

  danger_beacon(accent) {
    const g = new THREE.Group();
    const towerMat = stdMat('#475569', '#334155', 0.06, 0.56, 0.12);
    const stripeMat = stdMat('#f59e0b', accent, 0.16, 0.45, 0.14);
    const sirenMat = stdMat('#ef4444', '#dc2626', 0.4, 0.38, 0.1);
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#fb923c',
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.12, 8), towerMat);
    plinth.position.y = -0.34;
    const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.34, 8), stripeMat);
    mid.position.y = -0.11;
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.08, 8), towerMat);
    deck.position.y = 0.09;

    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 8), sirenMat);
    lamp.position.y = 0.22;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.08, 8), towerMat);
    cap.position.y = 0.34;

    const beamPivot = new THREE.Group();
    beamPivot.position.y = 0.22;
    const beam1 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 8, 1, true), beamMat);
    beam1.rotation.z = Math.PI / 2;
    beam1.position.x = 0.24;
    beam1.material.side = THREE.DoubleSide;
    const beam2 = beam1.clone();
    beam2.rotation.z = -Math.PI / 2;
    beam2.position.x = -0.24;
    beamPivot.add(beam1, beam2);

    g.add(plinth, mid, deck, lamp, cap, beamPivot);
    return {
      group: g,
      animate(t) {
        beamPivot.rotation.y = t * 3.8;
        sirenMat.emissiveIntensity = 0.3 + Math.abs(Math.sin(t * 4)) * 0.45;
      }
    };
  },

  diplomat_globe(accent) {
    const g = new THREE.Group();
    const oceanMat = stdMat('#0284c7', '#0369a1', 0.1, 0.48, 0.12);
    const landMat = stdMat('#10b981', '#059669', 0.12, 0.52, 0.08);
    const ringMat = stdMat('#d97706', accent, 0.14, 0.45, 0.18);
    const pinAMat = stdMat('#dc2626', '#b91c1c', 0.18, 0.45, 0.08);
    const pinBMat = stdMat('#f59e0b', '#d97706', 0.18, 0.45, 0.08);

    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.1, 8), ringMat);
    stand.position.y = -0.36;
    const tiltRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 6, 18), ringMat);
    tiltRing.rotation.z = 0.35;

    const globeGroup = new THREE.Group();
    const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), oceanMat);
    const land1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.1), landMat);
    land1.position.set(0.12, 0.08, 0.22);
    const land2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.1), landMat);
    land2.position.set(-0.14, -0.06, -0.2);

    // Dua pin bendera Duta & Konsul
    const pin1Pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 6), ringMat);
    pin1Pole.position.set(0.32, 0.14, 0);
    pin1Pole.rotation.z = -0.9;
    const flag1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), pinAMat);
    flag1.position.set(0.4, 0.2, 0);

    const pin2Pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 6), ringMat);
    pin2Pole.position.set(-0.32, -0.08, 0);
    pin2Pole.rotation.z = 1.2;
    const flag2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), pinBMat);
    flag2.position.set(-0.4, -0.1, 0);

    globeGroup.add(sphere, land1, land2, pin1Pole, flag1, pin2Pole, flag2);
    g.add(stand, tiltRing, globeGroup);
    return {
      group: g,
      animate(t) {
        globeGroup.rotation.y = t * 0.75;
      }
    };
  },

  twin_pardon_doors(accent) {
    const g = new THREE.Group();
    const plinthMat = stdMat('#475569', '#334155', 0.06, 0.56, 0.1);
    const leftFrameMat = stdMat('#1d4ed8', '#1e40af', 0.12, 0.48, 0.12);
    const leftDoorMat = stdMat('#f59e0b', accent, 0.14, 0.45, 0.16);
    const rightFrameMat = stdMat('#059669', '#047857', 0.12, 0.48, 0.12);
    const rightDoorMat = stdMat('#e11d48', '#be123c', 0.14, 0.46, 0.12);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.36), plinthMat);
    base.position.y = -0.34;

    // Pintu kiri: Grasi & Rehabilitasi (MA)
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.62, 0.1), leftFrameMat);
    frameL.position.set(-0.23, 0, -0.04);
    const hingeL = new THREE.Group();
    hingeL.position.set(-0.37, 0, 0.02);
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.52, 0.04), leftDoorMat);
    doorL.position.x = 0.14;
    hingeL.add(doorL);

    // Pintu kanan: Amnesti & Abolisi (DPR)
    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.62, 0.1), rightFrameMat);
    frameR.position.set(0.23, 0, -0.04);
    const hingeR = new THREE.Group();
    hingeR.position.set(0.09, 0, 0.02);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.52, 0.04), rightDoorMat);
    doorR.position.x = 0.14;
    hingeR.add(doorR);

    g.add(base, frameL, hingeL, frameR, hingeR);
    return {
      group: g,
      animate(t) {
        hingeL.rotation.y = -0.25 - Math.max(0, Math.sin(t * 1.8)) * 0.45;
        hingeR.rotation.y = -0.25 - Math.max(0, -Math.sin(t * 1.8)) * 0.45;
        g.rotation.y = Math.sin(t * 0.45) * 0.4;
      }
    };
  },

  honor_medals(accent) {
    const g = new THREE.Group();
    const ribbonRedMat = stdMat('#dc2626', '#b91c1c', 0.12, 0.5, 0.08);
    const ribbonWhiteMat = stdMat('#e2e8f0', '#cbd5e1', 0.08, 0.55, 0.06);
    const goldMat = stdMat('#f59e0b', accent, 0.18, 0.42, 0.18);
    const gemMat = stdMat('#0284c7', '#0369a1', 0.2, 0.38, 0.14);

    // Pita penghormatan atas
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.08), goldMat);
    clasp.position.y = 0.36;
    const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.05), ribbonRedMat);
    ribL.position.set(-0.07, 0.22, 0);
    const ribR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.05), ribbonWhiteMat);
    ribR.position.set(0.07, 0.22, 0);

    // Bintang jasa bersudut (2 oktahedron bersilang + permata tengah)
    const medalGroup = new THREE.Group();
    medalGroup.position.y = -0.06;
    const star1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldMat);
    star1.scale.set(1, 1, 0.35);
    const star2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldMat);
    star2.rotation.z = Math.PI / 4;
    star2.scale.set(1, 1, 0.35);
    const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), gemMat);
    centerGem.scale.set(1, 1, 0.6);
    medalGroup.add(star1, star2, centerGem);

    g.add(clasp, ribL, ribR, medalGroup);
    return {
      group: g,
      animate(t) {
        g.rotation.y = t * 0.7;
        medalGroup.position.y = -0.06 + Math.sin(t * 2.2) * 0.035;
      }
    };
  },

  advisory_roundtable(accent) {
    const g = new THREE.Group();
    const woodMat = stdMat('#78350f', '#451a03', 0.08, 0.56, 0.1);
    const brassMat = stdMat('#ca8a04', accent, 0.14, 0.45, 0.18);
    const chairMat = stdMat('#0284c7', '#0369a1', 0.12, 0.5, 0.1);
    const crestMat = stdMat('#10b981', '#059669', 0.2, 0.42, 0.12);

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.28, 8), woodMat);
    pedestal.position.y = -0.22;
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 12), woodMat);
    table.position.y = -0.06;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 6, 18), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.05;
    const centerCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), crestMat);
    centerCrest.position.y = 0.12;

    const chairsGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6;
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.1), chairMat);
      chair.position.set(Math.cos(ang) * 0.42, -0.14, Math.sin(ang) * 0.42);
      chair.rotation.y = -ang;
      chairsGroup.add(chair);
    }

    g.add(pedestal, table, rim, centerCrest, chairsGroup);
    return {
      group: g,
      animate(t) {
        chairsGroup.rotation.y = t * 0.45;
        centerCrest.position.y = 0.12 + Math.sin(t * 2.4) * 0.04;
        centerCrest.rotation.y = -t * 1.4;
      }
    };
  },

  sealed_dpa_monument(accent) {
    const g = new THREE.Group();
    const stoneMat = stdMat('#475569', '#1e293b', 0.06, 0.62, 0.08);
    const chipMat = stdMat('#64748b', '#334155', 0.05, 0.58, 0.1);
    const redSealMat = stdMat('#dc2626', '#ef4444', 0.18, 0.48, 0.14);
    const goldMat = stdMat('#d97706', accent, 0.14, 0.45, 0.16);

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.12, 8), stoneMat);
    plinth.position.y = -0.32;
    const brokenShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.34, 6), chipMat);
    brokenShaft.position.y = -0.1;
    brokenShaft.rotation.z = 0.04;

    const sealGroup = new THREE.Group();
    sealGroup.position.y = 0.22;
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.08), redSealMat);
    bar1.rotation.z = Math.PI / 4;
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.08), redSealMat);
    bar2.rotation.z = -Math.PI / 4;
    const sealRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 18), goldMat);
    sealGroup.add(bar1, bar2, sealRing);

    g.add(plinth, brokenShaft, sealGroup);
    return {
      group: g,
      animate(t) {
        sealGroup.position.y = 0.22 + Math.sin(t * 2) * 0.05;
        sealGroup.rotation.y = t * 0.65;
      }
    };
  },

  cabinet_briefcases(accent) {
    const g = new THREE.Group();
    const woodMat = stdMat('#78350f', '#451a03', 0.08, 0.58, 0.1);
    const goldMat = stdMat('#f59e0b', accent, 0.12, 0.46, 0.18);
    const colors = ['#1e3a8a', '#047857', '#991b1b'];

    const centerDesk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.22, 8), woodMat);
    centerDesk.position.y = -0.18;
    const deskTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 10), goldMat);
    deskTop.position.y = -0.05;

    const orbit = new THREE.Group();
    orbit.position.y = 0.14;
    colors.forEach((col, i) => {
      const ang = (i * Math.PI * 2) / 3;
      const bag = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.16, 0.08),
        stdMat(col, col, 0.1, 0.5, 0.12)
      );
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 6, 10, Math.PI), goldMat);
      handle.position.y = 0.08;
      bag.add(body, handle);
      bag.position.set(Math.cos(ang) * 0.36, Math.sin(i * 1.8) * 0.04, Math.sin(ang) * 0.36);
      bag.rotation.y = -ang + Math.PI / 2;
      orbit.add(bag);
    });

    g.add(centerDesk, deskTop, orbit);
    return {
      group: g,
      animate(t) {
        orbit.rotation.y = t * 0.75;
        orbit.position.y = 0.14 + Math.sin(t * 2.1) * 0.04;
      }
    };
  },

  regional_blocks(accent) {
    const g = new THREE.Group();
    const provMat = stdMat('#3f6212', '#1a2e05', 0.08, 0.58, 0.08);
    const regencyMat = stdMat('#c2410c', accent, 0.12, 0.5, 0.12);
    const cityMat = stdMat('#0284c7', '#0369a1', 0.12, 0.48, 0.14);
    const linkMat = stdMat('#eab308', accent, 0.14, 0.45, 0.16);

    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.1, 0.54), provMat);
    basePlate.position.y = -0.26;

    const leftRegency = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), regencyMat);
    leftRegency.position.set(-0.24, -0.06, 0);
    const rightCity = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.24), cityMat);
    rightCity.position.set(0.24, -0.02, 0);

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.12), linkMat);
    bridge.position.y = 0.1;

    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), linkMat);
    crest.position.y = 0.32;

    g.add(basePlate, leftRegency, rightCity, bridge, crest);
    return {
      group: g,
      animate(t) {
        g.rotation.y = Math.sin(t * 0.7) * 0.35;
        crest.rotation.y = t * 1.4;
        crest.position.y = 0.32 + Math.sin(t * 2.4) * 0.05;
      }
    };
  },

  fiscal_bridge(accent) {
    const g = new THREE.Group();
    const centerMat = stdMat('#1e3a8a', '#1d4ed8', 0.1, 0.52, 0.14);
    const regionMat = stdMat('#3f6212', '#1a2e05', 0.1, 0.54, 0.1);
    const beamMat = stdMat('#d97706', accent, 0.14, 0.46, 0.18);
    const blockMat = stdMat('#f59e0b', accent, 0.16, 0.46, 0.16);

    const centerPillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.18), centerMat);
    centerPillar.position.set(-0.28, -0.1, 0);
    const regionPillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.18), regionMat);
    regionPillar.position.set(0.28, -0.1, 0);

    const rocker = new THREE.Group();
    rocker.position.y = 0.16;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 0.14), beamMat);
    const leftWeight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.14), blockMat);
    leftWeight.position.set(-0.32, 0.11, 0);
    const rightWeight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.14), blockMat);
    rightWeight.position.set(0.32, 0.11, 0);
    rocker.add(beam, leftWeight, rightWeight);

    g.add(centerPillar, regionPillar, rocker);
    return {
      group: g,
      animate(t) {
        rocker.rotation.z = Math.sin(t * 1.8) * 0.12;
        g.rotation.y = t * 0.4;
      }
    };
  },

  customary_arch(accent) {
    const g = new THREE.Group();
    const woodMat = stdMat('#78350f', '#451a03', 0.08, 0.58, 0.08);
    const roofMat = stdMat('#c2410c', accent, 0.12, 0.5, 0.12);
    const gemMat = stdMat('#10b981', '#059669', 0.22, 0.45, 0.16);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.1, 0.42), woodMat);
    base.position.y = -0.3;

    const leftCol = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.5, 6), woodMat);
    const rightCol = leftCol.clone();
    leftCol.position.set(-0.26, -0.02, 0);
    rightCol.position.set(0.26, -0.02, 0);

    const roofLeft = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), roofMat);
    roofLeft.position.set(-0.2, 0.28, 0);
    roofLeft.rotation.z = 0.35;
    const roofRight = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), roofMat);
    roofRight.position.set(0.2, 0.28, 0);
    roofRight.rotation.z = -0.35;

    const heritageCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), gemMat);
    heritageCore.position.y = 0.02;

    g.add(base, leftCol, rightCol, roofLeft, roofRight, heritageCore);
    return {
      group: g,
      animate(t) {
        heritageCore.rotation.y = t * 1.5;
        heritageCore.position.y = 0.02 + Math.sin(t * 2.2) * 0.05;
      }
    };
  },

  dpr_hemicycle(accent) {
    const g = new THREE.Group();
    const indigoMat = stdMat('#312e81', '#1e1b4b', 0.08, 0.54, 0.12);
    const seatMat = stdMat('#4f46e5', '#3730a3', 0.12, 0.48, 0.12);
    const goldMat = stdMat('#ca8a04', accent, 0.16, 0.46, 0.18);

    const arcGroup = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI * 0.78 + (i * Math.PI * 0.56) / 6;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.12), seatMat);
      seat.position.set(Math.cos(ang) * 0.38, -0.14, Math.sin(ang) * 0.38);
      seat.rotation.y = -ang;
      arcGroup.add(seat);
    }

    const floorArc = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.08, 12), indigoMat);
    floorArc.position.y = -0.26;
    const rostrum = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.14), goldMat);
    rostrum.position.set(0, -0.1, 0.16);
    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), goldMat);
    emblem.position.set(0, 0.18, 0.16);

    g.add(floorArc, arcGroup, rostrum, emblem);
    return {
      group: g,
      animate(t) {
        g.rotation.y = Math.sin(t * 0.6) * 0.4;
        emblem.position.y = 0.18 + Math.sin(t * 2.5) * 0.04;
        emblem.rotation.y = t * 1.4;
      }
    };
  },

  law_assembly_belt(accent) {
    const g = new THREE.Group();
    const indigoMat = stdMat('#312e81', '#1e1b4b', 0.08, 0.52, 0.12);
    const goldMat = stdMat('#ca8a04', accent, 0.14, 0.46, 0.18);
    const scrollMat = stdMat('#f8fafc', '#cbd5e1', 0.08, 0.46, 0.08);
    const clockMat = new THREE.MeshStandardMaterial({
      map: createNumeralTexture('30', '#ffffff', '#1d4ed8'),
      roughness: 0.45,
      metalness: 0.08
    });

    const track = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.07, 0.24), indigoMat);
    track.position.y = -0.22;

    const gate = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 16, Math.PI), goldMat);
    gate.position.y = -0.12;

    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.28, 10), scrollMat);
    scroll.rotation.x = Math.PI / 2;
    scroll.position.y = -0.11;

    const badge30 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 18), clockMat);
    badge30.rotation.x = Math.PI / 2;
    badge30.position.y = 0.24;

    g.add(track, gate, scroll, badge30);
    return {
      group: g,
      animate(t) {
        scroll.position.x = Math.sin(t * 1.4) * 0.26;
        badge30.rotation.y = Math.sin(t * 0.9) * 0.35;
      }
    };
  },

  three_function_prism(accent) {
    const g = new THREE.Group();
    const prism = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.46, 3),
      stdMat('#4338ca', accent, 0.14, 0.48, 0.16)
    );
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.05, 3),
      stdMat('#eab308', '#ca8a04', 0.15, 0.46, 0.18)
    );
    cap.position.y = 0.24;
    const prismGroup = new THREE.Group();
    prismGroup.add(prism, cap);

    const orbit = new THREE.Group();
    const crystalColors = ['#10b981', '#f59e0b', '#e11d48'];
    crystalColors.forEach((col, i) => {
      const ang = (i * Math.PI * 2) / 3;
      const crys = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.09, 0),
        stdMat(col, col, 0.2, 0.45, 0.14)
      );
      crys.position.set(Math.cos(ang) * 0.4, 0, Math.sin(ang) * 0.4);
      orbit.add(crys);
    });

    g.add(prismGroup, orbit);
    return {
      group: g,
      animate(t) {
        prismGroup.rotation.y = t * 0.6;
        orbit.rotation.y = -t * 1.1;
        orbit.position.y = Math.sin(t * 2) * 0.05;
      }
    };
  },

  bill_proposal_scroll(accent) {
    const g = new THREE.Group();
    const baseMat = stdMat('#312e81', '#1e1b4b', 0.08, 0.56, 0.12);
    const paperMat = stdMat('#f8fafc', '#e2e8f0', 0.08, 0.48, 0.08);
    const ribbonMat = stdMat('#e11d48', '#be123c', 0.16, 0.46, 0.14);
    const goldMat = stdMat('#ca8a04', accent, 0.16, 0.45, 0.18);

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.14, 8), baseMat);
    pad.position.y = -0.28;

    const scrollGroup = new THREE.Group();
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.52, 12), paperMat);
    const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.09, 12), ribbonMat);
    const finialTop = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), goldMat);
    finialTop.position.y = 0.28;
    const finialBot = finialTop.clone();
    finialBot.position.y = -0.28;
    scrollGroup.add(roll, tie, finialTop, finialBot);
    scrollGroup.rotation.z = -0.18;
    scrollGroup.position.y = 0.08;

    g.add(pad, scrollGroup);
    return {
      group: g,
      animate(t) {
        scrollGroup.position.y = 0.08 + Math.sin(t * 2.2) * 0.06;
        scrollGroup.rotation.y = t * 0.9;
      }
    };
  },

  emergency_decree_siren(accent) {
    const g = new THREE.Group();
    const baseMat = stdMat('#334155', '#1e293b', 0.08, 0.56, 0.14);
    const sirenMat = stdMat('#ef4444', '#dc2626', 0.36, 0.45, 0.12);
    const paperMat = stdMat('#fef3c7', accent, 0.12, 0.48, 0.08);
    const gavelMat = stdMat('#78350f', '#451a03', 0.08, 0.56, 0.1);

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.1, 8), baseMat);
    pad.position.y = -0.28;

    const sirenBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 10), sirenMat);
    sirenBeacon.position.set(-0.18, -0.12, 0);

    const decree = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.05), paperMat);
    decree.position.set(0.18, -0.02, 0);
    decree.rotation.z = -0.12;

    const gavelGroup = new THREE.Group();
    gavelGroup.position.set(0, 0.28, 0);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.22, 8), gavelMat);
    head.rotation.z = Math.PI / 2;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 6), gavelMat);
    handle.position.set(0.12, -0.1, 0);
    handle.rotation.z = 0.45;
    gavelGroup.add(head, handle);

    g.add(pad, sirenBeacon, decree, gavelGroup);
    return {
      group: g,
      animate(t) {
        sirenMat.emissiveIntensity = 0.3 + Math.sin(t * 5) * 0.22;
        gavelGroup.rotation.z = Math.sin(t * 2.5) * 0.22;
        g.rotation.y = Math.sin(t * 0.6) * 0.3;
      }
    };
  },

  law_blueprint_gear(accent) {
    const g = new THREE.Group();
    const pageMat = stdMat('#eff6ff', '#bfdbfe', 0.08, 0.5, 0.08);
    const gearGold = stdMat('#ca8a04', accent, 0.14, 0.46, 0.18);
    const gearIndigo = stdMat('#312e81', '#4338ca', 0.12, 0.5, 0.16);

    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.05, 0.48), pageMat);
    sheet.position.y = -0.22;

    function buildGear(radius, teeth, mat) {
      const gg = new THREE.Group();
      const core = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.07, 12), mat);
      core.rotation.x = Math.PI / 2;
      gg.add(core);
      for (let i = 0; i < teeth; i++) {
        const ang = (i * Math.PI * 2) / teeth;
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.07), mat);
        tooth.position.set(Math.cos(ang) * (radius + 0.025), Math.sin(ang) * (radius + 0.025), 0);
        tooth.rotation.z = ang;
        gg.add(tooth);
      }
      return gg;
    }

    const gear1 = buildGear(0.17, 8, gearGold);
    gear1.position.set(-0.17, 0.08, 0);
    const gear2 = buildGear(0.13, 6, gearIndigo);
    gear2.position.set(0.17, 0.02, 0);

    g.add(sheet, gear1, gear2);
    return {
      group: g,
      animate(t) {
        gear1.rotation.z = t * 1.1;
        gear2.rotation.z = -t * 1.45 + 0.3;
        g.rotation.y = Math.sin(t * 0.55) * 0.35;
      }
    };
  },

  recall_chair(accent) {
    const g = new THREE.Group();
    const chairMat = stdMat('#4338ca', '#312e81', 0.1, 0.54, 0.12);
    const redMat = stdMat('#e11d48', '#be123c', 0.2, 0.46, 0.14);
    const goldMat = stdMat('#ca8a04', accent, 0.14, 0.46, 0.18);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.3), chairMat);
    seat.position.y = -0.12;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.06), chairMat);
    back.position.set(0, 0.05, -0.12);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.18, 8), goldMat);
    leg.position.y = -0.24;

    const markGroup = new THREE.Group();
    markGroup.position.y = 0.28;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 18), redMat);
    const slash = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.045), redMat);
    slash.rotation.z = Math.PI / 4;
    markGroup.add(ring, slash);

    g.add(seat, back, leg, markGroup);
    return {
      group: g,
      animate(t) {
        markGroup.position.y = 0.28 + Math.sin(t * 2.2) * 0.05;
        markGroup.rotation.y = t * 0.9;
      }
    };
  },

  province_pillars_dpd(accent) {
    const g = new THREE.Group();
    const baseMat = stdMat('#785c64', '#5e474e', 0.08, 0.6, 0.08);
    const pillarMat = stdMat('#0284c7', accent, 0.12, 0.48, 0.14);
    const centerMat = stdMat('#f59e0b', '#d97706', 0.16, 0.45, 0.18);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.08, 12), baseMat);
    base.position.y = -0.28;

    const centerObelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.62, 6), centerMat);
    centerObelisk.position.y = 0.04;

    const ringGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.34, 8), pillarMat);
      col.position.set(Math.cos(ang) * 0.3, -0.07, Math.sin(ang) * 0.3);
      ringGroup.add(col);
    }

    g.add(base, centerObelisk, ringGroup);
    return {
      group: g,
      animate(t) {
        ringGroup.rotation.y = t * 0.55;
        centerObelisk.rotation.y = -t * 0.9;
      }
    };
  },

  regional_bill_bridge(accent) {
    const g = new THREE.Group();
    const archMat = stdMat('#881337', '#4c0519', 0.1, 0.54, 0.12);
    const billMat = stdMat('#fef3c7', '#fde68a', 0.1, 0.48, 0.08);
    const lensRingMat = stdMat('#0284c7', accent, 0.16, 0.45, 0.18);
    const lensGlassMat = stdMat('#bae6fd', '#7dd3fc', 0.25, 0.45, 0.08);

    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 8, 18, Math.PI), archMat);
    arch.position.y = -0.22;

    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.06), billMat);
    bill.position.y = -0.04;
    bill.rotation.x = -0.2;

    const loupeGroup = new THREE.Group();
    loupeGroup.position.set(0.12, 0.24, 0.06);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 8, 18), lensRingMat);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 16), lensGlassMat);
    glass.rotation.x = Math.PI / 2;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 6), lensRingMat);
    handle.position.set(0.16, -0.16, 0);
    handle.rotation.z = Math.PI / 4;
    loupeGroup.add(ring, glass, handle);

    g.add(arch, bill, loupeGroup);
    return {
      group: g,
      animate(t) {
        loupeGroup.position.x = Math.sin(t * 1.4) * 0.18;
        loupeGroup.position.y = 0.24 + Math.cos(t * 2) * 0.04;
        g.rotation.y = Math.sin(t * 0.5) * 0.3;
      }
    };
  },

  luber_jurdil_urn(accent) {
    const g = new THREE.Group();
    const boxMat = stdMat('#f8fafc', '#e2e8f0', 0.08, 0.48, 0.08);
    const slotMat = stdMat('#0284c7', accent, 0.14, 0.46, 0.14);
    const kpuMat = stdMat('#881337', '#4c0519', 0.1, 0.54, 0.12);

    const urn = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.32), boxMat);
    urn.position.set(-0.1, -0.1, 0);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.06), slotMat);
    slot.position.set(-0.1, 0.08, 0);

    const kpuTower = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.48, 8), kpuMat);
    kpuTower.position.set(0.26, -0.02, 0);
    const kpuCap = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), stdMat('#f59e0b', accent, 0.18, 0.45, 0.18));
    kpuCap.position.set(0.26, 0.3, 0);

    const gemsOrbit = new THREE.Group();
    gemsOrbit.position.set(-0.1, 0.24, 0);
    const gemColors = ['#ef4444', '#f59e0b', '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6'];
    gemColors.forEach((col, i) => {
      const ang = (i * Math.PI * 2) / 6;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), stdMat(col, col, 0.2, 0.45, 0.14));
      gem.position.set(Math.cos(ang) * 0.26, 0, Math.sin(ang) * 0.26);
      gemsOrbit.add(gem);
    });

    g.add(urn, slot, kpuTower, kpuCap, gemsOrbit);
    return {
      group: g,
      animate(t) {
        gemsOrbit.rotation.y = t * 1.1;
        gemsOrbit.position.y = 0.24 + Math.sin(t * 2.2) * 0.04;
        kpuCap.rotation.y = -t * 1.4;
      }
    };
  },

  apbn_ledger_wheel(accent) {
    const g = new THREE.Group();
    const wheelMat = stdMat('#064e3b', '#022c22', 0.08, 0.56, 0.14);
    const goldMat = stdMat('#d97706', accent, 0.14, 0.46, 0.18);
    const pageMat = stdMat('#f8fafc', '#e2e8f0', 0.08, 0.48, 0.08);
    const barColors = ['#10b981', '#f59e0b', '#0284c7'];

    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 18), wheelMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.y = -0.22;

    const bookLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.34), pageMat);
    bookLeft.position.set(-0.12, -0.06, 0);
    bookLeft.rotation.z = 0.18;
    const bookRight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.34), pageMat);
    bookRight.position.set(0.12, -0.06, 0);
    bookRight.rotation.z = -0.18;

    const barsGroup = new THREE.Group();
    barColors.forEach((col, i) => {
      const h = 0.18 + i * 0.09;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, h, 0.09),
        stdMat(col, col, 0.15, 0.48, 0.12)
      );
      bar.position.set(-0.14 + i * 0.14, h / 2 + 0.02, 0);
      barsGroup.add(bar);
    });

    const ringPin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8), goldMat);
    ringPin.position.y = -0.12;

    g.add(wheel, ringPin, bookLeft, bookRight, barsGroup);
    return {
      group: g,
      animate(t) {
        wheel.rotation.z = t * 0.7;
        barsGroup.position.y = Math.sin(t * 2.1) * 0.04;
        g.rotation.y = Math.sin(t * 0.5) * 0.3;
      }
    };
  },

  tax_vault_seal(accent) {
    const g = new THREE.Group();
    const steelMat = stdMat('#334155', '#1e293b', 0.08, 0.54, 0.16);
    const greenMat = stdMat('#065f46', '#064e3b', 0.1, 0.52, 0.12);
    const goldMat = stdMat('#f59e0b', accent, 0.16, 0.45, 0.18);

    const vault = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.42), steelMat);
    vault.position.y = -0.14;
    const door = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 12), greenMat);
    door.rotation.x = Math.PI / 2;
    door.position.set(0, -0.14, 0.22);

    const sealRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.024, 6, 16), goldMat);
    sealRim.position.set(0, -0.14, 0.24);

    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.045, 16), goldMat);
    coin.rotation.x = Math.PI / 2;
    coin.position.y = 0.24;

    g.add(vault, door, sealRim, coin);
    return {
      group: g,
      animate(t) {
        coin.rotation.y = t * 1.8;
        coin.position.y = 0.24 + Math.sin(t * 2.5) * 0.06;
        sealRim.rotation.z = t * 0.6;
      }
    };
  },

  currency_coins(accent) {
    const g = new THREE.Group();
    const goldMat = stdMat('#f59e0b', accent, 0.16, 0.45, 0.18);
    const silverMat = stdMat('#cbd5e1', '#94a3b8', 0.1, 0.46, 0.18);
    const bronzeMat = stdMat('#b45309', '#78350f', 0.12, 0.5, 0.16);
    const noteMat = stdMat('#10b981', '#059669', 0.14, 0.48, 0.08);

    const noteBase = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.34), noteMat);
    noteBase.position.y = -0.24;

    const coinsGroup = new THREE.Group();
    [
      { x: -0.2, y: 0.04, r: 0.14, mat: bronzeMat },
      { x: 0, y: 0.14, r: 0.17, mat: goldMat },
      { x: 0.2, y: -0.02, r: 0.13, mat: silverMat }
    ].forEach(({ x, y, r, mat }) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 16), mat);
      c.rotation.x = Math.PI / 2;
      c.position.set(x, y, 0);
      coinsGroup.add(c);
    });

    g.add(noteBase, coinsGroup);
    return {
      group: g,
      animate(t) {
        coinsGroup.rotation.y = t * 0.85;
        coinsGroup.position.y = Math.sin(t * 2.2) * 0.05;
      }
    };
  },

  treasury_pillars(accent) {
    const g = new THREE.Group();
    const greenMat = stdMat('#064e3b', '#022c22', 0.08, 0.56, 0.12);
    const stoneMat = stdMat('#cbd5e1', '#94a3b8', 0.08, 0.54, 0.1);
    const goldMat = stdMat('#b45309', accent, 0.14, 0.46, 0.18);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.28), goldMat);
    chest.position.y = -0.1;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.08, 0.54), greenMat);
    base.position.y = -0.28;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.2, 4), greenMat);
    roof.position.y = 0.34;
    roof.rotation.y = Math.PI / 4;

    [
      [-0.28, -0.18], [0.28, -0.18],
      [-0.28, 0.18], [0.28, 0.18]
    ].forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.48, 8), stoneMat);
      pillar.position.set(px, 0, pz);
      g.add(pillar);
    });

    g.add(base, chest, roof);
    return {
      group: g,
      animate(t) {
        g.rotation.y = t * 0.45;
        chest.position.y = -0.06 + Math.sin(t * 2) * 0.03;
      }
    };
  },

  central_bank_dome(accent) {
    const g = new THREE.Group();
    const marbleMat = stdMat('#e2e8f0', '#cbd5e1', 0.08, 0.5, 0.1);
    const jadeMat = stdMat('#065f46', '#064e3b', 0.1, 0.54, 0.12);
    const goldMat = stdMat('#d97706', accent, 0.16, 0.45, 0.18);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.1, 10), jadeMat);
    base.position.y = -0.28;

    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.28, 8), marbleMat);
      col.position.set(Math.cos(ang) * 0.26, -0.09, Math.sin(ang) * 0.26);
      g.add(col);
    }

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.08, 12), marbleMat);
    drum.position.y = 0.08;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
    dome.position.y = 0.11;

    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.028, 8, 22), goldMat);
    orbitRing.rotation.x = 1.15;

    g.add(base, drum, dome, orbitRing);
    return {
      group: g,
      animate(t) {
        orbitRing.rotation.y = t * 1.1;
        orbitRing.rotation.z = t * 0.45;
      }
    };
  },

  bpk_audit_lens(accent) {
    const g = new THREE.Group();
    const docMat = stdMat('#f8fafc', '#cbd5e1', 0.08, 0.48, 0.08);
    const navyMat = stdMat('#1e3a8a', '#1e1b4b', 0.1, 0.54, 0.12);
    const orangeMat = stdMat('#d97706', accent, 0.16, 0.46, 0.18);
    const glassMat = stdMat('#bae6fd', '#38bdf8', 0.24, 0.45, 0.08);

    const ledger = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.44), docMat);
    ledger.position.y = -0.22;

    const routeColors = ['#2563eb', '#059669', '#e11d48'];
    routeColors.forEach((col, i) => {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.07, 0.26),
        stdMat(col, col, 0.12, 0.5, 0.12)
      );
      bar.position.set(-0.2 + i * 0.2, -0.15, 0.14);
      g.add(bar);
    });

    const lensGroup = new THREE.Group();
    lensGroup.position.set(0, 0.18, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 18), orangeMat);
    rim.rotation.x = 0.35;
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 16), glassMat);
    glass.rotation.x = Math.PI / 2 + 0.35;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 8), navyMat);
    handle.position.set(0.2, -0.16, 0);
    handle.rotation.z = Math.PI / 4;
    lensGroup.add(rim, glass, handle);

    g.add(ledger, lensGroup);
    return {
      group: g,
      animate(t) {
        lensGroup.position.x = Math.sin(t * 1.5) * 0.18;
        lensGroup.position.y = 0.18 + Math.cos(t * 2.2) * 0.04;
      }
    };
  },

  bpk_selection_ring(accent) {
    const g = new THREE.Group();
    const navyMat = stdMat('#1e3a8a', '#1e1b4b', 0.1, 0.54, 0.14);
    const goldMat = stdMat('#d97706', accent, 0.16, 0.46, 0.18);
    const nodeMat = stdMat('#0284c7', '#0369a1', 0.14, 0.48, 0.14);

    const dais = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.44, 0.08, 12), navyMat);
    dais.position.y = -0.26;
    const chairCol = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.28, 8), goldMat);
    chairCol.position.y = -0.08;
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), goldMat);
    crown.position.y = 0.18;

    const ringGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.11), nodeMat);
      seat.position.set(Math.cos(ang) * 0.3, -0.13, Math.sin(ang) * 0.3);
      seat.rotation.y = -ang;
      ringGroup.add(seat);
    }

    g.add(dais, chairCol, crown, ringGroup);
    return {
      group: g,
      animate(t) {
        ringGroup.rotation.y = t * 0.55;
        crown.rotation.y = -t * 1.4;
        crown.position.y = 0.18 + Math.sin(t * 2.4) * 0.04;
      }
    };
  },

  bpk_province_map(accent) {
    const g = new THREE.Group();
    const baseMat = stdMat('#475569', '#334155', 0.08, 0.58, 0.1);
    const centerMat = stdMat('#d97706', accent, 0.16, 0.46, 0.18);
    const provMat = stdMat('#1e3a8a', '#2563eb', 0.14, 0.48, 0.14);

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 0.06, 12), baseMat);
    pad.position.y = -0.26;

    const hubTower = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.52, 8), centerMat);
    hubTower.position.y = 0.03;

    const spokesGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6;
      const node = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.1), provMat);
      node.position.set(Math.cos(ang) * 0.34, -0.15, Math.sin(ang) * 0.34);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.03), centerMat);
      rail.position.set(Math.cos(ang) * 0.17, -0.19, Math.sin(ang) * 0.17);
      rail.rotation.y = -ang;
      spokesGroup.add(node, rail);
    }

    g.add(pad, hubTower, spokesGroup);
    return {
      group: g,
      animate(t) {
        spokesGroup.rotation.y = t * 0.45;
        hubTower.rotation.y = -t * 0.9;
      }
    };
  },

  four_courts_scales(accent) {
    const g = new THREE.Group();
    const pillarColors = ['#2563eb', '#059669', '#b91c1c', '#d97706'];
    const goldMat = stdMat('#ca8a04', accent, 0.16, 0.45, 0.18);
    const mkMat = stdMat('#7f1d1d', '#991b1b', 0.14, 0.5, 0.14);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.5), stdMat('#475569', '#1e293b', 0.08, 0.56, 0.1));
    base.position.y = -0.28;

    pillarColors.forEach((col, i) => {
      const p = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.065, 0.32, 8),
        stdMat(col, col, 0.12, 0.5, 0.12)
      );
      p.position.set(-0.27 + i * 0.18, -0.08, -0.08);
      g.add(p);
    });

    const mkPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.36, 8), mkMat);
    mkPillar.position.set(0, -0.06, 0.14);

    const beamGroup = new THREE.Group();
    beamGroup.position.y = 0.24;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.05), goldMat);
    const panL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.04, 10), goldMat);
    panL.position.set(-0.24, -0.1, 0);
    const panR = panL.clone();
    panR.position.set(0.24, -0.1, 0);
    beamGroup.add(beam, panL, panR);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.36, 8), goldMat);
    mast.position.y = 0.08;

    g.add(base, mkPillar, mast, beamGroup);
    return {
      group: g,
      animate(t) {
        beamGroup.rotation.z = Math.sin(t * 1.6) * 0.12;
        g.rotation.y = Math.sin(t * 0.45) * 0.3;
      }
    };
  },

  ma_cassation_tower(accent) {
    const g = new THREE.Group();
    const stoneMat = stdMat('#7f1d1d', '#450a0a', 0.1, 0.54, 0.12);
    const goldMat = stdMat('#ca8a04', accent, 0.16, 0.45, 0.18);
    const docMat = stdMat('#f8fafc', '#cbd5e1', 0.08, 0.48, 0.08);

    const tier1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.46), stoneMat);
    tier1.position.y = -0.26;
    const tier2 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.32), stoneMat);
    tier2.position.y = -0.09;
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.24), goldMat);
    topCap.position.y = 0.09;

    const tabletL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.04), docMat);
    tabletL.position.set(-0.28, -0.08, 0.12);
    const tabletR = tabletL.clone();
    tabletR.position.set(0.28, -0.08, 0.12);

    const gavelGroup = new THREE.Group();
    gavelGroup.position.y = 0.3;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 8), goldMat);
    head.rotation.z = Math.PI / 2;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.26, 6), stoneMat);
    handle.position.set(0.12, -0.08, 0);
    handle.rotation.z = 0.45;
    gavelGroup.add(head, handle);

    g.add(tier1, tier2, topCap, tabletL, tabletR, gavelGroup);
    return {
      group: g,
      animate(t) {
        gavelGroup.rotation.z = Math.sin(t * 2.4) * 0.22;
        g.rotation.y = Math.sin(t * 0.5) * 0.28;
      }
    };
  },

  ky_ethics_shield(accent) {
    const g = new THREE.Group();
    const shieldMat = stdMat('#7f1d1d', '#450a0a', 0.12, 0.52, 0.14);
    const goldMat = stdMat('#ca8a04', accent, 0.16, 0.45, 0.18);
    const starMat = stdMat('#38bdf8', '#0284c7', 0.22, 0.45, 0.14);

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.18, 0.48, 6), shieldMat);
    body.scale.z = 0.36;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.032, 6, 12), goldMat);
    rim.scale.y = 1.15;

    const orbit = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), starMat);
      star.position.set(Math.cos(ang) * 0.36, Math.sin(ang * 2) * 0.08, Math.sin(ang) * 0.36);
      orbit.add(star);
    }

    g.add(body, rim, orbit);
    return {
      group: g,
      animate(t) {
        orbit.rotation.y = t * 1.1;
        body.rotation.y = Math.sin(t * 0.8) * 0.25;
        rim.rotation.y = body.rotation.y;
      }
    };
  },

  mk_nine_pillars(accent) {
    const g = new THREE.Group();
    const baseMat = stdMat('#57534e', '#292524', 0.08, 0.58, 0.1);
    const bookMat = stdMat('#f8fafc', '#cbd5e1', 0.1, 0.48, 0.08);
    const sealMat = stdMat('#ca8a04', accent, 0.2, 0.45, 0.18);
    const triadColors = ['#0284c7', '#4338ca', '#dc2626']; // 3 MA, 3 DPR, 3 Presiden

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 0.07, 9), baseMat);
    base.position.y = -0.28;

    const book = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.07), bookMat);
    book.position.y = -0.06;

    const seal = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), sealMat);
    seal.position.y = 0.24;

    const pillarsRing = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const ang = (i * Math.PI * 2) / 9;
      const col = triadColors[Math.floor(i / 3)];
      const p = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.048, 0.32, 6),
        stdMat(col, col, 0.12, 0.5, 0.14)
      );
      p.position.set(Math.cos(ang) * 0.34, -0.08, Math.sin(ang) * 0.34);
      pillarsRing.add(p);
    }

    g.add(base, book, seal, pillarsRing);
    return {
      group: g,
      animate(t) {
        pillarsRing.rotation.y = t * 0.45;
        seal.rotation.y = -t * 1.4;
        seal.position.y = 0.24 + Math.sin(t * 2.2) * 0.04;
      }
    };
  },

  judge_robe_badge(accent) {
    const g = new THREE.Group();
    const robeMat = stdMat('#1e293b', '#0f172a', 0.08, 0.58, 0.1);
    const sashMat = stdMat('#991b1b', '#7f1d1d', 0.14, 0.5, 0.12);
    const badgeMat = stdMat('#ca8a04', accent, 0.18, 0.45, 0.18);

    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 0.42, 8), robeMat);
    skirt.position.y = -0.1;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.12, 8), sashMat);
    collar.position.y = 0.14;
    const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), badgeMat);
    badge.position.set(0, 0.06, 0.2);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 16), badgeMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.26;

    g.add(skirt, collar, badge, ring);
    return {
      group: g,
      animate(t) {
        g.rotation.y = t * 0.7;
        ring.position.y = 0.26 + Math.sin(t * 2.3) * 0.04;
      }
    };
  },

  nusantara_archipelago(accent) {
    const g = new THREE.Group();
    const seaMat = stdMat('#0284c7', '#0369a1', 0.14, 0.46, 0.12);
    const islandMat = stdMat('#15803d', '#166534', 0.12, 0.55, 0.08);
    const borderMat = stdMat('#eab308', accent, 0.2, 0.45, 0.18);

    const ocean = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 18), seaMat);
    ocean.position.y = -0.14;

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.028, 8, 24), borderMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -0.11;

    const islands = new THREE.Group();
    [
      { x: -0.22, z: -0.06, sx: 0.12, sy: 0.09, sz: 0.22, ry: 0.5 },
      { x: -0.06, z: 0.18, sx: 0.22, sy: 0.07, sz: 0.08, ry: 0.1 },
      { x: -0.02, z: -0.1, sx: 0.16, sy: 0.1, sz: 0.16, ry: 0.2 },
      { x: 0.14, z: -0.04, sx: 0.09, sy: 0.09, sz: 0.14, ry: -0.4 },
      { x: 0.25, z: 0.06, sx: 0.14, sy: 0.1, sz: 0.18, ry: -0.3 }
    ].forEach(({ x, z, sx, sy, sz, ry }) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), islandMat);
      mesh.position.set(x, -0.07, z);
      mesh.rotation.y = ry;
      islands.add(mesh);
    });

    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), borderMat);
    crest.position.y = 0.22;

    g.add(ocean, halo, islands, crest);
    return {
      group: g,
      animate(t) {
        g.rotation.y = t * 0.55;
        crest.position.y = 0.22 + Math.sin(t * 2.2) * 0.04;
      }
    };
  },

  citizen_resident_badge(accent) {
    const g = new THREE.Group();
    const shieldRed = stdMat('#b91c1c', '#7f1d1d', 0.14, 0.5, 0.12);
    const shieldWhite = stdMat('#f8fafc', '#e2e8f0', 0.08, 0.48, 0.08);
    const wniMat = stdMat('#1d4ed8', '#1e3a8a', 0.14, 0.48, 0.14);
    const residentMat = stdMat('#d97706', accent, 0.16, 0.46, 0.16);

    const shieldTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.42), shieldRed);
    shieldTop.position.y = -0.22;
    const shieldBot = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.42), shieldWhite);
    shieldBot.position.y = -0.29;

    const cardLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.06), wniMat);
    cardLeft.position.set(-0.18, 0.04, 0.04);
    cardLeft.rotation.y = 0.22;
    const cardRight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.06), residentMat);
    cardRight.position.set(0.18, 0.04, -0.04);
    cardRight.rotation.y = -0.22;

    const starCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), residentMat);
    starCrest.position.y = 0.32;

    g.add(shieldTop, shieldBot, cardLeft, cardRight, starCrest);
    return {
      group: g,
      animate(t) {
        g.rotation.y = Math.sin(t * 0.65) * 0.35;
        starCrest.rotation.y = t * 1.4;
        starCrest.position.y = 0.32 + Math.sin(t * 2.2) * 0.04;
      }
    };
  },

  equal_law_shield(accent) {
    const g = new THREE.Group();
    const shieldMat = stdMat('#b91c1c', '#7f1d1d', 0.14, 0.5, 0.14);
    const blueMat = stdMat('#1d4ed8', '#1e40af', 0.14, 0.48, 0.14);
    const goldMat = stdMat('#f59e0b', accent, 0.18, 0.45, 0.18);

    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.42, 6), shieldMat);
    shield.scale.z = 0.32;
    shield.position.y = -0.08;

    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.05), goldMat);
    beam.position.y = 0.22;
    const panL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.04, 10), blueMat);
    panL.position.set(-0.26, 0.12, 0);
    const panR = panL.clone();
    panR.position.set(0.26, 0.12, 0);

    const workCog = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 6, 12), goldMat);
    workCog.position.set(0, -0.06, 0.12);

    g.add(shield, beam, panL, panR, workCog);
    return {
      group: g,
      animate(t) {
        workCog.rotation.z = t * 1.2;
        beam.rotation.z = Math.sin(t * 1.6) * 0.08;
        g.rotation.y = Math.sin(t * 0.45) * 0.3;
      }
    };
  },

  assembly_speech_podium(accent) {
    const g = new THREE.Group();
    const woodMat = stdMat('#78350f', '#451a03', 0.08, 0.56, 0.1);
    const hornMat = stdMat('#f59e0b', accent, 0.18, 0.45, 0.18);
    const crowdColors = ['#1d4ed8', '#059669', '#dc2626', '#d97706', '#0284c7'];

    const lectern = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.18), woodMat);
    lectern.position.set(0, -0.1, -0.14);

    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 10), hornMat);
    horn.rotation.x = -Math.PI / 2;
    horn.position.set(0, 0.16, -0.06);

    const crowdGroup = new THREE.Group();
    crowdColors.forEach((col, i) => {
      const ang = (i - 2) * 0.42;
      const person = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.065, 0.18, 8),
        stdMat(col, col, 0.12, 0.5, 0.12)
      );
      person.position.set(Math.sin(ang) * 0.32, -0.18, Math.cos(ang) * 0.26);
      crowdGroup.add(person);
    });

    g.add(lectern, horn, crowdGroup);
    return {
      group: g,
      animate(t) {
        g.rotation.y = Math.sin(t * 0.6) * 0.35;
        horn.scale.setScalar(1 + Math.sin(t * 3.5) * 0.05);
      }
    };
  },

  life_flame_tree(accent) {
    const g = new THREE.Group();
    const trunkMat = stdMat('#78350f', '#451a03', 0.08, 0.6, 0.08);
    const leafMat = stdMat('#10b981', '#059669', 0.14, 0.52, 0.1);
    const flameMat = stdMat('#fbbf24', accent, 0.28, 0.45, 0.16);
    const ribMat = stdMat('#0f766e', '#115e59', 0.1, 0.48, 0.16);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.32, 8), trunkMat);
    trunk.position.y = -0.18;
    const crown1 = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.24, 7), leafMat);
    crown1.position.y = 0.02;
    const crown2 = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.2, 7), leafMat);
    crown2.position.y = 0.16;

    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), flameMat);
    flame.position.y = 0.34;

    const domeRib = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.024, 6, 18), ribMat);
    domeRib.rotation.y = Math.PI / 4;

    g.add(trunk, crown1, crown2, flame, domeRib);
    return {
      group: g,
      animate(t) {
        flame.rotation.y = t * 1.6;
        flame.position.y = 0.34 + Math.sin(t * 2.6) * 0.04;
        domeRib.rotation.y = t * 0.6;
      }
    };
  },

  family_protection_nest(accent) {
    const g = new THREE.Group();
    const ringMat = stdMat('#f59e0b', accent, 0.16, 0.45, 0.18);
    const budMat = stdMat('#10b981', '#059669', 0.18, 0.48, 0.1);
    const umbrellaMat = stdMat('#0284c7', '#0369a1', 0.14, 0.48, 0.14);

    const leftRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.036, 8, 18), ringMat);
    leftRing.position.set(-0.12, -0.14, 0);
    leftRing.rotation.x = 0.5;
    const rightRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.036, 8, 18), ringMat);
    rightRing.position.set(0.12, -0.14, 0);
    rightRing.rotation.x = -0.5;

    const bud = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), budMat);
    bud.position.y = 0.04;

    const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.18, 8), umbrellaMat);
    canopy.position.y = 0.28;

    g.add(leftRing, rightRing, bud, canopy);
    return {
      group: g,
      animate(t) {
        bud.rotation.y = t * 1.2;
        bud.position.y = 0.04 + Math.sin(t * 2.2) * 0.035;
        g.rotation.y = Math.sin(t * 0.5) * 0.35;
      }
    };
  },

  education_ladder_book(accent) {
    const g = new THREE.Group();
    const bookMat = stdMat('#0f766e', '#115e59', 0.1, 0.54, 0.12);
    const stepMat = stdMat('#f59e0b', accent, 0.16, 0.46, 0.18);
    const cogMat = stdMat('#38bdf8', '#0284c7', 0.18, 0.46, 0.14);

    const bookBase = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.46), bookMat);
    bookBase.position.y = -0.26;

    for (let i = 0; i < 3; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.24 - i * 0.03, 0.09, 0.22), stepMat);
      step.position.set(-0.16 + i * 0.16, -0.16 + i * 0.12, 0);
      g.add(step);
    }

    const techCog = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 6, 10), cogMat);
    techCog.position.set(0.2, 0.24, 0);

    g.add(bookBase, techCog);
    return {
      group: g,
      animate(t) {
        techCog.rotation.z = t * 1.4;
        g.rotation.y = Math.sin(t * 0.55) * 0.35;
      }
    };
  },

  fair_law_career_gate(accent) {
    const g = new THREE.Group();
    const colors = ['#0284c7', '#f59e0b', '#10b981', '#e11d48'];
    const lintelMat = stdMat('#f8fafc', accent, 0.12, 0.46, 0.12);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.07, 0.34), stdMat('#475569', '#1e293b', 0.08, 0.56, 0.1));
    sill.position.y = -0.28;

    colors.forEach((col, i) => {
      const p = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.06, 0.44, 8),
        stdMat(col, col, 0.14, 0.48, 0.14)
      );
      p.position.set(-0.27 + i * 0.18, -0.02, 0);
      g.add(p);
    });

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.09, 0.32), lintelMat);
    lintel.position.y = 0.24;

    g.add(sill, lintel);
    return {
      group: g,
      animate(t) {
        g.rotation.y = Math.sin(t * 0.55) * 0.35;
        lintel.position.y = 0.24 + Math.sin(t * 2) * 0.025;
      }
    };
  },

  conscience_belief_compass(accent) {
    const g = new THREE.Group();
    const ringMat = stdMat('#0f766e', '#115e59', 0.12, 0.5, 0.14);
    const needleMat = stdMat('#f59e0b', accent, 0.2, 0.45, 0.18);
    const lanternMat = stdMat('#fde047', '#f59e0b', 0.3, 0.45, 0.12);

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.07, 16), ringMat);
    disc.position.y = -0.18;

    const compassRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.03, 6, 20), needleMat);
    compassRing.rotation.x = Math.PI / 2;
    compassRing.position.y = -0.14;

    const needle = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), needleMat);
    needle.scale.set(0.5, 0.4, 2.2);
    needle.position.y = -0.06;

    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), lanternMat);
    lantern.position.y = 0.2;

    g.add(disc, compassRing, needle, lantern);
    return {
      group: g,
      animate(t) {
        needle.rotation.y = Math.sin(t * 1.1) * 0.8 + t * 0.4;
        lantern.position.y = 0.2 + Math.sin(t * 2.4) * 0.05;
        lantern.rotation.y = -t * 1.3;
      }
    };
  },

  info_signal_tower(accent) {
    const g = new THREE.Group();
    const towerMat = stdMat('#581c87', '#3b0764', 0.1, 0.54, 0.14);
    const waveMat = stdMat('#10b981', accent, 0.22, 0.45, 0.14);
    const termMat = stdMat('#38bdf8', '#0284c7', 0.16, 0.48, 0.14);

    const mast = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.56, 6), towerMat);
    mast.position.y = -0.02;

    const wave1 = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 6, 16), waveMat);
    wave1.rotation.x = Math.PI / 2;
    wave1.position.y = 0.26;
    const wave2 = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.022, 6, 18), waveMat);
    wave2.rotation.x = Math.PI / 2;
    wave2.position.y = 0.2;

    const nodeL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.12), termMat);
    nodeL.position.set(-0.34, -0.2, 0);
    const nodeR = nodeL.clone();
    nodeR.position.set(0.34, -0.2, 0);

    g.add(mast, wave1, wave2, nodeL, nodeR);
    return {
      group: g,
      animate(t) {
        const s = 1 + Math.sin(t * 3) * 0.12;
        wave1.scale.set(s, s, 1);
        wave2.scale.set(1.08 - (s - 1), 1.08 - (s - 1), 1);
        g.rotation.y = t * 0.5;
      }
    };
  },

  dignity_asylum_sanctuary(accent) {
    const g = new THREE.Group();
    const archMat = stdMat('#581c87', '#3b0764', 0.1, 0.54, 0.12);
    const domeMat = stdMat('#047857', accent, 0.16, 0.48, 0.14);
    const chestMat = stdMat('#f59e0b', '#d97706', 0.18, 0.45, 0.18);

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.44, 0.08, 8), archMat);
    pad.position.y = -0.28;

    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 18, Math.PI), archMat);
    arch.position.y = -0.14;

    const shieldRoof = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    shieldRoof.position.y = 0.12;

    const core = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.16), chestMat);
    core.position.y = -0.08;

    g.add(pad, arch, shieldRoof, core);
    return {
      group: g,
      animate(t) {
        core.position.y = -0.08 + Math.sin(t * 2) * 0.04;
        g.rotation.y = t * 0.5;
      }
    };
  },

  welfare_home_heart(accent) {
    const g = new THREE.Group();
    const houseMat = stdMat('#f8fafc', '#e2e8f0', 0.08, 0.5, 0.08);
    const roofMat = stdMat('#047857', accent, 0.16, 0.48, 0.14);
    const treeMat = stdMat('#10b981', '#059669', 0.16, 0.52, 0.1);
    const vaultMat = stdMat('#f59e0b', '#d97706', 0.18, 0.45, 0.18);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.3), houseMat);
    wall.position.set(-0.1, -0.14, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.2, 4), roofMat);
    roof.position.set(-0.1, 0.09, 0);
    roof.rotation.y = Math.PI / 4;

    const tree = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 6), treeMat);
    tree.position.set(0.26, -0.1, 0);

    const gemHeart = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), vaultMat);
    gemHeart.position.set(0, 0.28, 0);

    g.add(wall, roof, tree, gemHeart);
    return {
      group: g,
      animate(t) {
        gemHeart.rotation.y = t * 1.3;
        gemHeart.position.y = 0.28 + Math.sin(t * 2.4) * 0.04;
        g.rotation.y = Math.sin(t * 0.5) * 0.32;
      }
    };
  },

  non_derogable_diamond(accent) {
    const g = new THREE.Group();
    const baseMat = stdMat('#581c87', '#3b0764', 0.1, 0.56, 0.12);
    const gemMat = stdMat('#fbbf24', '#f59e0b', 0.28, 0.45, 0.18);
    const orbitMat = stdMat('#10b981', accent, 0.18, 0.46, 0.16);

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.2, 7), baseMat);
    ped.position.y = -0.22;

    // Inti berlian 7 sisi (7 non-derogable rights Pasal 28I ayat 1)
    const diamondTop = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.22, 7), gemMat);
    diamondTop.position.y = 0.18;
    const diamondBot = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 7), gemMat);
    diamondBot.rotation.x = Math.PI;
    diamondBot.position.y = -0.02;

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.024, 6, 21), orbitMat);
    ring.rotation.x = 1.2;

    g.add(ped, diamondTop, diamondBot, ring);
    return {
      group: g,
      animate(t) {
        diamondTop.rotation.y = t * 0.9;
        diamondBot.rotation.y = t * 0.9;
        ring.rotation.y = -t * 1.1;
      }
    };
  },

  rights_boundary_frame(accent) {
    const g = new THREE.Group();
    const leftPillarMat = stdMat('#581c87', '#3b0764', 0.12, 0.52, 0.14);
    const rightPillarMat = stdMat('#047857', accent, 0.14, 0.5, 0.14);
    const frameMat = stdMat('#f59e0b', '#d97706', 0.18, 0.45, 0.18);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.08, 0.34), stdMat('#475569', '#1e293b', 0.08, 0.58, 0.1));
    base.position.y = -0.28;

    const leftCol = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.16), leftPillarMat);
    leftCol.position.set(-0.26, 0, 0);
    const rightCol = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.16), rightPillarMat);
    rightCol.position.set(0.26, 0, 0);

    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 6, 4), frameMat);
    frame.rotation.z = Math.PI / 4;
    frame.position.y = 0.02;

    g.add(base, leftCol, rightCol, frame);
    return {
      group: g,
      animate(t) {
        frame.rotation.y = t * 0.85;
        frame.position.y = 0.02 + Math.sin(t * 2.2) * 0.04;
        g.rotation.y = Math.sin(t * 0.5) * 0.3;
      }
    };
  },

  faith_harmony_lantern(accent) {
    const g = new THREE.Group();
    const bronzeMat = stdMat('#92400e', '#451a03', 0.1, 0.54, 0.16);
    const glowMat = stdMat('#fde047', '#f59e0b', 0.32, 0.45, 0.12);
    const navyMat = stdMat('#1e3a8a', accent, 0.12, 0.5, 0.14);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.12, 8), bronzeMat);
    base.position.y = -0.28;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), glowMat);
    core.position.y = 0.02;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 8), bronzeMat);
    roof.position.y = 0.24;

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.028, 6, 20), navyMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.02;

    g.add(base, core, roof, ring);
    return {
      group: g,
      animate(t) {
        core.rotation.y = t * 1.1;
        core.position.y = 0.02 + Math.sin(t * 2.4) * 0.04;
        ring.rotation.z = Math.sin(t * 1.2) * 0.25;
      }
    };
  },

  hankamrata_shield_pillars(accent) {
    const g = new THREE.Group();
    const tniMat = stdMat('#15803d', '#14532d', 0.12, 0.52, 0.14);
    const polriMat = stdMat('#1e3a8a', '#1e40af', 0.12, 0.52, 0.14);
    const rakyatMat = stdMat('#d97706', accent, 0.16, 0.48, 0.14);
    const shieldMat = stdMat('#92400e', accent, 0.16, 0.46, 0.18);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.08, 12), rakyatMat);
    base.position.y = -0.28;

    const tniCol = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.16), tniMat);
    tniCol.position.set(-0.22, -0.02, 0);
    const polriCol = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.16), polriMat);
    polriCol.position.set(0.22, -0.02, 0);

    const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.26, 6), shieldMat);
    crest.scale.z = 0.4;
    crest.position.y = 0.24;

    g.add(base, tniCol, polriCol, crest);
    return {
      group: g,
      animate(t) {
        g.rotation.y = Math.sin(t * 0.5) * 0.35;
        crest.position.y = 0.24 + Math.sin(t * 2.2) * 0.04;
      }
    };
  },

  education_twenty_tower(accent) {
    const g = new THREE.Group();
    const bookColors = ['#0f766e', '#1d4ed8', '#9a3412'];
    const goldMat = stdMat('#ca8a04', accent, 0.16, 0.46, 0.18);
    const badgeMat = new THREE.MeshStandardMaterial({
      map: createNumeralTexture('20', '#ffffff', '#047857'),
      roughness: 0.45,
      metalness: 0.08
    });

    bookColors.forEach((col, i) => {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.56 - i * 0.09, 0.11, 0.38 - i * 0.06),
        stdMat(col, col, 0.12, 0.5, 0.1)
      );
      book.position.y = -0.24 + i * 0.12;
      book.rotation.y = i * 0.22;
      g.add(book);
    });

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.24, 8), goldMat);
    mast.position.y = 0.12;

    const badge20 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 18), badgeMat);
    badge20.rotation.x = Math.PI / 2;
    badge20.position.y = 0.26;

    g.add(mast, badge20);
    return {
      group: g,
      animate(t) {
        badge20.rotation.y = Math.sin(t * 0.9) * 0.45;
        badge20.position.y = 0.26 + Math.sin(t * 2.2) * 0.035;
      }
    };
  },

  culture_heritage_arch(accent) {
    const g = new THREE.Group();
    const brickMat = stdMat('#9a3412', '#7c2d12', 0.12, 0.56, 0.1);
    const goldMat = stdMat('#ca8a04', accent, 0.16, 0.46, 0.18);
    const scrollMat = stdMat('#fef3c7', '#fde68a', 0.1, 0.48, 0.08);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.36), brickMat);
    base.position.y = -0.28;

    const leftGate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.16), brickMat);
    leftGate.position.set(-0.24, 0, 0);
    const rightGate = leftGate.clone();
    rightGate.position.set(0.24, 0, 0);

    const topRoof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.18, 4), goldMat);
    topRoof.position.y = 0.32;
    topRoof.rotation.y = Math.PI / 4;

    const languageScroll = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.32, 10), scrollMat);
    languageScroll.rotation.z = Math.PI / 2;
    languageScroll.position.y = -0.02;

    g.add(base, leftGate, rightGate, topRoof, languageScroll);
    return {
      group: g,
      animate(t) {
        languageScroll.position.y = -0.02 + Math.sin(t * 2) * 0.04;
        g.rotation.y = Math.sin(t * 0.5) * 0.32;
      }
    };
  },

  cooperative_economy_wheel(accent) {
    const g = new THREE.Group();
    const goldMat = stdMat('#ca8a04', accent, 0.16, 0.46, 0.18);
    const greenMat = stdMat('#15803d', '#166534', 0.12, 0.54, 0.1);
    const waterMat = stdMat('#0284c7', '#0369a1', 0.16, 0.46, 0.12);

    const earthBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.08, 12), waterMat);
    earthBase.position.y = -0.26;
    const mountain = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 5), greenMat);
    mountain.position.set(-0.14, -0.06, 0);

    const gearGroup = new THREE.Group();
    gearGroup.position.set(0.18, 0.08, 0);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 12), goldMat);
    hub.rotation.x = Math.PI / 2;
    gearGroup.add(hub);
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.06), goldMat);
      tooth.position.set(Math.cos(ang) * 0.185, Math.sin(ang) * 0.185, 0);
      tooth.rotation.z = ang;
      gearGroup.add(tooth);
    }

    g.add(earthBase, mountain, gearGroup);
    return {
      group: g,
      animate(t) {
        gearGroup.rotation.z = t * 1.1;
        g.rotation.y = Math.sin(t * 0.45) * 0.35;
      }
    };
  },

  social_safety_hearth(accent) {
    const g = new THREE.Group();
    const roofMat = stdMat('#9a3412', accent, 0.14, 0.52, 0.12);
    const houseMat = stdMat('#f8fafc', '#e2e8f0', 0.08, 0.48, 0.08);
    const crossMat = stdMat('#059669', '#10b981', 0.2, 0.45, 0.12);
    const warmMat = stdMat('#f59e0b', '#d97706', 0.24, 0.45, 0.16);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.36), houseMat);
    body.position.y = -0.14;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.22, 4), roofMat);
    roof.position.y = 0.12;
    roof.rotation.y = Math.PI / 4;

    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.05), crossMat);
    crossV.position.set(0, -0.12, 0.19);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.05), crossMat);
    crossH.position.set(0, -0.12, 0.19);

    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), warmMat);
    orb.position.y = 0.32;

    g.add(body, roof, crossV, crossH, orb);
    return {
      group: g,
      animate(t) {
        orb.rotation.y = t * 1.3;
        orb.position.y = 0.32 + Math.sin(t * 2.4) * 0.04;
        g.rotation.y = Math.sin(t * 0.5) * 0.3;
      }
    };
  },

  sang_merah_putih_flag(accent) {
    const g = new THREE.Group();
    const poleMat = stdMat('#e2e8f0', '#cbd5e1', 0.1, 0.45, 0.18);
    const goldMat = stdMat('#f59e0b', accent, 0.18, 0.45, 0.18);
    const redMat = stdMat('#dc2626', '#991b1b', 0.16, 0.5, 0.08);
    const whiteMat = stdMat('#ffffff', '#e2e8f0', 0.1, 0.5, 0.08);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.1, 8), poleMat);
    base.position.y = -0.32;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.72, 8), poleMat);
    pole.position.set(-0.24, 0.02, 0);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), goldMat);
    finial.position.set(-0.24, 0.4, 0);

    const strips = [];
    for (let i = 0; i < 4; i++) {
      const topR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 0.03), redMat);
      topR.position.set(-0.15 + i * 0.14, 0.26, 0);
      const botW = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 0.03), whiteMat);
      botW.position.set(-0.15 + i * 0.14, 0.11, 0);
      strips.push({ topR, botW, i });
      g.add(topR, botW);
    }

    g.add(base, pole, finial);
    return {
      group: g,
      animate(t) {
        strips.forEach(({ topR, botW, i }) => {
          const z = Math.sin(t * 3 + i * 0.7) * 0.045;
          topR.position.z = z;
          botW.position.z = z;
        });
      }
    };
  },

  bahasa_scroll_podium(accent) {
    const g = new THREE.Group();
    const lecternMat = stdMat('#1e293b', '#0f172a', 0.08, 0.54, 0.12);
    const paperMat = stdMat('#fef3c7', '#fde68a', 0.12, 0.48, 0.08);
    const goldMat = stdMat('#b45309', accent, 0.16, 0.46, 0.18);

    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.34, 8), lecternMat);
    stand.position.y = -0.18;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.34), lecternMat);
    plate.position.y = -0.02;
    plate.rotation.x = 0.25;

    const scroll = new THREE.Group();
    scroll.position.y = 0.18;
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.48, 12), paperMat);
    roll.rotation.z = Math.PI / 2;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 12), goldMat);
    band.rotation.z = Math.PI / 2;
    scroll.add(roll, band);

    g.add(stand, plate, scroll);
    return {
      group: g,
      animate(t) {
        scroll.position.y = 0.18 + Math.sin(t * 2.2) * 0.05;
        scroll.rotation.y = Math.sin(t * 0.7) * 0.35;
      }
    };
  },

  garuda_emblem_pedestal(accent) {
    const g = new THREE.Group();
    const goldMat = stdMat('#f59e0b', accent, 0.2, 0.45, 0.18);
    const wingMat = stdMat('#d97706', '#b45309', 0.16, 0.48, 0.18);
    const shieldMat = stdMat('#991b1b', '#7f1d1d', 0.16, 0.48, 0.14);
    const ribbonMat = stdMat('#f8fafc', '#cbd5e1', 0.08, 0.48, 0.08);

    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.09, 0.12), ribbonMat);
    ribbon.position.y = -0.24;

    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.28, 6), shieldMat);
    shield.scale.z = 0.36;
    shield.position.y = 0.02;

    const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.06), wingMat);
    leftWing.position.set(-0.24, 0.08, 0);
    leftWing.rotation.z = 0.32;
    const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.06), wingMat);
    rightWing.position.set(0.24, 0.08, 0);
    rightWing.rotation.z = -0.32;

    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), goldMat);
    crown.position.y = 0.28;

    g.add(ribbon, shield, leftWing, rightWing, crown);
    return {
      group: g,
      animate(t) {
        g.rotation.y = Math.sin(t * 0.6) * 0.35;
        crown.rotation.y = t * 1.4;
      }
    };
  },

  anthem_lyre_notes(accent) {
    const g = new THREE.Group();
    const goldMat = stdMat('#f59e0b', accent, 0.18, 0.45, 0.18);
    const redMat = stdMat('#991b1b', '#7f1d1d', 0.14, 0.5, 0.14);
    const noteMat = stdMat('#fde047', '#f59e0b', 0.28, 0.45, 0.16);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.18), redMat);
    base.position.y = -0.26;
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.44, 8), goldMat);
    armL.position.set(-0.16, -0.02, 0);
    armL.rotation.z = 0.2;
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.44, 8), goldMat);
    armR.position.set(0.16, -0.02, 0);
    armR.rotation.z = -0.2;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 8), goldMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 0.18;

    const notes = [];
    [-0.14, 0, 0.14].forEach((nx, idx) => {
      const note = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), noteMat);
      note.position.set(nx, 0.28 + idx * 0.04, 0);
      notes.push({ note, idx });
      g.add(note);
    });

    g.add(base, armL, armR, bar);
    return {
      group: g,
      animate(t) {
        g.rotation.y = Math.sin(t * 0.6) * 0.35;
        notes.forEach(({ note, idx }) => {
          note.position.y = 0.3 + Math.sin(t * 2.5 + idx) * 0.06;
          note.rotation.y = t * 1.4;
        });
      }
    };
  },

  national_symbols_codex(accent) {
    const g = new THREE.Group();
    const coverMat = stdMat('#1e293b', '#0f172a', 0.1, 0.54, 0.12);
    const goldMat = stdMat('#b45309', accent, 0.16, 0.45, 0.18);
    const gemColors = ['#dc2626', '#2563eb', '#f59e0b', '#10b981'];

    const book = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.62), coverMat);
    book.rotation.x = 0.22;
    const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), goldMat);
    clasp.position.y = 0.16;

    const corners = [
      [-0.19, -0.23], [0.19, -0.23],
      [-0.19, 0.23], [0.19, 0.23]
    ];
    corners.forEach(([cx, cz], i) => {
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.055, 0),
        stdMat(gemColors[i], gemColors[i], 0.2, 0.45, 0.14)
      );
      gem.position.set(cx, 0.08 - cz * 0.2, cz);
      g.add(gem);
    });

    g.add(book, clasp);
    return {
      group: g,
      animate(t) {
        clasp.rotation.y = t * 1.3;
        clasp.position.y = 0.16 + Math.sin(t * 2.2) * 0.04;
        g.rotation.y = Math.sin(t * 0.5) * 0.32;
      }
    };
  },

  amendment_lock_pillars(accent) {
    const g = new THREE.Group();
    const maroonMat = stdMat('#7f1d1d', '#450a0a', 0.12, 0.52, 0.14);
    const navyMat = stdMat('#1e3a8a', '#1e40af', 0.12, 0.5, 0.14);
    const goldMat = stdMat('#f59e0b', accent, 0.18, 0.45, 0.18);

    const step1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.5), maroonMat);
    step1.position.y = -0.28;
    const step2 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.38), navyMat);
    step2.position.y = -0.17;
    const step3 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.26), maroonMat);
    step3.position.y = -0.06;

    const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.14), goldMat);
    lockBody.position.y = 0.14;
    const lockShackle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 14, Math.PI), goldMat);
    lockShackle.position.y = 0.24;

    g.add(step1, step2, step3, lockBody, lockShackle);
    return {
      group: g,
      animate(t) {
        g.rotation.y = Math.sin(t * 0.5) * 0.35;
        lockBody.position.y = 0.14 + Math.sin(t * 2) * 0.03;
        lockShackle.position.y = lockBody.position.y + 0.1;
      }
    };
  },

  transition_law_bridge(accent) {
    const g = new THREE.Group();
    const oldMat = stdMat('#78350f', '#451a03', 0.1, 0.56, 0.1);
    const newMat = stdMat('#1e3a8a', '#1e40af', 0.12, 0.5, 0.14);
    const archMat = stdMat('#f59e0b', accent, 0.16, 0.46, 0.18);

    const leftBlock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.24), oldMat);
    leftBlock.position.set(-0.28, -0.16, 0);
    const rightBlock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.24), newMat);
    rightBlock.position.set(0.28, -0.14, 0);

    const span = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 18, Math.PI), archMat);
    span.position.y = 0.02;

    const runner = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), archMat);
    runner.position.y = 0.08;

    g.add(leftBlock, rightBlock, span, runner);
    return {
      group: g,
      animate(t) {
        const ang = (Math.sin(t * 1.4) * 0.5 + 0.5) * Math.PI;
        runner.position.set(-Math.cos(ang) * 0.3, 0.02 + Math.sin(ang) * 0.3, 0);
        g.rotation.y = Math.sin(t * 0.5) * 0.28;
      }
    };
  },

  transition_institution_gear(accent) {
    const g = new THREE.Group();
    const plinthMat = stdMat('#475569', '#1e293b', 0.08, 0.56, 0.12);
    const gearBronze = stdMat('#b45309', accent, 0.14, 0.46, 0.18);
    const gearNavy = stdMat('#1e3a8a', '#1d4ed8', 0.12, 0.5, 0.16);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.1, 0.4), plinthMat);
    plinth.position.y = -0.26;

    function buildGear(radius, teeth, mat) {
      const gg = new THREE.Group();
      const core = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.07, 12), mat);
      core.rotation.x = Math.PI / 2;
      gg.add(core);
      for (let i = 0; i < teeth; i++) {
        const ang = (i * Math.PI * 2) / teeth;
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.07), mat);
        tooth.position.set(Math.cos(ang) * (radius + 0.025), Math.sin(ang) * (radius + 0.025), 0);
        tooth.rotation.z = ang;
        gg.add(tooth);
      }
      return gg;
    }

    const g1 = buildGear(0.16, 8, gearBronze);
    g1.position.set(-0.16, 0.05, 0);
    const g2 = buildGear(0.12, 6, gearNavy);
    g2.position.set(0.16, 0.0, 0);

    g.add(plinth, g1, g2);
    return {
      group: g,
      animate(t) {
        g1.rotation.z = t * 1.1;
        g2.rotation.z = -t * 1.45 + 0.3;
        g.rotation.y = Math.sin(t * 0.5) * 0.3;
      }
    };
  },

  mk_founding_clock(accent) {
    const g = new THREE.Group();
    const maMat = stdMat('#7f1d1d', '#450a0a', 0.12, 0.52, 0.12);
    const mkMat = stdMat('#ca8a04', accent, 0.16, 0.46, 0.18);
    const clockFaceMat = new THREE.MeshStandardMaterial({
      map: createNumeralTexture('03', '#ffffff', '#7f1d1d'),
      roughness: 0.45,
      metalness: 0.08
    });

    const maPillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), maMat);
    maPillar.position.set(-0.26, -0.06, 0);
    const mkPillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.16), mkMat);
    mkPillar.position.set(0.26, -0.04, 0);

    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 18), clockFaceMat);
    dial.rotation.x = Math.PI / 2;
    dial.position.y = 0.24;

    const baton = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 8), mkMat);
    baton.rotation.z = Math.PI / 2;
    baton.position.y = 0.0;

    g.add(maPillar, mkPillar, dial, baton);
    return {
      group: g,
      animate(t) {
        baton.position.x = Math.sin(t * 1.6) * 0.1;
        dial.rotation.y = Math.sin(t * 0.8) * 0.35;
      }
    };
  },

  tap_mpr_review_desk(accent) {
    const g = new THREE.Group();
    const woodMat = stdMat('#78350f', '#451a03', 0.1, 0.56, 0.1);
    const scrollMat = stdMat('#fef3c7', '#fde68a', 0.1, 0.48, 0.08);
    const goldMat = stdMat('#ca8a04', accent, 0.16, 0.46, 0.18);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.42), woodMat);
    desk.position.y = -0.18;

    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.26, 8), scrollMat);
      s.rotation.x = Math.PI / 2;
      s.position.set(-0.18 + i * 0.18, -0.09, 0);
      g.add(s);
    }

    const gavelGroup = new THREE.Group();
    gavelGroup.position.y = 0.22;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 8), goldMat);
    head.rotation.z = Math.PI / 2;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 6), woodMat);
    handle.position.set(0.11, -0.08, 0);
    handle.rotation.z = 0.45;
    gavelGroup.add(head, handle);

    g.add(desk, gavelGroup);
    return {
      group: g,
      animate(t) {
        gavelGroup.rotation.z = Math.sin(t * 2.1) * 0.22;
        g.rotation.y = Math.sin(t * 0.45) * 0.3;
      }
    };
  },

  complete_constitution_monolith(accent) {
    const g = new THREE.Group();
    const preambleMat = stdMat('#fef3c7', '#f59e0b', 0.18, 0.46, 0.14);
    const articlesMat = stdMat('#7f1d1d', '#991b1b', 0.14, 0.5, 0.16);
    const starMat = stdMat('#fde047', accent, 0.32, 0.45, 0.18);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.09, 8), articlesMat);
    base.position.y = -0.3;

    const slabLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.48, 0.14), preambleMat);
    slabLeft.position.set(-0.12, -0.01, 0);
    const slabRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.48, 0.14), articlesMat);
    slabRight.position.set(0.12, -0.01, 0);

    const crownStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), starMat);
    crownStar.position.y = 0.34;

    g.add(base, slabLeft, slabRight, crownStar);
    return {
      group: g,
      animate(t) {
        crownStar.rotation.y = t * 1.4;
        crownStar.position.y = 0.34 + Math.sin(t * 2.4) * 0.04;
        g.rotation.y = t * 0.4;
      }
    };
  }
};

const AIRBORNE_TYPES = new Set([
  'broken_chain',
  'twin_assembly',
  'inauguration_sash',
  'five_year_dial',
  'ky_ethics_shield',
  'honor_medals',
  'non_derogable_diamond'
]);

function normalizeObjectSeating(innerGroup, animateFn, type) {
  let minY = Infinity;
  const box = new THREE.Box3();
  const sampleTimes = [0, 0.8, 1.6, 2.4];
  for (let i = 0; i < sampleTimes.length; i++) {
    animateFn(sampleTimes[i]);
    innerGroup.updateMatrixWorld(true);
    box.setFromObject(innerGroup);
    if (Number.isFinite(box.min.y) && box.min.y < minY) {
      minY = box.min.y;
    }
  }
  animateFn(0);

  const outer = new THREE.Group();
  if (Number.isFinite(minY)) {
    const targetMinY = AIRBORNE_TYPES.has(type) ? -0.35 : -0.57;
    innerGroup.position.y += targetMinY - minY;
  }
  outer.add(innerGroup);
  return outer;
}

export function createMnemonicMesh(type, accentColor) {
  const builder = BUILDERS[type];
  const particles = createGoldenParticleAura(7);

  if (builder) {
    const built = builder(accentColor);
    const group = normalizeObjectSeating(built.group, built.animate, type);
    return {
      group,
      animate: built.animate,
      particles
    };
  }

  const inner = new THREE.Group();
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 0),
    stdMat(accentColor, accentColor, 0.16)
  );
  inner.add(crystal);
  const animate = (t) => {
    crystal.rotation.y = t * 1.1;
    crystal.position.y = Math.sin(t * 2.2) * 0.08;
  };
  const group = normalizeObjectSeating(inner, animate, type);
  return {
    group,
    animate,
    particles
  };
}
