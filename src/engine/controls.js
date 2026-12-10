export class MobileFreeRoamControls {
  constructor(canvas, camera, { joyBase, joyKnob, onTap, onUserIntervene = null }) {
    this.canvas = canvas;
    this.camera = camera;
    this.camera.rotation.order = 'YXZ';
    this.joyBase = joyBase;
    this.joyKnob = joyKnob;
    this.onTap = onTap;
    this.onUserIntervene = onUserIntervene;

    this.yaw = 0;
    this.pitch = 0;
    this.moveVec = { x: 0, y: 0 };
    this.keys = new Set();
    this.enabled = true;

    this.bounds = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };
    this.obstacles = [];

    this.moveTouchId = null;
    this.joyOrigin = { x: 0, y: 0 };
    this.lookTouchId = null;
    this.lookLast = { x: 0, y: 0 };
    this.tapStart = { x: 0, y: 0, t: 0 };

    this.mousePointerId = null;
    this.mouseDownPos = { x: 0, y: 0 };
    this.mouseLastPos = { x: 0, y: 0 };
    this.mouseMaxDist = 0;
    this.lastTouchTapTime = 0;
    this.lastPointerActionTime = 0;

    this._bindEvents();
  }

  setCollision(bounds, obstacles) {
    this.bounds = bounds;
    this.obstacles = obstacles;
  }

  teleport(x, z, yaw = 0) {
    this.camera.position.set(x, 1.65, z);
    this.yaw = yaw;
    this.pitch = 0;
    this.camera.rotation.set(this.pitch, this.yaw, 0);
  }

  clearInputs() {
    this.keys.clear();
    this.moveTouchId = null;
    this.lookTouchId = null;
    this.mousePointerId = null;
    this.moveVec = { x: 0, y: 0 };
    if (this.joyKnob) {
      this.joyKnob.style.transform = 'translate(-50%, -50%)';
    }
    if (this.joyBase) {
      this.joyBase.classList.add('hidden');
    }
  }

  resolveCollision(nx, nz) {
    let x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, nx));
    let z = Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, nz));

    for (const o of this.obstacles) {
      const dx = x - o.x;
      const dz = z - o.z;
      const d = Math.hypot(dx, dz);
      const minD = o.r + 0.35;
      if (d < minD) {
        if (d > 0.001) {
          x = o.x + (dx / d) * minD;
          z = o.z + (dz / d) * minD;
        } else {
          x = o.x + (o.x >= 0 ? -minD : minD);
        }
      }
    }

    x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, x));
    z = Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, z));
    return { x, z };
  }

  _bindEvents() {
    this.canvas.addEventListener('touchstart', (e) => {
      if (!this.enabled) return;
      for (const t of e.changedTouches) {
        const isBottomLeft = t.clientX < window.innerWidth * 0.45 && t.clientY > window.innerHeight * 0.55;
        if (isBottomLeft && this.moveTouchId === null) {
          this.moveTouchId = t.identifier;
          this.joyOrigin = { x: t.clientX, y: t.clientY };
          this.joyBase.style.left = `${t.clientX}px`;
          this.joyBase.style.top = `${t.clientY}px`;
          this.joyBase.classList.remove('hidden');
          this.onUserIntervene?.('joystick');
        } else if (this.lookTouchId === null) {
          this.lookTouchId = t.identifier;
          this.lookLast = { x: t.clientX, y: t.clientY };
          this.tapStart = { x: t.clientX, y: t.clientY, t: performance.now() };
        }
      }
    }, { passive: true });

    this.canvas.addEventListener('touchmove', (e) => {
      if (!this.enabled) return;
      for (const t of e.changedTouches) {
        if (t.identifier === this.moveTouchId) {
          const maxR = 45;
          const dx = t.clientX - this.joyOrigin.x;
          const dy = t.clientY - this.joyOrigin.y;
          const dist = Math.hypot(dx, dy);
          const clamped = Math.min(dist, maxR);
          const angle = Math.atan2(dy, dx);
          const kx = Math.cos(angle) * clamped;
          const ky = Math.sin(angle) * clamped;
          this.joyKnob.style.transform = `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;
          this.moveVec.x = kx / maxR;
          this.moveVec.y = ky / maxR;
        } else if (t.identifier === this.lookTouchId) {
          const dx = t.clientX - this.lookLast.x;
          const dy = t.clientY - this.lookLast.y;
          this.lookLast = { x: t.clientX, y: t.clientY };
          if (Math.hypot(t.clientX - this.tapStart.x, t.clientY - this.tapStart.y) > 4) {
            this.onUserIntervene?.('touch_drag');
          }
          this.yaw -= dx * 0.0055;
          this.pitch = Math.max(-0.75, Math.min(0.75, this.pitch - dy * 0.0045));
        }
      }
    }, { passive: true });

    const endTouch = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.moveTouchId) {
          this.moveTouchId = null;
          this.moveVec = { x: 0, y: 0 };
          this.joyKnob.style.transform = 'translate(-50%, -50%)';
          this.joyBase.classList.add('hidden');
        } else if (t.identifier === this.lookTouchId) {
          const dist = Math.hypot(t.clientX - this.tapStart.x, t.clientY - this.tapStart.y);
          if (dist < 12 && performance.now() - this.tapStart.t < 260 && this.enabled) {
            this.lastTouchTapTime = performance.now();
            this.onTap(t.clientX, t.clientY);
          }
          this.lookTouchId = null;
        }
      }
    };

    this.canvas.addEventListener('touchend', endTouch, { passive: true });
    this.canvas.addEventListener('touchcancel', endTouch, { passive: true });

    // Kontrol desktop: mouse-drag untuk memutar kamera, klik (< 10px) memicu onTap
    this.canvas.style.cursor = 'grab';

    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.enabled || e.pointerType === 'touch' || e.button !== 0) return;
      this.mousePointerId = e.pointerId;
      this.mouseDownPos = { x: e.clientX, y: e.clientY };
      this.mouseLastPos = { x: e.clientX, y: e.clientY };
      this.mouseMaxDist = 0;
      this.canvas.style.cursor = 'grabbing';
      try {
        this.canvas.setPointerCapture?.(e.pointerId);
      } catch {
        // Abaikan jika browser tidak mendukung pointer capture
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || e.pointerId !== this.mousePointerId) return;
      if (!this.enabled) {
        this.mousePointerId = null;
        this.canvas.style.cursor = 'grab';
        return;
      }
      const dx = e.clientX - this.mouseLastPos.x;
      const dy = e.clientY - this.mouseLastPos.y;
      this.mouseLastPos = { x: e.clientX, y: e.clientY };
      const dist = Math.hypot(e.clientX - this.mouseDownPos.x, e.clientY - this.mouseDownPos.y);
      if (dist > this.mouseMaxDist) this.mouseMaxDist = dist;
      if (dist > 4) {
        this.onUserIntervene?.('mouse_drag');
      }

      this.yaw -= dx * 0.0042;
      this.pitch = Math.max(-0.75, Math.min(0.75, this.pitch - dy * 0.0036));
    });

    const endMouseDrag = (e) => {
      if (e.pointerType === 'touch' || e.pointerId !== this.mousePointerId) return;
      try {
        if (this.canvas.hasPointerCapture?.(e.pointerId)) {
          this.canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Abaikan jika capture sudah dilepas
      }
      const wasClick = e.type === 'pointerup' && this.mouseMaxDist < 10;
      this.mousePointerId = null;
      this.canvas.style.cursor = 'grab';
      this.lastPointerActionTime = performance.now();
      if (wasClick && this.enabled) {
        this.onTap(e.clientX, e.clientY);
      }
    };

    this.canvas.addEventListener('pointerup', endMouseDrag);
    this.canvas.addEventListener('pointercancel', endMouseDrag);

    // Fallback uji cepat di PC (WASD + Panah + Klik sintetis)
    window.addEventListener('keydown', (e) => {
      const tag = e.target?.tagName;
      if (!this.enabled || tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (
        e.code === 'KeyW' || e.code === 'KeyA' || e.code === 'KeyS' || e.code === 'KeyD' ||
        e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight'
      ) {
        this.onUserIntervene?.('keyboard');
      }
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mousePointerId = null;
      this.moveTouchId = null;
      this.lookTouchId = null;
      this.canvas.style.cursor = 'grab';
    });
    this.canvas.addEventListener('click', (e) => {
      if (!this.enabled || e.pointerType === 'touch') return;
      const now = performance.now();
      // Cegah duplikasi atau onTap palsu setelah drag/touch yang sudah ditangani pointerup/touchend
      if (now - this.lastPointerActionTime < 600 || now - this.lastTouchTapTime < 600) return;
      this.onTap(e.clientX, e.clientY);
    });
  }

  update(dt) {
    if (!this.enabled) {
      if (this.keys.size > 0) this.keys.clear();
      this.mousePointerId = null;
      if (this.canvas.style.cursor !== 'default') this.canvas.style.cursor = 'default';
      return;
    }
    if (this.mousePointerId === null && this.canvas.style.cursor !== 'grab') {
      this.canvas.style.cursor = 'grab';
    }

    if (this.keys.has('ArrowLeft')) this.yaw += 1.8 * dt;
    if (this.keys.has('ArrowRight')) this.yaw -= 1.8 * dt;

    let forwardInput = -this.moveVec.y;
    let strafeInput = this.moveVec.x;
    if (this.keys.has('KeyW')) forwardInput += 1;
    if (this.keys.has('KeyS')) forwardInput -= 1;
    if (this.keys.has('KeyD')) strafeInput += 1;
    if (this.keys.has('KeyA')) strafeInput -= 1;

    const speed = 3.4 * dt;
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    const rx = Math.cos(this.yaw);
    const rz = -Math.sin(this.yaw);

    const rawX = this.camera.position.x + (fx * forwardInput + rx * strafeInput) * speed;
    const rawZ = this.camera.position.z + (fz * forwardInput + rz * strafeInput) * speed;
    const { x: nx, z: nz } = this.resolveCollision(rawX, rawZ);

    this.camera.position.x = nx;
    this.camera.position.z = nz;
    this.camera.rotation.set(this.pitch, this.yaw, 0);
  }
}
