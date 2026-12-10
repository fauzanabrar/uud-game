import * as THREE from 'three';
import { stdMat, createNumeralTexture, buildGear } from './helpers.js';

/** Zona 5 - Zona 7: Pemerintah Daerah (Bab VI), DPR (Bab VII), DPD (Bab VIIA), dan Pemilu (Bab VIIB) */
export const legislatureAndRegionsBuilders = {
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
  }
};
