import * as THREE from 'three';
import { mixColors } from '../themes.js';
import { getSunbeamGradientTexture, scalePlaneUVs } from '../textures.js';
import { addGoldAisleLines, addWallBox, buildPerimeterWalls } from './shared.js';

/**
 * Templat 4: Executive Archive (zona3a..3d, zona4, zona8, zona9).
 * Ruang arsip kayu gelap dengan kolom kuningan, rak arsip dinding, dan lampu sorot tiap podium.
 */
export function buildExecutiveArchive(ctx) {
  const { root, width, depth, zone, mats, skylightMat, spotBeamMats, godRayMeshes } = ctx;
  const wallH = 4.35;
  const halfW = width / 2;

  buildPerimeterWalls(root, width, depth, wallH, mats);
  addGoldAisleLines(root, width, depth, zone.portal.z, mats);

  const ceilGeo = scalePlaneUVs(new THREE.PlaneGeometry(width, depth), width / 3.0, depth / 3.0);
  const ceil = new THREE.Mesh(ceilGeo, mats.darkWood);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = wallH;
  root.add(ceil);

  const skyStrip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, depth - 2.4), skylightMat);
  skyStrip.position.set(0, wallH - 0.03, 0);
  root.add(skyStrip);

  const bayCount = Math.max(3, Math.round(depth / 3.5));
  const baySpacing = (depth - 1.2) / bayCount;
  for (let i = 1; i < bayCount; i++) {
    const bz = -depth / 2 + 0.6 + i * baySpacing;
    addWallBox(root, width - 0.3, 0.18, 0.24, 0, wallH - 0.09, bz, mats.darkWood);
  }

  addWallBox(root, 0.1, 1.32, depth - 0.4, -halfW + 0.17, 0.66, 0, mats.darkWood);
  addWallBox(root, 0.1, 1.32, depth - 0.4, halfW - 0.17, 0.66, 0, mats.darkWood);
  addWallBox(root, 0.12, 0.05, depth - 0.4, -halfW + 0.18, 1.33, 0, mats.brass);
  addWallBox(root, 0.12, 0.05, depth - 0.4, halfW - 0.18, 1.33, 0, mats.brass);

  const colGeo = new THREE.CylinderGeometry(0.11, 0.13, wallH - 0.36, 12);
  const pedGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);

  for (let i = 0; i <= bayCount; i++) {
    const pz = -depth / 2 + 0.6 + i * baySpacing;
    [-halfW + 0.2, halfW - 0.2].forEach((px) => {
      const ped = new THREE.Mesh(pedGeo, mats.darkMarble);
      ped.position.set(px, 0.16, pz);
      const col = new THREE.Mesh(colGeo, mats.brass);
      col.position.set(px, 0.32 + (wallH - 0.36) / 2, pz);
      const cap = new THREE.Mesh(pedGeo, mats.brass);
      cap.scale.y = 0.5;
      cap.position.set(px, wallH - 0.12, pz);
      root.add(ped, col, cap);
    });

    if (i < bayCount) {
      const cz = pz + baySpacing / 2;
      const shelfW = Math.max(0.9, baySpacing - 0.56);
      [-halfW + 0.17, halfW - 0.17].forEach((px) => {
        addWallBox(root, 0.08, 2.35, shelfW, px, 2.55, cz, mats.darkWood);
        [1.95, 2.55, 3.15].forEach((sy) => {
          addWallBox(root, 0.11, 0.04, shelfW - 0.14, px, sy, cz, mats.brass);
        });
      });
    }
  }

  // Tata lampu sorot hangat terarah di tiap lokus
  const coneGeo = new THREE.ConeGeometry(1.18, 3.2, 16, 1, true);
  const fixtureGeo = new THREE.CylinderGeometry(0.16, 0.22, 0.22, 12);
  const bulbGeo = new THREE.CircleGeometry(0.16, 12);
  const poolGeo = new THREE.CircleGeometry(1.12, 24);
  const beamTex = getSunbeamGradientTexture();

  const coneMat = new THREE.MeshBasicMaterial({
    color: mixColors('#ffe3a8', ctx.theme.skylight, 0.45),
    map: beamTex,
    transparent: true,
    opacity: 0.11,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const poolMat = new THREE.MeshBasicMaterial({
    color: mixColors('#ffd98e', ctx.theme.skylight, 0.4),
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff3c4' });
  spotBeamMats.push(coneMat, poolMat);

  zone.loci.forEach((locus) => {
    const [lx, , lz] = locus.position;
    const housing = new THREE.Mesh(fixtureGeo, mats.brass);
    housing.position.set(lx, wallH - 0.14, lz);

    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set(lx, wallH - 0.255, lz);

    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(lx, wallH - 1.82, lz);

    const pool = new THREE.Mesh(poolGeo, poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(lx, 0.009, lz);

    root.add(housing, bulb, cone, pool);
    godRayMeshes?.push(cone, pool);
  });
}
