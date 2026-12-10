import * as THREE from 'three';
import { scaleBoxUVs, scaleShapeUVs } from '../textures.js';
import { addGoldAisleLines, addWallBox, buildPerimeterWalls } from './shared.js';

/**
 * Templat 3: Parliament Chamber (zona2, zona6, zona7).
 * Balai sidang parlemen dengan skylight terpusat, lampu cincin, panel kayu gelap, & lengkung panggung.
 */
export function buildParliamentChamber(ctx) {
  const { root, width, depth, zone, mats, skylightMat } = ctx;
  const wallH = 4.4;
  const halfW = width / 2;

  buildPerimeterWalls(root, width, depth, wallH, mats);
  addGoldAisleLines(root, width, depth, zone.portal.z, mats);

  const ceilW = Math.min(width * 0.48, 5.2);
  const ceilD = Math.min(depth * 0.48, 7.2);
  const ceilOuter = new THREE.Shape();
  ceilOuter.moveTo(-halfW, -depth / 2);
  ceilOuter.lineTo(halfW, -depth / 2);
  ceilOuter.lineTo(halfW, depth / 2);
  ceilOuter.lineTo(-halfW, depth / 2);
  ceilOuter.closePath();

  const wellHole = new THREE.Path();
  wellHole.moveTo(-ceilW / 2, -ceilD / 2);
  wellHole.lineTo(-ceilW / 2, ceilD / 2);
  wellHole.lineTo(ceilW / 2, ceilD / 2);
  wellHole.lineTo(ceilW / 2, -ceilD / 2);
  wellHole.closePath();
  ceilOuter.holes.push(wellHole);

  const ceilSoffit = new THREE.Mesh(scaleShapeUVs(new THREE.ShapeGeometry(ceilOuter), 3.4), mats.wall);
  ceilSoffit.rotation.x = Math.PI / 2;
  ceilSoffit.position.y = wallH;
  root.add(ceilSoffit);

  const skylightY = wallH + 0.42;
  const skylightWell = new THREE.Mesh(new THREE.PlaneGeometry(ceilW + 0.1, ceilD + 0.1), skylightMat);
  skylightWell.rotation.x = Math.PI / 2;
  skylightWell.position.y = skylightY;
  root.add(skylightWell);

  addWallBox(root, ceilW + 0.24, 0.45, 0.14, 0, wallH + 0.22, -ceilD / 2, mats.stoneTrim);
  addWallBox(root, ceilW + 0.24, 0.45, 0.14, 0, wallH + 0.22, ceilD / 2, mats.stoneTrim);
  addWallBox(root, 0.14, 0.45, ceilD, -ceilW / 2, wallH + 0.22, 0, mats.stoneTrim);
  addWallBox(root, 0.14, 0.45, ceilD, ceilW / 2, wallH + 0.22, 0, mats.stoneTrim);

  for (let i = -1; i <= 1; i++) {
    addWallBox(root, ceilW, 0.07, 0.08, 0, skylightY - 0.05, (i * ceilD) / 4, mats.brass);
    addWallBox(root, 0.08, 0.07, ceilD, (i * ceilW) / 4, skylightY - 0.05, 0, mats.brass);
  }

  const chandelierR = Math.min(ceilW, ceilD) * 0.34;
  const chandelier = new THREE.Mesh(new THREE.TorusGeometry(chandelierR, 0.055, 8, 32), mats.brass);
  chandelier.rotation.x = Math.PI / 2;
  chandelier.position.y = wallH - 0.26;
  root.add(chandelier);

  const bayCount = Math.max(3, Math.round(depth / 3.6));
  const baySpacing = (depth - 1.2) / bayCount;
  const pilasterGeo = scaleBoxUVs(new THREE.BoxGeometry(0.18, wallH, 0.28), 0.18, wallH, 0.28, 2.8);

  addWallBox(root, 0.08, 1.05, depth - 0.4, -halfW + 0.17, 0.525, 0, mats.darkWood);
  addWallBox(root, 0.08, 1.05, depth - 0.4, halfW - 0.17, 0.525, 0, mats.darkWood);

  for (let i = 0; i <= bayCount; i++) {
    const pz = -depth / 2 + 0.6 + i * baySpacing;
    [-halfW + 0.18, halfW - 0.18].forEach((px) => {
      const pilaster = new THREE.Mesh(pilasterGeo, mats.stoneTrim);
      pilaster.position.set(px, wallH / 2, pz);
      const brassCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.34), mats.brass);
      brassCap.position.set(px, wallH - 0.22, pz);
      root.add(pilaster, brassCap);
    });

    if (i < bayCount) {
      const cz = pz + baySpacing / 2;
      const pw = Math.max(1.0, baySpacing - 0.58);
      [-halfW + 0.17, halfW - 0.17].forEach((px) => {
        addWallBox(root, 0.04, 2.55, 0.05, px, 2.5, cz - pw / 2, mats.brass);
        addWallBox(root, 0.04, 2.55, 0.05, px, 2.5, cz + pw / 2, mats.brass);
        addWallBox(root, 0.04, 0.05, pw, px, 3.76, cz, mats.brass);
        addWallBox(root, 0.04, 0.05, pw, px, 1.22, cz, mats.brass);
        addWallBox(root, 0.04, 2.4, 0.04, px, 2.5, cz, mats.accentTrim);
      });
    }
  }

  const stageZ = -depth / 2 + 1.25;
  const stageW = Math.min(width * 0.54, 6.2);
  const stageFloor = new THREE.Mesh(new THREE.BoxGeometry(stageW, 0.024, 2.1), mats.darkMarble);
  stageFloor.position.set(0, 0.012, stageZ);
  const stageEdge = new THREE.Mesh(new THREE.BoxGeometry(stageW + 0.08, 0.028, 0.07), mats.brass);
  stageEdge.position.set(0, 0.014, stageZ + 1.05);
  root.add(stageFloor, stageEdge);

  const proscZ = -depth / 2 + 0.26;
  const proscR = Math.min(2.35, stageW * 0.42);
  const proscPillarGeo = new THREE.CylinderGeometry(0.18, 0.2, 2.45, 14);
  [-proscR, proscR].forEach((px) => {
    const p = new THREE.Mesh(proscPillarGeo, mats.flutedStone);
    p.position.set(px, 1.225, proscZ);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.46), mats.brass);
    cap.position.set(px, 2.5, proscZ);
    root.add(p, cap);
  });

  const proscArch = new THREE.Mesh(new THREE.TorusGeometry(proscR, 0.13, 8, 28, Math.PI), mats.stoneTrim);
  proscArch.position.set(0, 2.52, proscZ);
  const proscBrassArch = new THREE.Mesh(new THREE.TorusGeometry(proscR - 0.14, 0.04, 6, 28, Math.PI), mats.brass);
  proscBrassArch.position.set(0, 2.52, proscZ + 0.04);
  root.add(proscArch, proscBrassArch);
}
