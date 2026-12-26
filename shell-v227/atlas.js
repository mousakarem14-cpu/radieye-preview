/* RadiEye v226 — 3D atlas screen.
   Our own GLB models (models/v86), our own imaging-look table, wrapped in the starter kit's
   WebGLLifecycleManager (mobile DPR cap, pause when the tab is hidden, full dispose on leave).
   No service worker anywhere near it. */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { WebGLLifecycleManager } from "./webgl-lifecycle.js";

const BASE = "../models/v86/";

/* our app's own look table: system -> [colour, opacity] per imaging look */
const LOOKS = {
  model: null,
  xray: {
    Skin: [0x000000, 0],
    Skeleton: [0xf4f7f8, 1],
    Muscles: [0x2a3538, 0.2],
    Organs: [0x55646b, 0.3],
    Vessels: [0x8ea3ac, 0.3],
  },
  ct: {
    Skin: [0x000000, 0],
    Skeleton: [0xffffff, 1],
    Muscles: [0x6d7377, 0.85],
    Organs: [0x9aa2a6, 0.9],
    Vessels: [0xd0d6d9, 0.9],
  },
  mri: {
    Skin: [0x4e5a66, 0.3],
    Skeleton: [0x141a20, 1],
    Muscles: [0xa8bccd, 0.9],
    Organs: [0xe8f1fb, 0.95],
    Vessels: [0xffffff, 0.95],
  },
  us: {
    Skin: [0x7fe0e6, 0.06],
    Skeleton: [0xe8ffff, 0.95],
    Muscles: [0x2f9aa4, 0.22],
    Organs: [0x3fb3bd, 0.28],
    Vessels: [0x1f7d86, 0.3],
  },
};

const POSES = {
  stand: [0, 0, 0],
  supine: [-Math.PI / 2, 0, 0],
  prone: [Math.PI / 2, 0, 0],
  rlat: [0, 0, Math.PI / 2],
  llat: [0, 0, -Math.PI / 2],
};

