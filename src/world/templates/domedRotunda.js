import * as THREE from 'three';
import { scaleShapeUVs } from '../textures.js';
import { buildPerimeterWalls } from './shared.js';

function sampleStadiumColonnade(width, depth, targetSpacing = 2.45) {
  const rx = width / 2 - 0.32;
  const straightHalf = Math.max(0, (depth - width) / 2);
  const arcLen = Math.PI * rx;
  const totalPerimeter = 2 * arcLen + 4 * straightHalf;
  const count = Math.max(12, Math.round(totalPerimeter / targetSpacing));
  const points = [];

  for (let i = 0; i < count; i++) {
    const s = (i / count) * totalPerimeter;
    let x = 0;
    let z = 0;
    if (s < straightHalf * 2) {
      x = rx;
      z = -straightHalf + s;
    } else if (s < straightHalf * 2 + arcLen) {
      const a = ((s - straightHalf * 2) / arcLen) * Math.PI;
      x = Math.cos(a) * rx;
      z = straightHalf + Math.sin(a) * rx;
    } else if (s < straightHalf * 4 + arcLen) {
      const d = s - (straightHalf * 2 + arcLen);
      x = -rx;
      z = straightHalf - d;
    } else {
      const a = Math.PI + ((s - (straightHalf * 4 + arcLen)) / arcLen) * Math.PI;
      x = Math.cos(a) * rx;
      z = -straightHalf + Math.sin(a) * rx;
    }
    points.push({ x, z, angle: Math.atan2(-x, -z) });
  }
  return points;
}

