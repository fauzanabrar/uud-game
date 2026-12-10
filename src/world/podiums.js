import * as THREE from 'three';
import { createMnemonicMesh } from './objectFactory.js';
import { mixColors } from './themes.js';
import {
  getBrushedBrassTexture,
  getFloorRingGlowTexture,
  getPortalGlowTexture,
  createPortalSignTexture
} from './textures.js';
import { createChevronGeometry } from './templates/shared.js';

/**
 * Membangun jalur panduan lantai berurutan (garis + chevron) khusus Mode Eksplorasi.
 */
export function buildExploreGuidePath(root, zone, theme) {
  const guideGroup = new THREE.Group();
  const waypoints = [
    new THREE.Vector3(zone.spawn.x, 0, zone.spawn.z),
    ...zone.loci.map((l) => new THREE.Vector3(l.position[0], 0, l.position[2])),
    new THREE.Vector3(zone.portal.x, 0, zone.portal.z + 0.18)
  ];

  const stripMat = new THREE.MeshStandardMaterial({
    color: theme.accent,
    emissive: theme.accent,
    emissiveIntensity: 0.26,
    roughness: 0.36
  });
  const stripBorderMat = new THREE.MeshBasicMaterial({ color: theme.guideBorder });
  const chevronGeo = createChevronGeometry();
  const chevronMat = new THREE.MeshBasicMaterial({ color: '#fff8e7' });

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.1) continue;

    const segGroup = new THREE.Group();
    segGroup.position.set((a.x + b.x) / 2, 0.012, (a.z + b.z) / 2);
    segGroup.rotation.y = Math.atan2(dx, dz);

    const border = new THREE.Mesh(new THREE.PlaneGeometry(0.38, len), stripBorderMat);
    border.rotation.x = -Math.PI / 2;
    const core = new THREE.Mesh(new THREE.PlaneGeometry(0.24, len), stripMat);
    core.rotation.x = -Math.PI / 2;
    core.position.y = 0.003;
    segGroup.add(border, core);

    const arrowCount = Math.max(1, Math.floor(len / 2.2));
    for (let k = 1; k <= arrowCount; k++) {
      const zOff = -len / 2 + (len * k) / (arrowCount + 1);
      const arrow = new THREE.Mesh(chevronGeo, chevronMat);
      arrow.rotation.x = -Math.PI / 2;
      arrow.position.set(0, 0.008, zOff);
      segGroup.add(arrow);
    }

    guideGroup.add(segGroup);
  }

  root.add(guideGroup);
  return guideGroup;
}

/**
 * Membangun seluruh podium oktagonal marmer gelap beserta plakat, cincin status,
 * cincin lantai bercahaya, dan objek 3D mnemonik di atasnya.
 */
