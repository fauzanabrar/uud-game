import * as THREE from 'three';
import { stdMat } from './helpers.js';

/** Zona 8 - Zona 9: Hal Keuangan & Bank Sentral (Bab VIII) serta BPK (Bab VIIIA) */
export const financeAndAuditBuilders = {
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
  }
};
