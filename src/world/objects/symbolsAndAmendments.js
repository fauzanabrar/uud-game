import * as THREE from 'three';
import { stdMat, createNumeralTexture, buildGear } from './helpers.js';

/** Zona 15 - Zona 16: Atribut Negara (Bab XV), Perubahan UUD (Bab XVI), serta Aturan Peralihan & Tambahan */
export const symbolsAndAmendmentsBuilders = {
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
