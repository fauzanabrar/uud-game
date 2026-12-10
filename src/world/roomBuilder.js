import * as THREE from 'three';
import { getTheme, getZoneTemplate } from './themes.js';
import { createPlaqueTexture, getMuseumEnvTexture } from './textures.js';
import { createSharedMaterialSet } from './templates/shared.js';
import { buildHeritageHall } from './templates/heritageHall.js';
import { buildDomedRotunda } from './templates/domedRotunda.js';
import { buildParliamentChamber } from './templates/parliamentChamber.js';
import { buildExecutiveArchive } from './templates/executiveArchive.js';
import { buildAtriumGallery } from './templates/atriumGallery.js';
import { buildArchedPortal, buildExploreGuidePath, buildUpgradedPodiums } from './podiums.js';

export { ZONE_TEMPLATE_MAP, getZoneTemplate } from './themes.js';

const TEMPLATE_BUILDERS = {
  heritage_hall: buildHeritageHall,
  domed_rotunda: buildDomedRotunda,
  parliament_chamber: buildParliamentChamber,
  executive_archive: buildExecutiveArchive,
  atrium_gallery: buildAtriumGallery
};

/**
 * Mengelola pembangunan, pencahayaan, pembersihan memori GPU, dan animasi per-frame
 * untuk ruangan 3D pada setiap zona Istana Memori.
 */
