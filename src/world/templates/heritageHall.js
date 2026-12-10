import * as THREE from 'three';
import { getSunbeamGradientTexture, scaleBoxUVs, scalePlaneUVs, scaleShapeUVs } from '../textures.js';
import { addGoldAisleLines, addWallBox, buildPerimeterWalls } from './shared.js';

/**
 * Templat 1: Heritage Hall (zona0, zona11, zona14).
 * Balai beratap pelana dengan kuda-kuda kayu jati & jendela lengkung tinggi bercahaya.
 */
export function buildHeritageHall(ctx) {
  const { root, width, depth, mats, theme, skylightMat, sunbeamMats, godRayMeshes } = ctx;
  const wallH = 4.35;
  const peakY = 6.25;
  const rise = peakY - wallH;
  const halfW = width / 2;
  const slopeLen = Math.hypot(halfW, rise);
  const slopeAng = Math.atan2(rise, halfW);

  buildPerimeterWalls(root, width, depth, wallH, mats);
  addGoldAisleLines(root, width, depth, ctx.zone.portal.z, mats);

  // Plafon miring kiri & kanan + dinding segitiga ujung
  const roofGeoL = scalePlaneUVs(new THREE.PlaneGeometry(slopeLen + 0.1, depth), slopeLen / 3.2, depth / 3.2);
  const roofL = new THREE.Mesh(roofGeoL, mats.wall);
  roofL.position.set(-halfW / 2, wallH + rise / 2, 0);
  roofL.rotation.order = 'ZXY';
  roofL.rotation.set(Math.PI / 2, 0, slopeAng);
  root.add(roofL);

  const roofGeoR = scalePlaneUVs(new THREE.PlaneGeometry(slopeLen + 0.1, depth), slopeLen / 3.2, depth / 3.2);
  const roofR = new THREE.Mesh(roofGeoR, mats.wall);
  roofR.position.set(halfW / 2, wallH + rise / 2, 0);
  roofR.rotation.order = 'ZXY';
  roofR.rotation.set(Math.PI / 2, 0, -slopeAng);
  root.add(roofR);

  const gableShape = new THREE.Shape();
  gableShape.moveTo(-halfW, 0);
  gableShape.lineTo(halfW, 0);
  gableShape.lineTo(0, rise);
  gableShape.closePath();
  const gableGeo = scaleShapeUVs(new THREE.ShapeGeometry(gableShape), 3.4);
  [-depth / 2 + 0.05, depth / 2 - 0.05].forEach((gz, idx) => {
    const gable = new THREE.Mesh(gableGeo, mats.wall);
    gable.position.set(0, wallH, gz);
    if (idx === 1) gable.rotation.y = Math.PI;
    root.add(gable);
  });

  // Balok nok kayu jati di puncak
  addWallBox(root, 0.28, 0.28, depth, 0, peakY - 0.12, 0, mats.teak);

  const bayCount = Math.max(3, Math.round(depth / 4.2));
  const baySpacing = (depth - 1.2) / bayCount;
  const beamGeo = scaleBoxUVs(new THREE.BoxGeometry(slopeLen + 0.08, 0.22, 0.22), slopeLen, 0.22, 0.22, 2.5);
  const pilasterGeo = scaleBoxUVs(new THREE.BoxGeometry(0.18, wallH, 0.34), 0.18, wallH, 0.34, 2.5);
  const plinthGeo = scaleBoxUVs(new THREE.BoxGeometry(0.28, 0.92, 0.46), 0.28, 0.92, 0.46, 2.5);

  for (let i = 0; i <= bayCount; i++) {
    const pz = -depth / 2 + 0.6 + i * baySpacing;

    [-halfW + 0.18, halfW - 0.18].forEach((px) => {
      const pilaster = new THREE.Mesh(pilasterGeo, mats.teak);
      pilaster.position.set(px, wallH / 2, pz);
      const plinth = new THREE.Mesh(plinthGeo, mats.teak);
      plinth.position.set(px, 0.46, pz);
      root.add(pilaster, plinth);
    });

    if (i > 0 && i < bayCount) {
      const rafterL = new THREE.Mesh(beamGeo, mats.teak);
      rafterL.position.set(-halfW / 2, wallH + rise / 2 - 0.08, pz);
      rafterL.rotation.z = slopeAng;
      const rafterR = new THREE.Mesh(beamGeo, mats.teak);
      rafterR.position.set(halfW / 2, wallH + rise / 2 - 0.08, pz);
      rafterR.rotation.z = -slopeAng;
      root.add(rafterL, rafterR);
    }
  }

  // Bingkai dinding kuningan (kiri) & jendela lengkung tinggi + berkas cahaya (kanan)
  const beamTex = getSunbeamGradientTexture();
  const sunbeamMat = new THREE.MeshBasicMaterial({
    color: theme.skylight,
    map: beamTex,
    transparent: true,
    opacity: 0.17,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  sunbeamMats.push(sunbeamMat);

  const archShape = new THREE.Shape();
  const winW = Math.min(1.65, baySpacing * 0.56);
  const winRectH = 2.05;
  const winR = winW / 2;
  archShape.moveTo(-winR, 0);
  archShape.lineTo(winR, 0);
  archShape.lineTo(winR, winRectH);
  archShape.absarc(0, winRectH, winR, 0, Math.PI, false);
  archShape.closePath();
  const winGlassGeo = new THREE.ShapeGeometry(archShape, 16);

  const bayPanelW = Math.max(1.2, baySpacing - 0.68);
  const beamW = Math.max(1.4, winW + 0.4);
  const beamLen = Math.hypot(width * 0.65, 3.9);
  const beamPlaneGeo = new THREE.PlaneGeometry(beamW, beamLen);

  for (let i = 0; i < bayCount; i++) {
    const cz = -depth / 2 + 0.6 + (i + 0.5) * baySpacing;

    const leftX = -halfW + 0.16;
    const panelH = 2.55;
    const panelCenterY = 2.25;
    addWallBox(root, 0.03, 0.045, bayPanelW, leftX, panelCenterY + panelH / 2, cz, mats.brass);
    addWallBox(root, 0.03, 0.045, bayPanelW, leftX, panelCenterY - panelH / 2, cz, mats.brass);
    addWallBox(root, 0.03, panelH, 0.045, leftX, panelCenterY, cz - bayPanelW / 2, mats.brass);
    addWallBox(root, 0.03, panelH, 0.045, leftX, panelCenterY, cz + bayPanelW / 2, mats.brass);

    const rightX = halfW - 0.165;
    const winGlass = new THREE.Mesh(winGlassGeo, skylightMat);
    winGlass.position.set(rightX, 1.05, cz);
    winGlass.rotation.y = -Math.PI / 2;
    root.add(winGlass);

    addWallBox(root, 0.08, 0.1, winW + 0.18, rightX - 0.02, 1.03, cz, mats.stoneTrim);
    addWallBox(root, 0.05, winRectH, 0.06, rightX - 0.02, 1.05 + winRectH / 2, cz - winR, mats.teak);
    addWallBox(root, 0.05, winRectH, 0.06, rightX - 0.02, 1.05 + winRectH / 2, cz + winR, mats.teak);
    addWallBox(root, 0.04, winRectH + winR * 0.85, 0.04, rightX - 0.03, 1.05 + (winRectH + winR * 0.85) / 2, cz, mats.teak);
    addWallBox(root, 0.04, 0.04, winW, rightX - 0.03, 2.2, cz, mats.teak);
    addWallBox(root, 0.04, 0.04, winW, rightX - 0.03, 3.05, cz, mats.teak);

    const archFrame = new THREE.Mesh(new THREE.TorusGeometry(winR + 0.03, 0.045, 6, 18, Math.PI), mats.teak);
    archFrame.position.set(rightX - 0.02, 1.05 + winRectH, cz);
    archFrame.rotation.y = -Math.PI / 2;
    root.add(archFrame);

    const sunbeam = new THREE.Mesh(beamPlaneGeo, sunbeamMat);
    const beamTilt = 0.82;
    const beamDirX = Math.sin(beamTilt);
    const beamDirY = Math.cos(beamTilt);
    sunbeam.position.set(
      rightX - 0.1 - beamDirX * (beamLen * 0.45),
      3.55 - beamDirY * (beamLen * 0.45),
      cz
    );
    sunbeam.rotation.order = 'YXZ';
    sunbeam.rotation.set(beamTilt, Math.PI / 2, 0);
    root.add(sunbeam);
    godRayMeshes?.push(sunbeam);
  }
}
