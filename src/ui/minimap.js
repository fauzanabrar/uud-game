import { getLocusStatus } from '../engine/storage.js';
import { getPatrolSolvedSet } from '../state/appState.js';

const MINIMAP_CSS_SIZE = 78;

/**
 * Menggambar radar minimap 2D di pojok kanan atas yang menunjukkan denah ruangan,
 * status tiap podium, jalur urutan eksplorasi, portal, dan kerucut pandang pemain.
 */
export function createMinimap({ canvas, state, camera, controls, getTargetPixelRatio }) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = getTargetPixelRatio();
    canvas.width = MINIMAP_CSS_SIZE * dpr;
    canvas.height = MINIMAP_CSS_SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    const zone = state.activeZone;
    const w = MINIMAP_CSS_SIZE;
    const h = MINIMAP_CSS_SIZE;
    const pad = 7;

    ctx.clearRect(0, 0, w, h);

    // Lingkaran radar kaca gelap transparan
    const cx = w / 2;
    const cy = h / 2;
    ctx.strokeStyle = 'rgba(245, 198, 107, 0.14)';
    ctx.lineWidth = 1;
    [14, 26, 36].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    const rw = zone.room.width;
    const rd = zone.room.depth;
    const scale = Math.min((w - pad * 2) / rw, (h - pad * 2) / rd);
    const drawW = rw * scale;
    const drawH = rd * scale;
    const ox = (w - drawW) / 2;
    const oy = (h - drawH) / 2;

    const toMapX = (wx) => ox + (wx + rw / 2) * scale;
    const toMapY = (wz) => oy + (wz + rd / 2) * scale;

    // Denah ruangan
    ctx.fillStyle = 'rgba(24, 21, 18, 0.36)';
    ctx.fillRect(ox, oy, drawW, drawH);
    ctx.strokeStyle = 'rgba(245, 198, 107, 0.28)';
    ctx.lineWidth = 1.1;
    ctx.strokeRect(ox, oy, drawW, drawH);

    // Jalur urutan hanya tampil saat Mode Eksplorasi
    if (state.activeMode === 'explore') {
      ctx.beginPath();
      ctx.moveTo(toMapX(zone.spawn.x), toMapY(zone.spawn.z));
      zone.loci.forEach((l) => ctx.lineTo(toMapX(l.position[0]), toMapY(l.position[2])));
      ctx.lineTo(toMapX(zone.portal.x), toMapY(zone.portal.z));
      ctx.strokeStyle = 'rgba(245, 198, 107, 0.36)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }

    // Penanda Portal
    const px = toMapX(zone.portal.x);
    const py = toMapY(zone.portal.z);
    ctx.fillStyle = state.focusedTarget?.kind === 'portal' ? '#6ee7b7' : '#34d399';
    ctx.fillRect(px - 5.5, py - 2, 11, 4);

    const patrolSolved = getPatrolSolvedSet(zone.id);

    // Titik Lokus Bercahaya
    zone.loci.forEach((locus) => {
      const lx = toMapX(locus.position[0]);
      const ly = toMapY(locus.position[2]);
      const isFocused = state.focusedTarget?.kind === 'locus' && state.focusedTarget.locus.id === locus.id;

      let dotColor = '#f5c66b';
      if (state.activeMode === 'patrol') {
        dotColor = patrolSolved.has(locus.id) ? '#34d399' : '#e8b95b';
      } else if (state.activeMode === 'twk') {
        dotColor = state.twk.session?.revealedLocusIds.has(locus.id) ? '#34d399' : '#f5c66b';
      } else {
        const status = getLocusStatus(locus.id);
        if (status === 'fresh') dotColor = '#34d399';
        else if (status === 'due') dotColor = '#fb923c';
      }

      ctx.beginPath();
      ctx.arc(lx, ly, isFocused ? 6.5 : 5, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.globalAlpha = isFocused ? 0.34 : 0.2;
      ctx.fill();
      ctx.globalAlpha = 1;

      if (isFocused) {
        ctx.beginPath();
        ctx.arc(lx, ly, 5.4, 0, Math.PI * 2);
        ctx.strokeStyle = '#faf6ee';
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(lx, ly, 2.7, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();
    });

    // Posisi & Kerucut Arah Pandang Pemain
    const ux = toMapX(camera.position.x);
    const uy = toMapY(camera.position.z);
    const fx = -Math.sin(controls.yaw);
    const fy = -Math.cos(controls.yaw);
    const rx = Math.cos(controls.yaw);
    const ry = -Math.sin(controls.yaw);

    ctx.beginPath();
    ctx.moveTo(ux, uy);
    ctx.lineTo(ux + (fx * 18 - rx * 11), uy + (fy * 18 - ry * 11));
    ctx.lineTo(ux + (fx * 18 + rx * 11), uy + (fy * 18 + ry * 11));
    ctx.closePath();
    ctx.fillStyle = 'rgba(245, 198, 107, 0.24)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(ux, uy, 4.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245, 198, 107, 0.32)';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(ux + fx * 5.8, uy + fy * 5.8);
    ctx.lineTo(ux - fx * 3 + rx * 3.5, uy - fy * 3 + ry * 3.5);
    ctx.lineTo(ux - fx * 1.8, uy - fy * 1.8);
    ctx.lineTo(ux - fx * 3 - rx * 3.5, uy - fy * 3 - ry * 3.5);
    ctx.closePath();
    ctx.fillStyle = '#f5c66b';
    ctx.fill();
    ctx.strokeStyle = '#faf6ee';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }

  return { resize, draw };
}
