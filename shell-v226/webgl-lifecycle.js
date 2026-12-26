/**
 * RadiEye v225 — WebGL Lifecycle Manager
 * Prevents repeated Android freezes on enter/exit navigation by enforcing:
 * - Mobile DPR cap (<= 1.5 on coarse pointers, <= 2 on desktop)
 * - Automatic pause/resume on document visibilitychange
 * - Full geometry, material, texture, and render-target disposal on unmount
 * - Safe WebGL context-loss recovery hooks
 */

export class WebGLLifecycleManager {
  constructor({ renderer, scene, canvas, onFrame, onContextLost, onContextRestored }) {
    this.renderer = renderer;
    this.scene = scene;
    this.canvas = canvas || renderer?.domElement || null;
    this.onFrame = onFrame;
    this.onContextLost = onContextLost;
    this.onContextRestored = onContextRestored;

    this._rafId = null;
    this._running = false;
    this._disposed = false;

    this._handleVisibility = this._handleVisibility.bind(this);
    this._handleContextLost = this._handleContextLost.bind(this);
    this._handleContextRestored = this._handleContextRestored.bind(this);
    this._loop = this._loop.bind(this);

    this.applySafePixelRatio();
    document.addEventListener("visibilitychange", this._handleVisibility);

    if (this.canvas) {
      this.canvas.addEventListener("webglcontextlost", this._handleContextLost, false);
      this.canvas.addEventListener("webglcontextrestored", this._handleContextRestored, false);
    }
  }

  applySafePixelRatio() {
    if (!this.renderer?.setPixelRatio) return;
    const isMobile =
      window.matchMedia?.("(pointer: coarse)").matches || window.innerWidth < 768;
    const cap = isMobile ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
  }

  start() {
    if (this._disposed || this._running || document.hidden) return;
    this._running = true;
    this._rafId = requestAnimationFrame(this._loop);
  }

  pause() {
    this._running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  _loop(timestamp) {
    if (!this._running || this._disposed) return;
    this.onFrame?.(timestamp);
    this._rafId = requestAnimationFrame(this._loop);
  }

  _handleVisibility() {
    if (document.hidden) {
      this.pause();
    } else if (!this._disposed) {
      this.start();
    }
  }

  _handleContextLost(event) {
    event.preventDefault();
    this.pause();
    this.onContextLost?.(event);
  }

  _handleContextRestored(event) {
    if (this._disposed) return;
    this.applySafePixelRatio();
    this.onContextRestored?.(event);
    this.start();
  }

  static disposeMaterial(material) {
    if (!material) return;
    const textureKeys = [
      "map",
      "alphaMap",
      "aoMap",
      "bumpMap",
      "displacementMap",
      "emissiveMap",
      "envMap",
      "lightMap",
      "metalnessMap",
      "normalMap",
      "roughnessMap",
    ];
    for (const key of textureKeys) {
      material[key]?.dispose?.();
    }
    material.dispose?.();
  }

  disposeScene() {
    if (!this.scene?.traverse) return;
    this.scene.traverse((obj) => {
      obj.geometry?.dispose?.();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => WebGLLifecycleManager.disposeMaterial(m));
      } else {
        WebGLLifecycleManager.disposeMaterial(obj.material);
      }
    });
  }

  dispose({ forceContextLoss = false } = {}) {
    if (this._disposed) return;
    this._disposed = true;
    this.pause();

    document.removeEventListener("visibilitychange", this._handleVisibility);
    if (this.canvas) {
      this.canvas.removeEventListener("webglcontextlost", this._handleContextLost, false);
      this.canvas.removeEventListener("webglcontextrestored", this._handleContextRestored, false);
    }

    this.disposeScene();
    this.renderer?.renderLists?.dispose?.();
    this.renderer?.dispose?.();

    if (forceContextLoss) {
      this.renderer?.forceContextLoss?.();
    }
  }
}
