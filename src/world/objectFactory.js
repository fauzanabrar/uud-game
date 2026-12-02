import * as THREE from 'three';

function stdMat(color, emissive = '#000000', intensity = 0.1, roughness = 0.44, metalness = 0.12) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: intensity,
    roughness,
    metalness,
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

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 74px system-ui, sans-serif';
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
  }
};

export function createMnemonicMesh(type, accentColor) {
  const builder = BUILDERS[type];
  if (builder) return builder(accentColor);

  const group = new THREE.Group();
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 0),
    stdMat(accentColor, accentColor, 0.16)
  );
  group.add(crystal);
  return {
    group,
    animate(t) {
      crystal.rotation.y = t * 1.1;
      crystal.position.y = Math.sin(t * 2.2) * 0.08;
    }
  };
}
