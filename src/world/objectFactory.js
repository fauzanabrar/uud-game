import * as THREE from 'three';
import { createGoldenParticleAura, stdMat } from './objects/helpers.js';
import { preambleAndStateBuilders } from './objects/preambleAndState.js';
import { executiveAndCabinetBuilders } from './objects/executiveAndCabinet.js';
import { legislatureAndRegionsBuilders } from './objects/legislatureAndRegions.js';
import { financeAndAuditBuilders } from './objects/financeAndAudit.js';
import { judiciaryAndTerritoryBuilders } from './objects/judiciaryAndTerritory.js';
import { rightsAndSocietyBuilders } from './objects/rightsAndSociety.js';
import { symbolsAndAmendmentsBuilders } from './objects/symbolsAndAmendments.js';

/**
 * Registri gabungan seluruh 89 builder benda mnemonik 3D.
 * Untuk menambah atau mengubah bentuk benda suatu pasal, buka file modul bab terkait di `src/world/objects/`.
 */
const BUILDERS = {
  ...preambleAndStateBuilders,
  ...executiveAndCabinetBuilders,
  ...legislatureAndRegionsBuilders,
  ...financeAndAuditBuilders,
  ...judiciaryAndTerritoryBuilders,
  ...rightsAndSocietyBuilders,
  ...symbolsAndAmendmentsBuilders
};

export const MNEMONIC_BUILDER_KEYS = Object.freeze(Object.keys(BUILDERS));

const AIRBORNE_TYPES = new Set([
  'broken_chain',
  'twin_assembly',
  'inauguration_sash',
  'five_year_dial',
  'ky_ethics_shield',
  'honor_medals',
  'non_derogable_diamond'
]);

/**
 * Menyelaraskan ketinggian dasar objek 3D agar bertumpu tepat di atas podium
 * (atau melayang tipis untuk objek bertipe `AIRBORNE_TYPES`).
 */
function normalizeObjectSeating(innerGroup, animateFn, type) {
  let minY = Infinity;
  const box = new THREE.Box3();
  const sampleTimes = [0, 0.8, 1.6, 2.4];
  for (let i = 0; i < sampleTimes.length; i++) {
    animateFn(sampleTimes[i]);
    innerGroup.updateMatrixWorld(true);
    box.setFromObject(innerGroup);
    if (Number.isFinite(box.min.y) && box.min.y < minY) {
      minY = box.min.y;
    }
  }
  animateFn(0);

  const outer = new THREE.Group();
  if (Number.isFinite(minY)) {
    const targetMinY = AIRBORNE_TYPES.has(type) ? -0.35 : -0.57;
    innerGroup.position.y += targetMinY - minY;
  }
  outer.add(innerGroup);
  return outer;
}

/**
 * Membangun mesh 3D mnemonik beserta fungsi animasi dan aura partikel emas untuk satu podium.
 *
 * @param {string} type - Nama `meshType` pada data lokus zona.
 * @param {string} accentColor - Warna aksen zona dalam format hex.
 * @returns {{ group: THREE.Group, animate: (time: number) => void, particles: ReturnType<typeof createGoldenParticleAura> }}
 */
export function createMnemonicMesh(type, accentColor) {
  const builder = BUILDERS[type];
  const particles = createGoldenParticleAura(7);

  if (builder) {
    const built = builder(accentColor);
    const group = normalizeObjectSeating(built.group, built.animate, type);
    return {
      group,
      animate: built.animate,
      particles
    };
  }

  // Fallback kristal oktahedron jika meshType belum terdaftar
  const inner = new THREE.Group();
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 0),
    stdMat(accentColor, accentColor, 0.16)
  );
  inner.add(crystal);
  const animate = (t) => {
    crystal.rotation.y = t * 1.1;
    crystal.position.y = Math.sin(t * 2.2) * 0.08;
  };
  const group = normalizeObjectSeating(inner, animate, type);
  return {
    group,
    animate,
    particles
  };
}
