import * as THREE from 'three';
import { mixColors } from '../themes.js';
import {
  getBrushedBrassTexture,
  getDarkMarbleTexture,
  getFlutedBumpTexture,
  getNeutralMarbleFloorTexture,
  getNeutralMarbleWallTexture,
  getTeakWoodTexture,
  scaleBoxUVs,
  scalePlaneUVs
} from '../textures.js';

/**
 * Membuat kumpulan material arsitektur bersama untuk satu ruangan zona.
 */
export function createSharedMaterialSet(zone, theme) {
  const floorNeutralTex = getNeutralMarbleFloorTexture();
  const wallNeutralTex = getNeutralMarbleWallTexture();
  const darkMarbleTex = getDarkMarbleTexture();
  const teakTex = getTeakWoodTexture();
  const brassTex = getBrushedBrassTexture();
  const flutedBump = getFlutedBumpTexture();

  const floorColor = zone.room?.floorColor || theme.floorColor;
  const wallColor = zone.room?.wallColor || theme.wallColor;

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorNeutralTex,
    roughness: 0.36,
    metalness: 0.06
  });
  floorMat.color.set(floorColor);

  const wallMat = new THREE.MeshStandardMaterial({
    map: wallNeutralTex,
    roughness: 0.7,
    metalness: 0.04
  });
  wallMat.color.set(wallColor);

  return {
    floor: floorMat,
    wall: wallMat,
    stoneTrim: new THREE.MeshStandardMaterial({
      color: mixColors(wallColor, '#f4f3ef', 0.26),
      map: wallNeutralTex,
      roughness: 0.62,
      metalness: 0.05
    }),
    flutedStone: new THREE.MeshStandardMaterial({
      color: mixColors(wallColor, '#f6f5f2', 0.36),
      map: wallNeutralTex,
      bumpMap: flutedBump,
      bumpScale: 0.032,
      roughness: 0.58,
      metalness: 0.04
    }),
    teak: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: teakTex,
      roughness: 0.56,
      metalness: 0.06
    }),
    darkWood: new THREE.MeshStandardMaterial({
      color: '#8f6c53',
      map: teakTex,
      roughness: 0.52,
      metalness: 0.08
    }),
    darkMarble: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: darkMarbleTex,
      roughness: 0.28,
      metalness: 0.12
    }),
    brass: new THREE.MeshStandardMaterial({
      color: '#f5d284',
      map: brassTex,
      emissive: '#785116',
      emissiveIntensity: 0.08,
      roughness: 0.3,
      metalness: 0.72
    }),
    banner: new THREE.MeshStandardMaterial({
      color: theme.bannerColor,
      roughness: 0.85,
      metalness: 0.04,
      side: THREE.DoubleSide
    }),
    accentTrim: new THREE.MeshStandardMaterial({
      color: theme.accent,
      emissive: theme.accent,
      emissiveIntensity: 0.14,
      roughness: 0.36,
      metalness: 0.32
    })
  };
}

export function addWallBox(parent, w, h, d, x, y, z, mat) {
  const geo = scaleBoxUVs(new THREE.BoxGeometry(w, h, d), w, h, d, 3.4);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function buildPerimeterWalls(root, width, depth, wallHeight, mats) {
  const floorGeo = scalePlaneUVs(new THREE.PlaneGeometry(width, depth), width / 3.0, depth / 3.0);
  const floor = new THREE.Mesh(floorGeo, mats.floor);
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);

  addWallBox(root, width, wallHeight, 0.3, 0, wallHeight / 2, -depth / 2, mats.wall);
  addWallBox(root, width, wallHeight, 0.3, 0, wallHeight / 2, depth / 2, mats.wall);
  addWallBox(root, 0.3, wallHeight, depth, -width / 2, wallHeight / 2, 0, mats.wall);
  addWallBox(root, 0.3, wallHeight, depth, width / 2, wallHeight / 2, 0, mats.wall);

  // Lis dasar (baseboard) & cornice atas
  [
    { w: width, d: 0.14, x: 0, z: -depth / 2 + 0.16 },
    { w: width, d: 0.14, x: 0, z: depth / 2 - 0.16 },
    { w: 0.14, d: depth, x: -width / 2 + 0.16, z: 0 },
    { w: 0.14, d: depth, x: width / 2 - 0.16, z: 0 }
  ].forEach(({ w, d, x, z }) => {
    addWallBox(root, w, 0.24, d, x, 0.12, z, mats.stoneTrim);
    addWallBox(root, w, 0.16, d, x, wallHeight - 0.08, z, mats.stoneTrim);
  });
}

export function addGoldAisleLines(root, width, depth, portalZ, mats) {
  const aisleHalf = Math.min(1.05, width * 0.12);
  const lineLen = depth - 1.2;
  const lineGeo = new THREE.PlaneGeometry(0.06, lineLen);
  [-aisleHalf, aisleHalf].forEach((lx) => {
    const line = new THREE.Mesh(lineGeo, mats.brass);
    line.rotation.x = -Math.PI / 2;
    line.position.set(lx, 0.006, 0);
    root.add(line);
  });

  // Garis lintang depan portal
  const crossGeo = new THREE.PlaneGeometry(aisleHalf * 2 + 0.6, 0.06);
  const cross = new THREE.Mesh(crossGeo, mats.brass);
  cross.rotation.x = -Math.PI / 2;
  cross.position.set(0, 0.007, portalZ + 1.15);
  root.add(cross);
}

export function createChevronGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.14);
  shape.lineTo(0.15, 0.04);
  shape.lineTo(0.09, 0.1);
  shape.lineTo(0, -0.02);
  shape.lineTo(-0.09, 0.1);
  shape.lineTo(-0.15, 0.04);
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}