export class RoomBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = null;
    this.guideGroup = null;
    this.theme = null;

    this.hemiLight = null;
    this.dirLight = null;
    this.lanternLight = null;
    this.skylightMat = null;
    this.sunbeamMats = [];
    this.spotBeamMats = [];
    this.godRayMeshes = [];
    this.lowPowerMode = false;

    this.normalHemiIntensity = 1.24;
    this.normalDirIntensity = 1.2;
    this.normalSkylightEmissive = 0.85;
    this.normalExposure = 1.08;
    this.normalEnvIntensity = 0.42;

    this.hemiSkyColor = new THREE.Color('#fffbf0');
    this.hemiGroundColor = new THREE.Color('#e3d0b2');
    this.dirColor = new THREE.Color('#fff2d4');
    this.skylightNormalColor = new THREE.Color('#fff4d4');

    this.hemiSkyTarget = new THREE.Color('#fffbf0');
    this.hemiGroundTarget = new THREE.Color('#e3d0b2');
    this.dirColorTarget = new THREE.Color('#fff2d4');
    this.skylightEmissiveColorTarget = new THREE.Color('#fff4d4');

    this.fogDensityTarget = 0.0085;
    this.fogColorTarget = new THREE.Color('#f4ede1');
    this.bgColorTarget = new THREE.Color('#f5efe4');
    this.hemiIntensityTarget = this.normalHemiIntensity;
    this.dirIntensityTarget = this.normalDirIntensity;
    this.lanternIntensityTarget = 0;
    this.skylightTarget = this.normalSkylightEmissive;
    this.exposureTarget = this.normalExposure;
    this.envIntensityTarget = this.normalEnvIntensity;
    this.sunbeamAlphaScaleTarget = 1;
    this.spotBeamAlphaScaleTarget = 1;

    this.animations = [];
    this.interactables = [];
    this.obstacles = [];
    this.podiumStates = new Map();
    this.portalState = null;
    this.focusedId = null;
  }

  dispose() {
    if (!this.root) return;
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    const lights = new Set();
    const texFields = ['map', 'emissiveMap', 'alphaMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'normalMap'];

    this.root.traverse((obj) => {
      if (obj.isLight) lights.add(obj);
      if (obj.geometry) geometries.add(obj.geometry);
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          materials.add(m);
          texFields.forEach((field) => {
            const tex = m[field];
            if (tex && !tex.userData?.isCachedShared) {
              textures.add(tex);
            }
          });
        });
      }
    });

    lights.forEach((l) => l.dispose?.());
    textures.forEach((t) => t.dispose());
    materials.forEach((m) => m.dispose());
    geometries.forEach((g) => g.dispose());

    this.scene.remove(this.root);
    this.scene.fog = null;
    this.root = null;
    this.guideGroup = null;
    this.theme = null;
    this.hemiLight = null;
    this.dirLight = null;
    this.lanternLight = null;
    this.skylightMat = null;
    this.sunbeamMats = [];
    this.spotBeamMats = [];
    this.godRayMeshes = [];
    this.animations = [];
    this.interactables = [];
    this.obstacles = [];
    this.podiumStates.clear();
    this.portalState = null;
    this.focusedId = null;
  }

  build(zone, { mode = 'explore', patrolSolvedSet = null, twkRevealedIds = null, getLocusStatus = () => 'new' } = {}) {
    this.dispose();
    const root = new THREE.Group();
    const { width, depth } = zone.room;
    const theme = getTheme(zone);
    const template = getZoneTemplate(zone);
    this.theme = theme;

    if (!this.scene.environment) {
      this.scene.environment = getMuseumEnvTexture();
    }
    this.scene.environmentIntensity = this.normalEnvIntensity;
    this.scene.background = new THREE.Color(theme.skyBg);
    this.scene.fog = new THREE.FogExp2(theme.fogColor, theme.fogDensity);
    this.fogDensityTarget = theme.fogDensity;

    this.hemiSkyColor.copy(theme.hemiSky);
    this.hemiGroundColor.copy(theme.hemiGround);
    this.dirColor.copy(theme.dirColor);

    this.hemiLight = new THREE.HemisphereLight(this.hemiSkyColor, this.hemiGroundColor, this.normalHemiIntensity);
    root.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(this.dirColor, this.normalDirIntensity);
    this.dirLight.position.set(6, 10, 5);
    root.add(this.dirLight);

    this.lanternLight = new THREE.PointLight('#fde68a', 0, 9.5, 1.8);
    root.add(this.lanternLight);

    this.skylightNormalColor.set(theme.skylight);
    this.skylightMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: theme.skylight,
      emissiveIntensity: this.normalSkylightEmissive,
      roughness: 0.25
    });

    const mats = createSharedMaterialSet(zone, theme);
    const ctx = {
      root,
      zone,
      width,
      depth,
      theme,
      mats,
      skylightMat: this.skylightMat,
      sunbeamMats: this.sunbeamMats,
      spotBeamMats: this.spotBeamMats,
      godRayMeshes: this.godRayMeshes,
      podiumStates: this.podiumStates,
      animations: this.animations,
      interactables: this.interactables,
      obstacles: this.obstacles
    };

    const buildTemplate = TEMPLATE_BUILDERS[template] || buildHeritageHall;
    buildTemplate(ctx);

    this.sunbeamMats.forEach((m) => {
      m.userData.baseOpacity = m.opacity;
    });
    this.spotBeamMats.forEach((m) => {
      m.userData.baseOpacity = m.opacity;
    });

    this.guideGroup = buildExploreGuidePath(root, zone, theme);
    buildUpgradedPodiums(ctx);
    this.portalState = buildArchedPortal(ctx);

    this.root = root;
    this.scene.add(root);

    this.applyModeState({ mode, patrolSolvedSet, twkRevealedIds, getLocusStatus, immediateFog: true });
    this.setLowPowerMode(this.lowPowerMode);

    return {
      bounds: {
        minX: -width / 2 + 0.65,
        maxX: width / 2 - 0.65,
        minZ: -depth / 2 + 0.65,
        maxZ: depth / 2 - 0.65
      },
      obstacles: this.obstacles
    };
  }

  _resetAtmosphereTargetsToNormal() {
    this.fogDensityTarget = this.theme.fogDensity;
    this.fogColorTarget.set(this.theme.fogColor);
    this.bgColorTarget.set(this.theme.skyBg);
    this.hemiSkyTarget.copy(this.hemiSkyColor);
    this.hemiGroundTarget.copy(this.hemiGroundColor);
    this.dirColorTarget.copy(this.dirColor);
    this.skylightEmissiveColorTarget.copy(this.skylightNormalColor);
    this.hemiIntensityTarget = this.normalHemiIntensity;
    this.dirIntensityTarget = this.normalDirIntensity;
    this.lanternIntensityTarget = 0;
    this.skylightTarget = this.normalSkylightEmissive;
    this.exposureTarget = this.normalExposure;
    this.envIntensityTarget = this.normalEnvIntensity;
    this.sunbeamAlphaScaleTarget = 1;
    this.spotBeamAlphaScaleTarget = 1;
  }

  applyModeState({
    mode = 'explore',
    patrolSolvedSet = null,
    twkRevealedIds = null,
    getLocusStatus = () => 'new',
    immediateFog = false
  } = {}) {
    if (!this.root || !this.theme) return;

    const isPatrol = mode === 'patrol';
    const isTwk = mode === 'twk';
    if (this.guideGroup) {
      this.guideGroup.visible = mode === 'explore';
    }

    if (this.scene.fog === null) {
      this.scene.fog = new THREE.FogExp2(this.theme.fogColor, this.theme.fogDensity);
    }

    let patrolSolvedCount = 0;
    const totalPodiums = this.podiumStates.size;
    const now = Date.now();

    this.podiumStates.forEach((entry, locusId) => {
      let nextKey;
      let mainText;
      let orderLabel = null;
      let ringColor;
      let baseEmissive;
      let pulseRing = false;

      if (isPatrol) {
        const solved = Boolean(patrolSolvedSet && patrolSolvedSet.has(locusId));
        if (solved) {
          patrolSolvedCount += 1;
          nextKey = 'patrol:solved';
          mainText = entry.code;
          ringColor = '#10b981';
          baseEmissive = 0.85;
        } else {
          nextKey = 'patrol:mystery';
          mainText = '???';
          orderLabel = `#${entry.order}`;
          ringColor = '#818cf8';
          baseEmissive = 0.7;
          pulseRing = true;
        }
      } else if (isTwk) {
        const revealed = Boolean(twkRevealedIds && twkRevealedIds.has(locusId));
        if (revealed) {
          nextKey = 'twk:revealed';
          mainText = entry.code;
          ringColor = '#10b981';
          baseEmissive = 0.92;
        } else {
          nextKey = 'twk:hidden';
          mainText = '???';
          ringColor = '#60a5fa';
          baseEmissive = 0.72;
        }
      } else {
        const status = getLocusStatus(locusId);
        mainText = entry.code;
        if (status === 'fresh') {
          nextKey = 'explore:fresh';
          ringColor = '#10b981';
          baseEmissive = 0.82;
        } else if (status === 'due') {
          nextKey = 'explore:due';
          ringColor = '#f97316';
          baseEmissive = 0.85;
          pulseRing = true;
        } else {
          nextKey = 'explore:new';
          ringColor = '#f59e0b';
          baseEmissive = 0.65;
        }
      }

      const badgeMode = mode !== 'explore'
        ? 'none'
        : entry.isAbolished
          ? 'abolished'
          : entry.isAmendmentBranch
            ? 'branch'
            : 'none';

      if (entry.isAbolished && entry.abolishedBodyMat) {
        const showAbolishedStyle = mode === 'explore';
        entry.abolishedBodyMat.color.set(showAbolishedStyle ? '#94a3b8' : '#ffffff');
        if (entry.abolishedTrimGroup) {
          entry.abolishedTrimGroup.visible = showAbolishedStyle;
        }
      }

      const fullCacheKey = `${nextKey}:${mainText}:${badgeMode}`;
      if (entry.plaqueKey !== fullCacheKey) {
        if (entry.plaqueMat.map) {
          entry.plaqueMat.map.dispose();
        }
        entry.plaqueMat.map = createPlaqueTexture(mainText, nextKey, orderLabel, badgeMode);
        entry.plaqueMat.needsUpdate = true;
        entry.plaqueKey = fullCacheKey;
      }

      entry.ringColor = ringColor;
      if (!entry.flashUntil || now >= entry.flashUntil) {
        entry.ringMat.color.set(ringColor);
        entry.ringMat.emissive.set(ringColor);
      }
      entry.baseEmissive = baseEmissive;
      entry.pulseRing = pulseRing;
    });

    if (isPatrol) {
      const remaining = Math.max(0, totalPodiums - patrolSolvedCount);
      const progress = patrolSolvedCount / Math.max(1, totalPodiums);

      if (remaining === 0) {
        this._resetAtmosphereTargetsToNormal();
      } else {
        const stepT = (remaining - 1) / Math.max(1, totalPodiums - 1);
        this.fogDensityTarget = 0.042 + stepT * 0.038;
        this.fogColorTarget.set(this.theme.patrolFogColor);
        this.bgColorTarget.set(this.theme.patrolFogColor);

        this.hemiSkyTarget.set('#7a92d6').lerp(this.hemiSkyColor, progress);
        this.hemiGroundTarget.set('#3f3954').lerp(this.hemiGroundColor, progress);
        this.dirColorTarget.set('#9cb4f2').lerp(this.dirColor, progress);
        this.skylightEmissiveColorTarget.set('#637ec9').lerp(this.skylightNormalColor, progress);

        const hemiScale = 0.52 + progress * (1 - 0.52);
        const dirScale = 0.45 + progress * (1 - 0.45);
        this.hemiIntensityTarget = this.normalHemiIntensity * hemiScale;
        this.dirIntensityTarget = this.normalDirIntensity * dirScale;
        this.lanternIntensityTarget = 1.15;
        this.skylightTarget = 0.32 + progress * (this.normalSkylightEmissive - 0.32);
        this.exposureTarget = 0.9 + progress * (this.normalExposure - 0.9);
        this.envIntensityTarget = 0.2 + progress * (this.normalEnvIntensity - 0.2);
        this.sunbeamAlphaScaleTarget = 0.16 + progress * 0.84;
        this.spotBeamAlphaScaleTarget = 0.65 + progress * 0.35;
      }
    } else {
      this._resetAtmosphereTargetsToNormal();
    }

    if (immediateFog) {
      if (this.scene.fog) {
        this.scene.fog.density = this.fogDensityTarget;
        this.scene.fog.color.copy(this.fogColorTarget);
      }
      if (this.scene.background?.isColor) {
        this.scene.background.copy(this.bgColorTarget);
      }
      this.scene.environmentIntensity = this.envIntensityTarget;
      if (this.hemiLight) {
        this.hemiLight.intensity = this.hemiIntensityTarget;
        this.hemiLight.color.copy(this.hemiSkyTarget);
        this.hemiLight.groundColor.copy(this.hemiGroundTarget);
      }
      if (this.dirLight) {
        this.dirLight.intensity = this.dirIntensityTarget;
        this.dirLight.color.copy(this.dirColorTarget);
      }
      if (this.lanternLight) this.lanternLight.intensity = this.lanternIntensityTarget;
      if (this.skylightMat) {
        this.skylightMat.emissiveIntensity = this.skylightTarget;
        this.skylightMat.emissive.copy(this.skylightEmissiveColorTarget);
      }
      this.sunbeamMats.forEach((m) => {
        m.opacity = (m.userData.baseOpacity ?? 0.16) * this.sunbeamAlphaScaleTarget;
      });
      this.spotBeamMats.forEach((m) => {
        m.opacity = (m.userData.baseOpacity ?? 0.11) * this.spotBeamAlphaScaleTarget;
      });
    }
  }

  flashPodiumRing(locusId, color = '#ef4444', durationMs = 850) {
    const entry = this.podiumStates.get(locusId);
    if (!entry) return;
    entry.flashColor = color;
    entry.flashUntil = Date.now() + durationMs;
    entry.ringMat.color.set(color);
    entry.ringMat.emissive.set(color);
    entry.ringMat.emissiveIntensity = 1.65;
    entry.floorRingMat.color.set(color);
    entry.floorHaloMat.color.set(color);
  }

  setLowPowerMode(enabled) {
    this.lowPowerMode = Boolean(enabled);
    for (let i = 0; i < this.godRayMeshes.length; i++) {
      this.godRayMeshes[i].visible = !this.lowPowerMode;
    }
    if (this.lowPowerMode) {
      this.podiumStates.forEach((state) => {
        if (state.particles?.points) {
          state.particles.points.visible = false;
        }
      });
    }
  }

  setFocusedTarget(target) {
    if (!target) {
      this.focusedId = null;
      return;
    }
    this.focusedId = target.kind === 'portal' ? '__portal__' : target.locus.id;
  }

  update(time, dt = 0.016, camera = null) {
    for (let i = 0; i < this.animations.length; i++) {
      this.animations[i](time);
    }

    const alpha = 1 - Math.exp(-4.2 * Math.max(0.001, dt));

    if (this.scene.fog) {
      this.scene.fog.density = THREE.MathUtils.lerp(this.scene.fog.density, this.fogDensityTarget, alpha);
      this.scene.fog.color.lerp(this.fogColorTarget, alpha);
    }
    if (this.scene.background?.isColor) {
      this.scene.background.lerp(this.bgColorTarget, alpha);
    }
    this.scene.environmentIntensity = THREE.MathUtils.lerp(
      this.scene.environmentIntensity,
      this.envIntensityTarget,
      alpha
    );
    if (this.hemiLight) {
      this.hemiLight.intensity = THREE.MathUtils.lerp(this.hemiLight.intensity, this.hemiIntensityTarget, alpha);
      this.hemiLight.color.lerp(this.hemiSkyTarget, alpha);
      this.hemiLight.groundColor.lerp(this.hemiGroundTarget, alpha);
    }
    if (this.dirLight) {
      this.dirLight.intensity = THREE.MathUtils.lerp(this.dirLight.intensity, this.dirIntensityTarget, alpha);
      this.dirLight.color.lerp(this.dirColorTarget, alpha);
    }
    if (this.lanternLight) {
      this.lanternLight.intensity = THREE.MathUtils.lerp(this.lanternLight.intensity, this.lanternIntensityTarget, alpha);
      if (camera) {
        this.lanternLight.position.copy(camera.position);
      }
    }
    if (this.skylightMat) {
      this.skylightMat.emissiveIntensity = THREE.MathUtils.lerp(
        this.skylightMat.emissiveIntensity,
        this.skylightTarget,
        alpha
      );
      this.skylightMat.emissive.lerp(this.skylightEmissiveColorTarget, alpha);
    }
    for (let i = 0; i < this.sunbeamMats.length; i++) {
      const m = this.sunbeamMats[i];
      const targetOp = (m.userData.baseOpacity ?? 0.16) * this.sunbeamAlphaScaleTarget;
      m.opacity = THREE.MathUtils.lerp(m.opacity, targetOp, alpha);
    }
    for (let i = 0; i < this.spotBeamMats.length; i++) {
      const m = this.spotBeamMats[i];
      const targetOp = (m.userData.baseOpacity ?? 0.11) * this.spotBeamAlphaScaleTarget;
      m.opacity = THREE.MathUtils.lerp(m.opacity, targetOp, alpha);
    }

    let activeFloorRingId = this.podiumStates.has(this.focusedId) ? this.focusedId : null;
    if (!activeFloorRingId && camera) {
      let bestDistSq = Infinity;
      this.podiumStates.forEach((state, id) => {
        const dx = state.px - camera.position.x;
        const dz = state.pz - camera.position.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          activeFloorRingId = id;
        }
      });
    }

    const now = Date.now();
    const ringPulse = 0.85 + 0.15 * Math.sin(time * 3.1);
    const ringScale = 1 + 0.022 * Math.sin(time * 3.1);

    this.podiumStates.forEach((state, id) => {
      const isFocused = this.focusedId === id;
      const isRingActive = id === activeFloorRingId;
      const targetScale = isFocused ? 1.12 : 1.0;
      state.focusScale += (targetScale - state.focusScale) * 0.16;
      state.objGroup.scale.setScalar(state.focusScale);

      const targetGlow = isRingActive ? (isFocused ? 1.0 : 0.78) : 0;
      state.floorGlowAlpha = THREE.MathUtils.lerp(state.floorGlowAlpha, targetGlow, alpha * 1.4);
      state.floorRingGroup.visible = state.floorGlowAlpha > 0.015;
      if (state.floorRingGroup.visible) {
        state.floorRingGroup.scale.setScalar(isFocused ? ringScale * 1.03 : ringScale);
        state.floorRingMat.opacity = state.floorGlowAlpha * 0.92 * ringPulse;
        state.floorHaloMat.opacity = state.floorGlowAlpha * 0.68 * ringPulse;
      }
      if (this.lowPowerMode) {
        if (state.particles?.points) {
          state.particles.points.visible = false;
        }
      } else {
        state.particles?.update(time, state.floorGlowAlpha);
      }

      if (state.flashUntil > 0) {
        if (now < state.flashUntil) {
          state.ringMat.emissiveIntensity = 1.65;
          return;
        }
        state.flashUntil = 0;
        state.flashColor = null;
        state.ringMat.color.set(state.ringColor);
        state.ringMat.emissive.set(state.ringColor);
        state.floorRingMat.color.set('#fde68a');
        state.floorHaloMat.color.set('#fbbf24');
      }

      if (isFocused) {
        state.ringMat.emissiveIntensity = 1.4 + Math.sin(time * 5) * 0.25;
      } else if (state.pulseRing) {
        const swing = state.plaqueKey === 'patrol:mystery' ? 0.08 : 0.22;
        state.ringMat.emissiveIntensity = state.baseEmissive + Math.sin(time * 2.8) * swing;
      } else {
        state.ringMat.emissiveIntensity = state.baseEmissive;
      }
    });

    if (this.portalState) {
      const isPortalFocused = this.focusedId === '__portal__';
      const pulse = Math.sin(time * 2.6) * 0.12;
      this.portalState.mat.emissiveIntensity = (isPortalFocused ? 1.05 : 0.72) + pulse;
      this.portalState.mat.opacity = isPortalFocused ? 0.84 : 0.66 + pulse * 0.25;
      if (this.portalState.frameMat) {
        this.portalState.frameMat.emissiveIntensity = (isPortalFocused ? 1.6 : 1.2) + pulse * 0.8;
      }
    }
  }
}
