import * as THREE from 'three';
import { stdMat } from './helpers.js';

/** Zona 10 - Zona 11: Kekuasaan Kehakiman (Bab IX), Wilayah (Bab IXA), dan Warga Negara (Bab X) */
export const judiciaryAndTerritoryBuilders = {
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
  }
};