export function buildUpgradedPodiums(ctx) {
  const { root, zone, mats, theme, podiumStates, animations, interactables, obstacles } = ctx;

  const branchTrimMat = new THREE.MeshStandardMaterial({
    color: '#e5b85c',
    map: getBrushedBrassTexture(),
    emissive: '#a16207',
    emissiveIntensity: 0.18,
    roughness: 0.28,
    metalness: 0.72
  });
  const abolishedTrimMat = new THREE.MeshStandardMaterial({
    color: '#b91c1c',
    emissive: '#991b1b',
    emissiveIntensity: 0.18,
    roughness: 0.4,
    metalness: 0.22
  });

  const plinthGeo = new THREE.CylinderGeometry(0.7, 0.74, 0.12, 8);
  const lowerBrassGeo = new THREE.CylinderGeometry(0.62, 0.66, 0.06, 8);
  const stepNeckGeo = new THREE.CylinderGeometry(0.57, 0.6, 0.05, 8);
  const shaftGeo = new THREE.CylinderGeometry(0.52, 0.55, 0.54, 8);
  const upperBrassGeo = new THREE.CylinderGeometry(0.6, 0.55, 0.06, 8);
  const topCapGeo = new THREE.CylinderGeometry(0.65, 0.62, 0.11, 8);
  const statusRingGeo = new THREE.TorusGeometry(0.58, 0.02, 8, 24);
  const plaqueGeo = new THREE.PlaneGeometry(0.38, 0.145);
  const floorRingGeo = new THREE.RingGeometry(0.81, 0.94, 40);
  const floorHaloGeo = new THREE.RingGeometry(0.72, 1.12, 40);
  const hitboxGeo = new THREE.CylinderGeometry(0.88, 0.88, 2.35, 8);
  const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
  const floorGlowTex = getFloorRingGlowTexture();

  const octAlign = Math.PI / 8;

  zone.loci.forEach((locus) => {
    const [px, , pz] = locus.position;
    const podiumGroup = new THREE.Group();
    podiumGroup.position.set(px, 0, pz);

    const isAbolished = Boolean(locus.isAbolished);
    const colMat = isAbolished ? mats.darkMarble.clone() : mats.darkMarble;

    const plinth = new THREE.Mesh(plinthGeo, mats.darkMarble);
    plinth.position.y = 0.06;
    plinth.rotation.y = octAlign;

    const lowerBrass = new THREE.Mesh(lowerBrassGeo, mats.brass);
    lowerBrass.position.y = 0.15;
    lowerBrass.rotation.y = octAlign;

    const stepNeck = new THREE.Mesh(stepNeckGeo, mats.darkMarble);
    stepNeck.position.y = 0.205;
    stepNeck.rotation.y = octAlign;

    const shaft = new THREE.Mesh(shaftGeo, colMat);
    shaft.position.y = 0.5;
    shaft.rotation.y = octAlign;

    const upperBrass = new THREE.Mesh(upperBrassGeo, mats.brass);
    upperBrass.position.y = 0.8;
    upperBrass.rotation.y = octAlign;

    const topCap = new THREE.Mesh(topCapGeo, mats.darkMarble);
    topCap.position.y = 0.885;
    topCap.rotation.y = octAlign;

    podiumGroup.add(plinth, lowerBrass, stepNeck, shaft, upperBrass, topCap);

    if (locus.isAmendmentBranch) {
      const midLower = new THREE.Mesh(new THREE.CylinderGeometry(0.555, 0.565, 0.032, 8), branchTrimMat);
      midLower.position.y = 0.245;
      midLower.rotation.y = octAlign;
      const midUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.545, 0.032, 8), branchTrimMat);
      midUpper.position.y = 0.755;
      midUpper.rotation.y = octAlign;
      podiumGroup.add(midLower, midUpper);
    }

    let abolishedTrimGroup = null;
    if (isAbolished) {
      abolishedTrimGroup = new THREE.Group();
      const diagGeo = new THREE.BoxGeometry(0.42, 0.038, 0.03);
      [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ang) => {
        const ribA = new THREE.Mesh(diagGeo, abolishedTrimMat);
        ribA.position.set(Math.sin(ang) * 0.5, 0.5, Math.cos(ang) * 0.5);
        ribA.rotation.y = ang;
        ribA.rotation.z = 0.45;
        const ribB = new THREE.Mesh(diagGeo, branchTrimMat);
        ribB.position.set(Math.sin(ang) * 0.5, 0.5, Math.cos(ang) * 0.5);
        ribB.rotation.y = ang;
        ribB.rotation.z = -0.45;
        abolishedTrimGroup.add(ribA, ribB);
      });
      podiumGroup.add(abolishedTrimGroup);
    }

    const ringMat = new THREE.MeshStandardMaterial({
      color: '#3b82f6',
      emissive: '#2563eb',
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.14
    });
    const statusRing = new THREE.Mesh(statusRingGeo, ringMat);
    statusRing.rotation.x = Math.PI / 2;
    statusRing.position.y = 0.945;
    podiumGroup.add(statusRing);

    const floorRingMat = new THREE.MeshBasicMaterial({
      color: '#fde68a',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const floorHaloMat = new THREE.MeshBasicMaterial({
      color: '#fbbf24',
      map: floorGlowTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const floorRingGroup = new THREE.Group();
    const floorRingMesh = new THREE.Mesh(floorRingGeo, floorRingMat);
    floorRingMesh.rotation.x = -Math.PI / 2;
    floorRingMesh.position.y = 0.016;
    const floorHaloMesh = new THREE.Mesh(floorHaloGeo, floorHaloMat);
    floorHaloMesh.rotation.x = -Math.PI / 2;
    floorHaloMesh.position.y = 0.013;
    floorRingGroup.add(floorHaloMesh, floorRingMesh);
    podiumGroup.add(floorRingGroup);

    const plaqueMat = new THREE.MeshBasicMaterial({ map: null });
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ang) => {
      const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaque.position.set(Math.sin(ang) * 0.498, 0.51, Math.cos(ang) * 0.498);
      plaque.rotation.y = ang;
      podiumGroup.add(plaque);
    });

    const { group: objGroup, animate, particles } = createMnemonicMesh(locus.meshType, theme.accent);
    objGroup.position.y = 1.64;
    podiumGroup.add(objGroup);
    if (particles?.points) {
      particles.points.position.y = 1.56;
      podiumGroup.add(particles.points);
    }
    animations.push(animate);

    const hitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
    hitbox.position.y = 1.25;
    hitbox.userData = { kind: 'locus', locus };
    podiumGroup.add(hitbox);

    podiumStates.set(locus.id, {
      px,
      pz,
      plaqueMat,
      ringMat,
      floorRingGroup,
      floorRingMat,
      floorHaloMat,
      floorGlowAlpha: 0,
      objGroup,
      particles,
      code: locus.code,
      order: locus.order,
      isAmendmentBranch: Boolean(locus.isAmendmentBranch),
      isAbolished,
      abolishedBodyMat: isAbolished ? colMat : null,
      abolishedTrimGroup,
      plaqueKey: null,
      ringColor: '#3b82f6',
      baseEmissive: 0.65,
      pulseRing: false,
      flashColor: null,
      flashUntil: 0,
      focusScale: 1
    });

    interactables.push(hitbox);
    obstacles.push({ x: px, z: pz, r: 0.88 });
    root.add(podiumGroup);
  });
}