function createBannerGeometry(w, h) {
  const tipDrop = 0.34;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(w / 2, 0);
  shape.lineTo(w / 2, -h + tipDrop);
  shape.lineTo(0, -h);
  shape.lineTo(-w / 2, -h + tipDrop);
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

/**
 * Templat 2: Domed Rotunda (zona1, zona10, zona16).
 * Balai berkubah bertingkat dengan kolonade pilar bergalur, panji gantung, dan oculus terang.
 */
export function buildDomedRotunda(ctx) {
  const { root, width, depth, mats, skylightMat, obstacles } = ctx;
  const wallH = 4.6;
  const domeR = Math.min(width, depth) * 0.42;

  buildPerimeterWalls(root, width, depth, wallH, mats);

  // Cincin emas konsentris di lantai marmer
  const innerRingR = Math.min(2.1, width * 0.175);
  const outerRingR = Math.min(3.3, width * 0.275);
  [
    [innerRingR, innerRingR + 0.08],
    [innerRingR + 0.24, innerRingR + 0.29],
    [outerRingR, outerRingR + 0.09]
  ].forEach(([rIn, rOut]) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 48), mats.brass);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.007;
    root.add(ring);
  });

  // Garis jalur emas sejajar menuju tengah & portal
  const runnerLen = depth - 1.2;
  const runnerGeo = new THREE.PlaneGeometry(0.06, runnerLen);
  [-0.95, 0.95].forEach((rx) => {
    const runner = new THREE.Mesh(runnerGeo, mats.brass);
    runner.rotation.x = -Math.PI / 2;
    runner.position.set(rx, 0.006, 0);
    root.add(runner);
  });

  // Kolonade pilar batu bergalur mengelilingi ruangan
  const ringPoints = sampleStadiumColonnade(width, depth, 2.5);
  const shaftGeo = new THREE.CylinderGeometry(0.19, 0.22, 3.84, 16);
  const basePlinthGeo = new THREE.BoxGeometry(0.56, 0.28, 0.56);
  const baseTorusGeo = new THREE.CylinderGeometry(0.24, 0.27, 0.12, 16);
  const neckGeo = new THREE.CylinderGeometry(0.22, 0.2, 0.08, 16);
  const capBlockGeo = new THREE.BoxGeometry(0.56, 0.22, 0.56);

  const pillarList = [];
  ringPoints.forEach((pt) => {
    if (pt.z < -depth / 2 + 2.4 && Math.abs(pt.x) < 2.05) return;

    const col = new THREE.Group();
    col.position.set(pt.x, 0, pt.z);

    const plinth = new THREE.Mesh(basePlinthGeo, mats.stoneTrim);
    plinth.position.y = 0.14;
    const baseRing = new THREE.Mesh(baseTorusGeo, mats.stoneTrim);
    baseRing.position.y = 0.34;
    const shaft = new THREE.Mesh(shaftGeo, mats.flutedStone);
    shaft.position.y = 2.32;
    const neck = new THREE.Mesh(neckGeo, mats.brass);
    neck.position.y = 4.28;
    const cap = new THREE.Mesh(capBlockGeo, mats.stoneTrim);
    cap.position.y = 4.43;

    col.add(plinth, baseRing, shaft, neck, cap);
    root.add(col);
    pillarList.push(pt);
    obstacles.push({ x: pt.x, z: pt.z, r: 0.22 });
  });

  // Panji kain vertikal berlis emas di antara pilar
  const bannerW = 0.94;
  const bannerH = 2.55;
  const bannerGeo = createBannerGeometry(bannerW, bannerH);
  const rodGeo = new THREE.CylinderGeometry(0.025, 0.025, bannerW + 0.14, 8);
  const trimVertGeo = new THREE.BoxGeometry(0.04, bannerH - 0.34, 0.02);
  const tipLen = Math.hypot(bannerW / 2, 0.34);
  const tipAng = Math.atan2(0.34, bannerW / 2);
  const trimTipGeo = new THREE.BoxGeometry(tipLen + 0.02, 0.04, 0.02);

  for (let i = 0; i < pillarList.length; i++) {
    const a = pillarList[i];
    const b = pillarList[(i + 1) % pillarList.length];
    if (Math.hypot(b.x - a.x, b.z - a.z) > 4.1) continue;

    const mx = (a.x + b.x) * 0.5;
    const mz = (a.z + b.z) * 0.5;
    if (mz < -depth / 2 + 2.2 && Math.abs(mx) < 2.2) continue;

    const bayGroup = new THREE.Group();
    const dirLen = Math.hypot(mx, mz) || 1;
    const pushOut = 0.08;
    bayGroup.position.set(mx + (mx / dirLen) * pushOut, 4.18, mz + (mz / dirLen) * pushOut);
    bayGroup.rotation.y = Math.atan2(-mx, -mz);

    const cloth = new THREE.Mesh(bannerGeo, mats.banner);
    const rod = new THREE.Mesh(rodGeo, mats.brass);
    rod.rotation.z = Math.PI / 2;

    const trimL = new THREE.Mesh(trimVertGeo, mats.brass);
    trimL.position.set(-bannerW / 2 + 0.02, -(bannerH - 0.34) / 2, 0.012);
    const trimR = trimL.clone();
    trimR.position.x = bannerW / 2 - 0.02;

    const tipL = new THREE.Mesh(trimTipGeo, mats.brass);
    tipL.position.set(-bannerW / 4, -bannerH + 0.17, 0.012);
    tipL.rotation.z = -tipAng;
    const tipR = new THREE.Mesh(trimTipGeo, mats.brass);
    tipR.position.set(bannerW / 4, -bannerH + 0.17, 0.012);
    tipR.rotation.z = tipAng;

    bayGroup.add(cloth, rod, trimL, trimR, tipL, tipR);
    root.add(bayGroup);
  }

  // Plafon keliling dengan lubang lingkaran untuk kubah bertingkat
  const ceilOuter = new THREE.Shape();
  ceilOuter.moveTo(-width / 2, -depth / 2);
  ceilOuter.lineTo(width / 2, -depth / 2);
  ceilOuter.lineTo(width / 2, depth / 2);
  ceilOuter.lineTo(-width / 2, depth / 2);
  ceilOuter.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, domeR, 0, Math.PI * 2, true);
  ceilOuter.holes.push(hole);

  const soffitGeo = scaleShapeUVs(new THREE.ShapeGeometry(ceilOuter, 32), 3.4);
  const soffit = new THREE.Mesh(soffitGeo, mats.wall);
  soffit.rotation.x = Math.PI / 2;
  soffit.position.y = wallH;
  root.add(soffit);

  // Kubah bertingkat (drum cincin + kubah berusuk + skylight oculus terang)
  const drumBackMat = mats.stoneTrim.clone();
  drumBackMat.side = THREE.BackSide;

  const drumRing1 = new THREE.Mesh(
    new THREE.CylinderGeometry(domeR * 0.94, domeR, 0.36, 32, 1, true),
    drumBackMat
  );
  drumRing1.position.y = wallH + 0.18;

  const corniceTorus1 = new THREE.Mesh(new THREE.TorusGeometry(domeR, 0.1, 8, 36), mats.stoneTrim);
  corniceTorus1.rotation.x = Math.PI / 2;
  corniceTorus1.position.y = wallH + 0.02;

  const drumRing2 = new THREE.Mesh(
    new THREE.CylinderGeometry(domeR * 0.84, domeR * 0.92, 0.32, 32, 1, true),
    drumBackMat
  );
  drumRing2.position.y = wallH + 0.52;

  const corniceTorus2 = new THREE.Mesh(new THREE.TorusGeometry(domeR * 0.9, 0.075, 8, 36), mats.brass);
  corniceTorus2.rotation.x = Math.PI / 2;
  corniceTorus2.position.y = wallH + 0.38;

  const oculusR = domeR * 0.38;
  const domeShellMat = mats.wall.clone();
  domeShellMat.side = THREE.BackSide;
  const domeShell = new THREE.Mesh(
    new THREE.SphereGeometry(domeR * 0.85, 28, 10, 0, Math.PI * 2, 0.42, Math.PI / 2 - 0.42),
    domeShellMat
  );
  domeShell.scale.y = 0.58;
  domeShell.position.y = wallH + 0.68;

  const ribGeo = new THREE.TorusGeometry(domeR * 0.84, 0.055, 6, 16, Math.PI * 0.34);
  for (let i = 0; i < 12; i++) {
    const rib = new THREE.Mesh(ribGeo, mats.stoneTrim);
    rib.position.y = wallH + 0.68;
    rib.scale.y = 0.58;
    rib.rotation.y = (i / 12) * Math.PI * 2;
    root.add(rib);
  }

  const oculusY = wallH + 0.68 + Math.cos(0.42) * domeR * 0.85 * 0.58;
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(oculusR + 0.04, 0.07, 8, 28), mats.stoneTrim);
  oculusRing.rotation.x = Math.PI / 2;
  oculusRing.position.y = oculusY - 0.04;

  const oculusDisc = new THREE.Mesh(new THREE.CircleGeometry(oculusR + 0.08, 28), skylightMat);
  oculusDisc.rotation.x = Math.PI / 2;
  oculusDisc.position.y = oculusY + 0.04;

  const mullionGeo = new THREE.BoxGeometry(oculusR * 2, 0.04, 0.04);
  for (let m = 0; m < 4; m++) {
    const bar = new THREE.Mesh(mullionGeo, mats.stoneTrim);
    bar.position.y = oculusY - 0.01;
    bar.rotation.y = (m / 4) * Math.PI;
    root.add(bar);
  }

  root.add(drumRing1, corniceTorus1, drumRing2, corniceTorus2, domeShell, oculusRing, oculusDisc);
}