export function createAtlas({ canvas, onStatus, onLoaded, studio = false, background = false, dramatic = false }) {
  const state = { gender: "male", look: "model", pose: "stand", opacity: 1, cut: null, autoRotate: false,
    layers: { Skin: true, Skeleton: true, Organs: false, Muscles: false, Vessels: false } };
  const groups = new Map();
  const loaded = new Set();
  const loading = new Set();
  let renderer, scene, camera, controls, lifecycle, root, disposed = false;
  let fitted = false, clipPlane = null, zRange = null;

  function status(msg) { onStatus && onStatus(msg); }

  function init() {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setClearAlpha(0);
    if (dramatic) {
      renderer.setClearColor(0x08070a, 1);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
    }
    renderer.localClippingEnabled = true;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(38, 1, 0.01, 200);
    camera.position.set(0, 1.2, 4);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    if (background) { controls.enableZoom = false; controls.enablePan = false; controls.autoRotate = true; controls.autoRotateSpeed = 0.35; }
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 0.6;
    controls.maxDistance = 12;
    controls.target.set(0, 1.0, 0);

    if (dramatic) {
      scene.add(new THREE.AmbientLight(0xffffff, 0.08));
      const rake = new THREE.DirectionalLight(0xffe4d4, 3.1);
      rake.position.set(-4.6, 2.0, 2.6);
      scene.add(rake);
      const edge = new THREE.DirectionalLight(0xff8a63, 0.85);
      edge.position.set(3.2, 1.4, -3.2);
      scene.add(edge);
    } else {
      scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, studio ? 1.1 : 1.5));
    }
    const key = new THREE.DirectionalLight(0xffffff, dramatic ? 0.25 : 1.4);
    key.position.set(2.5, 4, 3);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.6);
    fill.position.set(-3, 1.5, -2);
    scene.add(fill);
    if (studio) {
      const rim = new THREE.DirectionalLight(0xbfe9ff, 1.1);
      rim.position.set(-2.5, 3, -4);
      scene.add(rim);
      const under = new THREE.DirectionalLight(0x9fd8d2, 0.35);
      under.position.set(1.5, -2, 2);
      scene.add(under);
    }

    root = new THREE.Group();
    scene.add(root);

    lifecycle = new WebGLLifecycleManager({
      renderer, scene, canvas,
      onFrame: () => {
        if (motion && root) root.rotation.y = Math.sin(performance.now() / 2600) * 0.28;
        controls.update();
        renderer.render(scene, camera);
      },
    });
    lifecycle.start();
    resize();
    window.addEventListener("resize", resize);
  }

  function resize() {
    if (!renderer || disposed) return;
    const host = canvas.parentElement;
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function loadLayer(system) {
    if (loaded.has(system) || loading.has(system)) return Promise.resolve();
    loading.add(system);
    status(`${system} …`);
    const url = `${BASE}${state.gender}-${system.toLowerCase()}.glb`;
    return new Promise((resolve) => {
      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(url, (gltf) => {
        const g = gltf.scene;
        g.userData.system = system;
        g.traverse((o) => {
          if (o.isMesh) {
            if (dramatic) {
              const DRAMATIC_MAT = {
                Muscles: { color: 0x9c3a29, roughness: 0.6, metalness: 0.07 },
                Skin: { color: 0x2b1315, roughness: 0.86, metalness: 0.0, transparent: true, opacity: 0.18 },
                Skeleton: { color: 0xd8c3a5, roughness: 0.52, metalness: 0.05 },
                Vessels: { color: 0xa8382f, roughness: 0.58, metalness: 0.06 },
              };
              const m = DRAMATIC_MAT[system];
              if (m) o.material = new THREE.MeshStandardMaterial({ flatShading: true, ...m });
            }
            o.userData.system = system;
            o.userData.base = { color: o.material.color ? o.material.color.clone() : null, opacity: o.material.opacity, transparent: o.material.transparent };
          }
        });
        g.visible = !!state.layers[system];
        groups.set(system, g);
        root.add(g);
        loaded.add(system);
        loading.delete(system);
        applyLook();
        applyCut();
        if (!fitted) fitCamera();
        onLoaded && onLoaded(system, loaded.size);
        status("");
        resolve();
      }, undefined, () => {
        loading.delete(system);
        status(`${system}: could not load`);
        resolve();
      });
    });
  }

  function fitCamera() {
    const box = new THREE.Box3();
    groups.forEach((g) => box.expandByObject(g));
    if (box.isEmpty()) return;
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const height = Math.max(size.y, 0.5);
    zRange = [box.min.z, box.max.z];
    const aspect = (canvas.clientWidth || 1) / (canvas.clientHeight || 1);
    const dist = height * (background ? (aspect > 1 ? 2.05 : 2.75) : 1.85);
    camera.position.set(0, center.y + height * (background ? -0.02 : 0.05), center.z + dist);
    controls.target.set(0, center.y - (background ? height * 0.12 : 0), center.z);
    camera.near = height / 100;
    camera.far = height * 20;
    camera.updateProjectionMatrix();
    controls.update();
    fitted = true;
  }

  function applyLook() {
    const look = LOOKS[state.look];
    groups.forEach((g, system) => {
      g.visible = !!state.layers[system];
      g.traverse((o) => {
        if (!o.isMesh) return;
        const base = o.userData.base;
        if (!look) {
          if (base?.color) o.material.color.copy(base.color);
          o.material.opacity = base ? base.opacity : 1;
          o.material.transparent = base ? base.transparent : false;
          o.material.depthWrite = true;
          o.material.needsUpdate = true;
          return;
        }
        const entry = look[system];
        if (!entry) return;
        const [hex, baseAlpha] = entry;
        const alpha = system === "Skin" ? baseAlpha * state.opacity : baseAlpha;
        if (o.material.color) o.material.color.setHex(hex);
        o.material.opacity = alpha;
        o.material.transparent = alpha < 1;
        o.material.depthWrite = alpha > 0.9;
        o.material.needsUpdate = true;
      });
    });
  }

  function applyOpacity() {
    applyLook();
  }

  function applyCut() {
    if (!renderer) return;
    const mats = [];
    groups.forEach((g) => g.traverse((o) => { if (o.isMesh) mats.push(o.material); }));
    if (state.cut == null || !zRange) {
      mats.forEach((m) => { m.clippingPlanes = null; m.needsUpdate = true; });
      return;
    }
    if (!clipPlane) clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const [z0, z1] = zRange;
    // 0 = no cut (plane in front of the body), 100 = cut all the way to the back
    const t = 1 - state.cut / 100;
    clipPlane.constant = z0 + (z1 - z0) * t + (z1 - z0) * 0.02;
    mats.forEach((m) => { m.clippingPlanes = [clipPlane]; m.clipShadows = true; m.needsUpdate = true; });
  }

  let motion = 0;

  function applyPose() {
    if (!root) return;
    const [x, y, z] = POSES[state.pose] || POSES.stand;
    root.rotation.set(x, y, z);
  }

  return {
    state,
    start() {
      if (!renderer) init();
      else { lifecycle.start(); resize(); }
      if (dramatic) {
        state.layers = { Skin: false, Skeleton: false, Organs: false, Muscles: true, Vessels: false };
        loadLayer("Muscles");
        return;
      }
      // first paint is skin + skeleton; organs arrive only when asked for
      loadLayer("Skin");
      loadLayer("Skeleton");
    },
    pause() { lifecycle && lifecycle.pause(); },
    resize,
    setGender(g) {
      if (g === state.gender) return;
      state.gender = g;
      groups.forEach((grp) => { root.remove(grp); disposeGroup(grp); });
      groups.clear(); loaded.clear(); fitted = false;
      const wanted = Object.keys(state.layers).filter((k) => state.layers[k]);
      (wanted.length ? wanted : ["Skin"]).forEach(loadLayer);
    },
    setLayer(system, on) {
      state.layers[system] = on;
      if (on) loadLayer(system).then(applyLook);
      else applyLook();
    },
    setLook(look) { state.look = look; applyLook(); },
    setOpacity(v) { state.opacity = v; applyOpacity(); },
    setCut(v) { state.cut = v; applyCut(); },
    setQuality(level) {
      if (!renderer) return;
      const cap = level === "low" ? 1 : 2;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
      resize();
    },
    setMotion(on) { motion = on ? 1 : 0; },
    setPosition(key) {
      const P = {
        front: [0, 0, 0], side: [0, Math.PI / 2, 0], back: [0, Math.PI, 0],
        oblique: [0, Math.PI / 5, 0], supine: [-Math.PI / 2, 0, 0], prone: [Math.PI / 2, 0, 0],
        lordotic: [0.22, 0, 0], decubitus: [0, 0, Math.PI / 2],
      };
      const [x, y, z] = P[key] || P.front;
      state.pose = key;
      if (root) root.rotation.set(x, y, z);
    },
    /* place a marker where the user taps the surface; a marker, not a fracture in the mesh */
    markInjury(clientX, clientY) {
      if (!renderer || !camera) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      const ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, camera);
      const meshes = [];
      groups.forEach((g) => g.traverse((o) => { if (o.isMesh && o.visible && (!o.material || o.material.opacity > 0.2)) meshes.push(o); }));
      const hits = ray.intersectObjects(meshes, false);
      if (!hits.length) return null;
      const hit = hits[0];
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(Math.max(0.012, camera.position.distanceTo(hit.point) * 0.012), 18, 14),
        new THREE.MeshBasicMaterial({ color: 0xff5a4d })
      );
      marker.position.copy(hit.point);
      scene.add(marker);
      if (!scene.userData.markers) scene.userData.markers = [];
      scene.userData.markers.push(marker);
      return hit.point;
    },
    addMarkerAt(x, y, z) {
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.014, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xff5a4d })
      );
      marker.position.set(x, y, z);
      scene.add(marker);
      if (!scene.userData.markers) scene.userData.markers = [];
      scene.userData.markers.push(marker);
      return marker;
    },
    /* three taps: two rays, the angle at the middle one */
    tapPoint(clientX, clientY) {
      if (!renderer || !camera) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      const ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, camera);
      const meshes = [];
      groups.forEach((g) => g.traverse((o) => { if (o.isMesh && o.visible && (!o.material || o.material.opacity > 0.2)) meshes.push(o); }));
      const hits = ray.intersectObjects(meshes, false);
      if (!hits.length) return null;
      const p = hits[0].point.clone();
      this.addMarkerAt(p.x, p.y, p.z);
      if (!scene.userData.anglePts) scene.userData.anglePts = [];
      scene.userData.anglePts.push(p);
      const pts = scene.userData.anglePts;
      let deg = null;
      if (pts.length === 3) {
        const [a, b, c] = pts;
        const v1 = new THREE.Vector3().subVectors(a, b).normalize();
        const v2 = new THREE.Vector3().subVectors(c, b).normalize();
        deg = (Math.acos(Math.min(1, Math.max(-1, v1.dot(v2)))) * 180) / Math.PI;
        scene.userData.anglePts = [];
      }
      return { point: p, angle: deg, count: pts.length };
    },
    clearMarkers() {
      (scene?.userData.markers || []).forEach((m) => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
      scene.userData.markers = [];
    },
    setAutoRotate(on) { state.autoRotate = on; if (controls) { controls.autoRotate = on; controls.autoRotateSpeed = 1.2; } },
    resetView() {
      if (!renderer) return;
      fitted = false;
      groups.forEach((g) => { g.rotation.set(0, 0, 0); });
      fitCamera();
      state.pose = "stand"; state.cut = null; state.look = "model"; state.opacity = 1;
      applyPose(); applyLook(); applyCut();
    },
    zoom(factor) {
      if (!camera || !controls) return;
      const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
      const len = Math.max(0.4, Math.min(14, dir.length() * factor));
      camera.position.copy(controls.target).add(dir.setLength(len));
      controls.update();
    },
    isolate(system) {
      Object.keys(state.layers).forEach((k) => { state.layers[k] = k === system; });
      if (!loaded.has(system)) loadLayer(system).then(applyLook); else applyLook();
    },
    showAll() {
      Object.keys(state.layers).forEach((k) => { state.layers[k] = k === "Skin" || k === "Skeleton"; });
      applyLook();
    },
    setPose(pose) { state.pose = pose; applyPose(); },
    dispose() {
      disposed = true;
      window.removeEventListener("resize", resize);
      groups.forEach((g) => { root.remove(g); disposeGroup(g); });
      groups.clear();
      lifecycle && lifecycle.dispose({ forceContextLoss: true });
    },
  };

  function disposeGroup(g) {
    g.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry?.dispose?.();
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => m?.dispose?.());
    });
  }
}
