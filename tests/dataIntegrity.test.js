import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { ZONES, ALL_LOCI, getZoneById, findLocusEntry } from '../src/data/zones/index.js';
import { TWK_CASES, getTwkCasesByZone, getTwkCaseById } from '../src/data/twkCases.js';
import { MNEMONIC_BUILDER_KEYS } from '../src/world/objectFactory.js';

test('Semua zona memiliki ID unik, portal valid, dan koordinat spawn valid', () => {
  assert.equal(ZONES.length, 21);
  const zoneIds = new Set(ZONES.map((z) => z.id));
  assert.equal(zoneIds.size, ZONES.length, 'Ditemukan ID zona duplikat');

  for (const zone of ZONES) {
    assert.ok(zone.id && typeof zone.id === 'string');
    assert.ok(zone.title && typeof zone.title === 'string');
    assert.ok(zone.room && zone.room.width > 0 && zone.room.depth > 0);
    assert.ok(zone.spawn && typeof zone.spawn.x === 'number' && typeof zone.spawn.z === 'number');
    assert.ok(zone.portal && zone.portal.label);
    if (zone.nextZoneId) {
      assert.ok(zoneIds.has(zone.nextZoneId), `nextZoneId "${zone.nextZoneId}" di ${zone.id} tidak ditemukan`);
    }
    assert.equal(getZoneById(zone.id).id, zone.id);
  }
});

test('Semua 89 lokus unik, lengkap field wajib, dan memiliki meshType 3D yang terdaftar', () => {
  assert.equal(ALL_LOCI.length, 89);
  const locusIds = new Set();
  const builderSet = new Set(MNEMONIC_BUILDER_KEYS);

  for (const zone of ZONES) {
    assert.ok(Array.isArray(zone.loci) && zone.loci.length > 0, `Zona ${zone.id} tidak punya lokus`);
    for (const locus of zone.loci) {
      assert.ok(locus.id && !locusIds.has(locus.id), `Locus ID duplikat atau kosong: ${locus.id}`);
      locusIds.add(locus.id);

      assert.ok(locus.code, `code kosong pada ${locus.id}`);
      assert.ok(locus.title, `title kosong pada ${locus.id}`);
      assert.ok(Array.isArray(locus.position) && locus.position.length === 3, `position invalid pada ${locus.id}`);
      assert.ok(locus.keyword, `keyword kosong pada ${locus.id}`);
      assert.ok(locus.visualMeaning, `visualMeaning kosong pada ${locus.id}`);
      assert.ok(locus.summary, `summary kosong pada ${locus.id}`);
      assert.ok(locus.verbatim, `verbatim kosong pada ${locus.id}`);
      assert.ok(locus.twkTip, `twkTip kosong pada ${locus.id}`);
      assert.ok(
        builderSet.has(locus.meshType),
        `meshType "${locus.meshType}" pada ${locus.id} tidak terdaftar di objectFactory.js`
      );

      const entry = findLocusEntry(locus.id);
      assert.equal(entry?.zone.id, zone.id);
      assert.equal(entry?.locus.id, locus.id);
    }
  }
});

test('Semua 114 studi kasus TWK unik dan merujuk ke zoneId + targetLocusId yang valid', () => {
  assert.equal(TWK_CASES.length, 114);
  const caseIds = new Set();
  const zoneIds = new Set(ZONES.map((z) => z.id));

  for (const c of TWK_CASES) {
    assert.ok(c.id && !caseIds.has(c.id), `TWK case ID duplikat: ${c.id}`);
    caseIds.add(c.id);

    assert.ok(zoneIds.has(c.zoneId), `zoneId "${c.zoneId}" pada ${c.id} tidak valid`);
    const entry = findLocusEntry(c.targetLocusId);
    assert.ok(entry, `targetLocusId "${c.targetLocusId}" pada ${c.id} tidak ditemukan`);
    assert.equal(entry.zone.id, c.zoneId, `targetLocusId "${c.targetLocusId}" pada ${c.id} tidak cocok dengan zoneId ${c.zoneId}`);

    assert.ok(c.citation, `citation kosong pada ${c.id}`);
    assert.ok(c.topic, `topic kosong pada ${c.id}`);
    assert.ok(c.scenario, `scenario kosong pada ${c.id}`);
    assert.ok(c.hint, `hint kosong pada ${c.id}`);
    assert.ok(c.explanation, `explanation kosong pada ${c.id}`);

    assert.equal(getTwkCaseById(c.id)?.id, c.id);
  }

  assert.ok(getTwkCasesByZone('zona0').length > 0);
});

test('Semua ID elemen DOM di getUIElements() tersedia di index.html', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const domJs = fs.readFileSync(new URL('../src/utils/dom.js', import.meta.url), 'utf8');

  const byIdMatches = [...domJs.matchAll(/byId\('([^']+)'\)/g)].map((m) => m[1]);
  assert.ok(byIdMatches.length > 50);
  for (const id of byIdMatches) {
    assert.ok(html.includes(`id="${id}"`), `ID "${id}" pada dom.js tidak ditemukan di index.html`);
  }

  const qsMatches = [...domJs.matchAll(/querySelectorAll\('([^']+)'\)/g)].map((m) => m[1]);
  for (const sel of qsMatches) {
    const cls = sel.replace(/^\./, '');
    assert.ok(html.includes(cls), `Selector "${sel}" pada dom.js tidak ditemukan di index.html`);
  }
});
