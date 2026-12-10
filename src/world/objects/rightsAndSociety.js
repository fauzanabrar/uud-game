import * as THREE from 'three';
import { stdMat, createNumeralTexture } from './helpers.js';

/** Zona 12A - Zona 14: HAM (Bab XA), Agama (Bab XI), Hankam (Bab XII), Pendidikan (Bab XIII), dan Ekonomi/Sosial (Bab XIV) */
export const rightsAndSocietyBuilders = {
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
  }
};
