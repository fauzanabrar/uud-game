/**
 * Menormalkan sudut radian ke rentang [-PI, PI].
 *
 * @param {number} rad
 * @returns {number}
 */
export function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Melakukan interpolasi sudut terpendek dari `from` ke `to` dengan faktor `t` (0..1).
 *
 * @param {number} from
 * @param {number} to
 * @param {number} t
 * @returns {number}
 */
export function lerpAngleShortest(from, to, t) {
  const delta = normalizeAngle(to - from);
  return normalizeAngle(from + delta * t);
}

/**
 * Mengubah total detik menjadi format jam digital `MM:SS`.
 *
 * @param {number} totalSec
 * @returns {string}
 */
export function formatDurationClock(totalSec) {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Memformat kecepatan baca TTS menjadi teks ringkas (`1.0x`, `0.85x`, dst).
 *
 * @param {number} rate
 * @returns {string}
 */
export function formatTtsRate(rate) {
  return Math.abs(rate - 1) < 0.01 ? '1.0x' : `${rate}x`;
}
