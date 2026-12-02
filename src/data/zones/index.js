import { zona0Pembukaan } from './zona0_pembukaan.js';
import { zona1Bab1 } from './zona1_bab1.js';
import { zona2Bab2 } from './zona2_bab2.js';
import { zona3aBab3Mandat } from './zona3a_bab3_mandat.js';
import { zona3bBab3Pemilu } from './zona3b_bab3_pemilu.js';
import { zona3cBab3Krisis } from './zona3c_bab3_krisis.js';
import { zona3dBab3Kewenangan } from './zona3d_bab3_kewenangan.js';

export const ZONES = [
  zona0Pembukaan,
  zona1Bab1,
  zona2Bab2,
  zona3aBab3Mandat,
  zona3bBab3Pemilu,
  zona3cBab3Krisis,
  zona3dBab3Kewenangan
];

export function getZoneById(id) {
  return ZONES.find((z) => z.id === id) || ZONES[0];
}
