import * as THREE from 'three';
import { stdMat, createNumeralTexture } from './helpers.js';

/** Zona 3A - Zona 4: Kepresidenan (Bab III), DPA Dihapus (Bab IV), dan Kementerian (Bab V) */
export const executiveAndCabinetBuilders = {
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
  }
};