/**
 * Membangun gerbang portal lengkung untuk berpindah ke zona berikutnya.
 */
export function buildArchedPortal(ctx) {
  const { root, zone, mats, theme, interactables } = ctx;
  const portalGroup = new THREE.Group();
  portalGroup.position.set(zone.portal.x, 0, zone.portal.z + 0.18);

  const jambH = 2.15;
  const archR = 1.04;

  const postGeo = new THREE.BoxGeometry(0.32, jambH, 0.34);
  const leftPost = new THREE.Mesh(postGeo, mats.stoneTrim);
  const rightPost = new THREE.Mesh(postGeo, mats.stoneTrim);
  leftPost.position.set(-archR - 0.14, jambH / 2, 0);
  rightPost.position.set(archR + 0.14, jambH / 2, 0);

  const outerArch = new THREE.Mesh(
    new THREE.TorusGeometry(archR + 0.14, 0.17, 10, 28, Math.PI),
    mats.stoneTrim
  );
  outerArch.position.set(0, jambH, 0);

  const glowFrameMat = new THREE.MeshStandardMaterial({
    color: '#fde68a',
    emissive: '#f5b942',
    emissiveIntensity: 1.25,
    roughness: 0.25,
    metalness: 0.45
  });
  const innerGlowArch = new THREE.Mesh(
    new THREE.TorusGeometry(archR - 0.01, 0.052, 8, 28, Math.PI),
    glowFrameMat
  );
  innerGlowArch.position.set(0, jambH, 0.04);

  const stripGeo = new THREE.BoxGeometry(0.08, jambH, 0.1);
  const leftGlowStrip = new THREE.Mesh(stripGeo, glowFrameMat);
  const rightGlowStrip = new THREE.Mesh(stripGeo, glowFrameMat);
  leftGlowStrip.position.set(-archR + 0.01, jambH / 2, 0.04);
  rightGlowStrip.position.set(archR - 0.01, jambH / 2, 0.04);

  const archCoreShape = new THREE.Shape();
  archCoreShape.moveTo(-archR + 0.02, 0);
  archCoreShape.lineTo(archR - 0.02, 0);
  archCoreShape.lineTo(archR - 0.02, jambH);
  archCoreShape.absarc(0, jambH, archR - 0.02, 0, Math.PI, false);
  archCoreShape.closePath();

  const portalCoreGeo = new THREE.ExtrudeGeometry(archCoreShape, {
    depth: 0.08,
    bevelEnabled: false,
    curveSegments: 20
  });
  portalCoreGeo.translate(0, 0, -0.04);

  const portalCoreMat = new THREE.MeshStandardMaterial({
    color: mixColors(theme.accent, '#fff1cc', 0.45),
    map: getPortalGlowTexture(),
    emissive: '#f5c25b',
    emissiveIntensity: 0.72,
    transparent: true,
    opacity: 0.68,
    roughness: 0.22
  });
  const portalCore = new THREE.Mesh(portalCoreGeo, portalCoreMat);
  portalCore.userData = { kind: 'portal', nextZoneId: zone.nextZoneId, label: zone.portal.label };

  const signW = 1.5;
  const signH = 0.42;
  const signY = 2.46;
  const signZ = 0.08;

  const rodGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.56, 6);
  const rodL = new THREE.Mesh(rodGeo, mats.brass);
  const rodR = new THREE.Mesh(rodGeo, mats.brass);
  rodL.position.set(-0.56, signY + 0.36, signZ - 0.02);
  rodR.position.set(0.56, signY + 0.36, signZ - 0.02);

  const signBack = new THREE.Mesh(new THREE.BoxGeometry(signW + 0.08, signH + 0.08, 0.06), mats.brass);
  signBack.position.set(0, signY, signZ - 0.02);

  const signMat = new THREE.MeshBasicMaterial({ map: createPortalSignTexture(zone.portal.label) });
  const signFront = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), signMat);
  signFront.position.set(0, signY, signZ + 0.016);

  portalGroup.add(
    leftPost,
    rightPost,
    outerArch,
    innerGlowArch,
    leftGlowStrip,
    rightGlowStrip,
    portalCore,
    rodL,
    rodR,
    signBack,
    signFront
  );

  interactables.push(portalCore);
  root.add(portalGroup);

  return { mat: portalCoreMat, frameMat: glowFrameMat, mesh: portalCore };
}
