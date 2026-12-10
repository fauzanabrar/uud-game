import * as THREE from 'three';
import { stdMat, createNumeralTexture } from './helpers.js';

/** Zona 0 - Zona 2: Pembukaan, Bentuk & Kedaulatan (Bab I), dan MPR (Bab II) */
export const preambleAndStateBuilders = {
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
  }
};
