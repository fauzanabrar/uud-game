import * as THREE from 'three';

/**
 * Pemetaan templat arsitektur 3D untuk setiap zona istana.
 */
export const ZONE_TEMPLATE_MAP = {
  zona0: 'heritage_hall',
  zona11: 'heritage_hall',
  zona14: 'heritage_hall',

  zona1: 'domed_rotunda',
  zona10: 'domed_rotunda',
  zona16: 'domed_rotunda',

  zona2: 'parliament_chamber',
  zona6: 'parliament_chamber',
  zona7: 'parliament_chamber',

  zona3a: 'executive_archive',
  zona3b: 'executive_archive',
  zona3c: 'executive_archive',
  zona3d: 'executive_archive',
  zona4: 'executive_archive',
  zona8: 'executive_archive',
  zona9: 'executive_archive',

  zona5: 'atrium_gallery',
  zona12a: 'atrium_gallery',
  zona12b: 'atrium_gallery',
  zona13: 'atrium_gallery',
  zona15: 'atrium_gallery'
};

/**
 * Palet aksen, cahaya skylight, dan garis pemandu lantai per zona.
 */
export const ZONE_THEMES = {
  zona0: { accent: '#f59e0b', skylight: '#fff4d8', guideBorder: '#b45309' },
  zona1: { accent: '#e11d48', skylight: '#fff4ea', guideBorder: '#9f1239' },
  zona2: { accent: '#10b981', skylight: '#eefcf4', guideBorder: '#047857' },
  zona3a: { accent: '#2563eb', skylight: '#eef6fc', guideBorder: '#1d4ed8' },
  zona3b: { accent: '#c2410c', skylight: '#fde9c8', guideBorder: '#9a3412' },
  zona3c: { accent: '#991b1b', skylight: '#f9ece8', guideBorder: '#7f1d1d' },
  zona3d: { accent: '#0f766e', skylight: '#edf9fa', guideBorder: '#115e59' },
  zona4: { accent: '#d97706', skylight: '#fde9c8', guideBorder: '#78350f' },
  zona5: { accent: '#4d7c0f', skylight: '#f4f8ee', guideBorder: '#3f6212' },
  zona6: { accent: '#ca8a04', skylight: '#f3f2ff', guideBorder: '#312e81' },
  zona7: { accent: '#0284c7', skylight: '#fff1f3', guideBorder: '#881337' },
  zona8: { accent: '#b45309', skylight: '#eefaf2', guideBorder: '#064e3b' },
  zona9: { accent: '#d97706', skylight: '#f2f6fa', guideBorder: '#1e3a8a' },
  zona10: { accent: '#ca8a04', skylight: '#fff1df', guideBorder: '#7f1d1d' },
  zona11: { accent: '#b91c1c', skylight: '#ffefd6', guideBorder: '#991b1b' },
  zona12a: { accent: '#d97706', skylight: '#e8f4fc', guideBorder: '#0f766e' },
  zona12b: { accent: '#047857', skylight: '#f4f0fb', guideBorder: '#581c87' },
  zona13: { accent: '#92400e', skylight: '#fef7e4', guideBorder: '#78350f' },
  zona14: { accent: '#ca8a04', skylight: '#f0faef', guideBorder: '#854d0e' },
  zona15: { accent: '#991b1b', skylight: '#f2f6fa', guideBorder: '#991b1b' },
  zona16: { accent: '#7f1d1d', skylight: '#fff0dc', guideBorder: '#7f1d1d' }
};

export function mixColors(hexA, hexB, t) {
  const c = new THREE.Color(hexA);
  c.lerp(new THREE.Color(hexB), t);
  return c;
}

export function getZoneTemplate(zone) {
  return zone?.room?.template || ZONE_TEMPLATE_MAP[zone?.id] || 'heritage_hall';
}

function getZoneLightProfile(wallColor, floorColor) {
  const c = new THREE.Color(wallColor);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);

  // Variasikan suhu cahaya secara halus: hangat untuk rona krem/terakota/emas,
  // netral-sejuk untuk rona hijau/biru/abu-abu agar warna dinding tetap nyaman dipandang lama
  let warmth;
  if (hsl.s < 0.1) {
    warmth = 0.12;
  } else if (hsl.h <= 0.18 || hsl.h >= 0.86) {
    warmth = 0.92;
  } else if (hsl.h < 0.25) {
    warmth = 1 - (hsl.h - 0.18) / (0.25 - 0.18);
  } else if (hsl.h <= 0.68) {
    warmth = 0.08;
  } else {
    warmth = ((hsl.h - 0.68) / (0.86 - 0.68)) * 0.55;
  }

  const hemiSky = mixColors('#f3f8fc', '#fff9ec', warmth);
  const dirColor = mixColors('#eff6fb', '#fff0d6', warmth);
  const hemiGround = mixColors('#c4ced6', '#dfd0bc', warmth).lerp(new THREE.Color(floorColor), 0.35);

  return { hemiSky, hemiGround, dirColor, warmth };
}

export function getTheme(zone) {
  const preset = ZONE_THEMES[zone.id];
  const accent = preset?.accent || zone.room?.accentColor || '#f59e0b';
  const wallColor = zone.room?.wallColor || '#dfd5c3';
  const floorColor = zone.room?.floorColor || '#c9bba3';
  const lightProfile = getZoneLightProfile(wallColor, floorColor);
  const skylight = preset?.skylight || mixColors('#ffffff', lightProfile.hemiSky, 0.7).getStyle();
  const guideBorder = preset?.guideBorder || accent;

  const bannerColor = mixColors(accent, '#241418', 0.42).getStyle();
  const fogColor = mixColors(wallColor, lightProfile.hemiSky, 0.35).getStyle();
  const skyBg = mixColors(wallColor, lightProfile.hemiSky, 0.45).getStyle();
  const patrolFogColor = mixColors('#1f284a', accent, 0.08).getStyle();

  return {
    accent,
    wallColor,
    floorColor,
    skylight,
    guideBorder,
    bannerColor,
    skyBg,
    fogColor,
    patrolFogColor,
    fogDensity: 0.0075,
    hemiSky: lightProfile.hemiSky,
    hemiGround: lightProfile.hemiGround,
    dirColor: lightProfile.dirColor
  };
}
