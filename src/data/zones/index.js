import { zona0Pembukaan } from './zona0_pembukaan.js';
import { zona1Bab1 } from './zona1_bab1.js';
import { zona2Bab2 } from './zona2_bab2.js';
import { zona3aBab3Mandat } from './zona3a_bab3_mandat.js';
import { zona3bBab3Pemilu } from './zona3b_bab3_pemilu.js';
import { zona3cBab3Krisis } from './zona3c_bab3_krisis.js';
import { zona3dBab3Kewenangan } from './zona3d_bab3_kewenangan.js';
import { zona4Bab45Kabinet } from './zona4_bab4_5_kabinet.js';
import { zona5Bab6Pemda } from './zona5_bab6_pemda.js';
import { zona6Bab7Dpr } from './zona6_bab7_dpr.js';
import { zona7Bab7abDpdPemilu } from './zona7_bab7ab_dpd_pemilu.js';
import { zona8Bab8Keuangan } from './zona8_bab8_keuangan.js';
import { zona9Bab8aBpk } from './zona9_bab8a_bpk.js';
import { zona10Bab9KehakimanWilayah } from './zona10_bab9_kehakiman_wilayah.js';
import { zona11Bab10Warganegara } from './zona11_bab10_warganegara.js';
import { zona12aBab10aHamDasar } from './zona12a_bab10a_ham_dasar.js';
import { zona12bBab10aHamSosial } from './zona12b_bab10a_ham_sosial.js';
import { zona13Bab1112AgamaHankam } from './zona13_bab11_12_agama_hankam.js';
import { zona14Bab1314PendEkonomi } from './zona14_bab13_14_pend_ekonomi.js';
import { zona15Bab15SimbolNegara } from './zona15_bab15_simbol_negara.js';
import { zona16Bab16AturanPenutup } from './zona16_bab16_aturan_penutup.js';

export const ZONES = [
  zona0Pembukaan,
  zona1Bab1,
  zona2Bab2,
  zona3aBab3Mandat,
  zona3bBab3Pemilu,
  zona3cBab3Krisis,
  zona3dBab3Kewenangan,
  zona4Bab45Kabinet,
  zona5Bab6Pemda,
  zona6Bab7Dpr,
  zona7Bab7abDpdPemilu,
  zona8Bab8Keuangan,
  zona9Bab8aBpk,
  zona10Bab9KehakimanWilayah,
  zona11Bab10Warganegara,
  zona12aBab10aHamDasar,
  zona12bBab10aHamSosial,
  zona13Bab1112AgamaHankam,
  zona14Bab1314PendEkonomi,
  zona15Bab15SimbolNegara,
  zona16Bab16AturanPenutup
];

export const ALL_LOCI = ZONES.flatMap((z) => z.loci);

const ZONE_BY_ID = new Map(ZONES.map((z) => [z.id, z]));
const LOCUS_ENTRY_BY_ID = new Map();
ZONES.forEach((zone) => {
  zone.loci.forEach((locus) => {
    LOCUS_ENTRY_BY_ID.set(locus.id, { zone, locus });
  });
});

export function getZoneById(id) {
  return ZONE_BY_ID.get(id) || ZONES[0];
}

export function findLocusEntry(locusId) {
  return LOCUS_ENTRY_BY_ID.get(locusId) || null;
}
