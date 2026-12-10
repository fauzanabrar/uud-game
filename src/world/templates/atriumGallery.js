import * as THREE from 'three';
import { getSunbeamGradientTexture, scaleShapeUVs } from '../textures.js';
import { addGoldAisleLines, addWallBox, buildPerimeterWalls } from './shared.js';

/**
 * Templat 5: Atrium Gallery (zona5, zona12a, zona12b, zona13, zona15).
 * Galeri atrium terang ber-skylight grid dengan pilar bergalur & Gapura Nusantara.
 */
export function buildAtriumGallery(ctx) {
  const { root, width, depth, zone, mats, skylightMat, sunbeamMats, godRayMeshes } = ctx;
  const wallH = 4.4;
  const skyY = 5.15;
  const halfW = width / 2;

  buildPerimeterWalls(root, width, depth, wallH, mats);
  addGoldAisleLines(root, width, depth, zone.portal.z, mats);

  const skyW = width * 0.68;
  const skyD = depth * 0.72;
  const outer = new THREE.Shape();
  outer.moveTo(-halfW, -depth / 2);
  outer.lineTo(halfW, -depth / 2);
  outer.lineTo(halfW, depth / 2);
  outer.lineTo(-halfW, depth / 2);
  outer.closePath();

  const skyHole = new THREE.Path();
  skyHole.moveTo(-skyW / 2, -skyD / 2);
  skyHole.lineTo(-skyW / 2, skyD / 2);
  skyHole.lineTo(skyW / 2, skyD / 2);
  skyHole.lineTo(skyW / 2, -skyD / 2);
  skyHole.closePath();
  outer.holes.push(skyHole);

  const perimeterCeil = new THREE.Mesh(scaleShapeUVs(new THREE.ShapeGeometry(outer), 3.4), mats.wall);
  perimeterCeil.rotation.x = Math.PI / 2;
  perimeterCeil.position.y = wallH;
  root.add(perimeterCeil);

  const clereH = skyY - wallH;
  addWallBox(root, skyW + 0.2, clereH, 0.14, 0, wallH + clereH / 2, -skyD / 2, mats.stoneTrim);
  addWallBox(root, skyW + 0.2, clereH, 0.14, 0, wallH + clereH / 2, skyD / 2, mats.stoneTrim);
  addWallBox(root, 0.14, clereH, skyD, -skyW / 2, wallH + clereH / 2, 0, mats.stoneTrim);
  addWallBox(root, 0.14, clereH, skyD, skyW / 2, wallH + clereH / 2, 0, mats.stoneTrim);

  const skyGlass = new THREE.Mesh(new THREE.PlaneGeometry(skyW + 0.1, skyD + 0.1), skylightMat);
  skyGlass.rotation.x = Math.PI / 2;
  skyGlass.position.y = skyY;
  root.add(skyGlass);

  const cols = Math.max(3, Math.round(skyW / 2.2));
  const rows = Math.max(4, Math.round(skyD / 2.4));
  for (let c = 1; c < cols; c++) {
    const gx = -skyW / 2 + (skyW * c) / cols;
    addWallBox(root, 0.08, 0.1, skyD, gx, skyY - 0.05, 0, mats.brass);
  }
  for (let r = 1; r < rows; r++) {
    const gz = -skyD / 2 + (skyD * r) / rows;
    addWallBox(root, skyW, 0.1, 0.08, 0, skyY - 0.05, gz, mats.brass);
  }

  const shaftMat = new THREE.MeshBasicMaterial({
    color: ctx.theme.skylight || '#fff4d4',
    map: getSunbeamGradientTexture(),
    transparent: true,
    opacity: 0.09,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  sunbeamMats.push(shaftMat);
  const shaftPlane = new THREE.Mesh(new THREE.PlaneGeometry(skyW * 0.65, 4.4), shaftMat);
  shaftPlane.position.set(0, 2.7, 0);
  root.add(shaftPlane);
  godRayMeshes?.push(shaftPlane);

  const bayCount = Math.max(3, Math.round(depth / 3.8));
  const baySpacing = (depth - 1.4) / bayCount;
  const shaftGeo = new THREE.CylinderGeometry(0.18, 0.21, wallH - 0.45, 16);
  const collarGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.09, 16);

  for (let i = 0; i <= bayCount; i++) {
    const pz = -depth / 2 + 0.7 + i * baySpacing;
    [-halfW + 0.24, halfW - 0.24].forEach((px) => {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.26, 0.52), mats.stoneTrim);
      plinth.position.set(px, 0.13, pz);
      const shaft = new THREE.Mesh(shaftGeo, mats.flutedStone);
      shaft.position.set(px, 0.26 + (wallH - 0.45) / 2, pz);
      const collar = new THREE.Mesh(collarGeo, mats.brass);
      collar.position.set(px, wallH - 0.18, pz);
      root.add(plinth, shaft, collar);
    });
  }

  // Aksen Gapura Nusantara bertingkat di ujung ruangan (mengapit portal)
  const gapuraZ = -depth / 2 + 0.24;
  [-1.78, 1.78].forEach((gx) => {
    const sign = Math.sign(gx);
    addWallBox(root, 0.78, 0.45, 0.34, gx + sign * 0.15, 0.225, gapuraZ, mats.stoneTrim);
    addWallBox(root, 0.64, 2.45, 0.3, gx + sign * 0.08, 1.67, gapuraZ, mats.stoneTrim);
    addWallBox(root, 0.68, 0.07, 0.34, gx + sign * 0.08, 1.6, gapuraZ, mats.brass);
    addWallBox(root, 0.68, 0.07, 0.34, gx + sign * 0.08, 2.85, gapuraZ, mats.brass);

    addWallBox(root, 0.82, 0.22, 0.34, gx + sign * 0.02, 3.0, gapuraZ, mats.stoneTrim);
    addWallBox(root, 0.58, 0.22, 0.28, gx - sign * 0.08, 3.22, gapuraZ, mats.stoneTrim);
    addWallBox(root, 0.36, 0.2, 0.22, gx - sign * 0.16, 3.43, gapuraZ, mats.brass);
  });

  addWallBox(root, 2.9, 0.22, 0.32, 0, 3.55, gapuraZ, mats.stoneTrim);
  addWallBox(root, 2.1, 0.2, 0.28, 0, 3.76, gapuraZ, mats.stoneTrim);
  addWallBox(root, 1.25, 0.18, 0.24, 0, 3.95, gapuraZ, mats.brass);
  const kemuncak = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.48, 4), mats.brass);
  kemuncak.rotation.y = Math.PI / 4;
  kemuncak.position.set(0, 4.24, gapuraZ);
  root.add(kemuncak);
}
