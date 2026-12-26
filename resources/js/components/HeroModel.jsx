import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const MODELS = {
  mug: {
    url: '/three/free_hot_chocolate__marshmallow_mug.glb',
    scale: 1.48,
    yOffset: -0.02,
    radius: 2.95,
    elevation: 0.72,
    label: 'Marshmallow Hot Cocoa',
  },
  machine: {
    url: '/three/coffee_machine_3d_model.glb',
    scale: 1.65,
    yOffset: 0.04,
    radius: 3.15,
    elevation: 0.62,
    label: 'Slow Bar Espresso Machine',
  },
};

const MAX_DPR = 1.5;
const IDLE_FRAME_MS = 1000 / 30;
const loader = new GLTFLoader();
const modelCache = new Map();

function fitModel(model, targetScale = 1.45, yOffset = 0) {
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = targetScale / maxDim;
  model.scale.setScalar(scale);
  model.position.set(
    -center.x * scale,
    -center.y * scale + yOffset,
    -center.z * scale,
  );
  return model;
}

function disposeObject(root) {
  const materials = new Set();
  root.traverse((node) => {
    if (node.geometry) node.geometry.dispose();
    if (node.material) {
      (Array.isArray(node.material) ? node.material : [node.material]).forEach(
        (material) => materials.add(material),
      );
    }
  });
  materials.forEach((material) => {
    Object.values(material).forEach((value) => {
      if (value && value.isTexture) value.dispose();
    });
    material.dispose();
  });
}

function loadCachedModel(url, config) {
  const cached = modelCache.get(url);
  if (cached) {
    cached.refs += 1;
    return Promise.resolve(cached.scene);
  }

  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (gltf) => {
        const existing = modelCache.get(url);
        if (existing) {
          existing.refs += 1;
          disposeObject(gltf.scene);
          resolve(existing.scene);
          return;
        }

        const scene = fitModel(gltf.scene, config.scale, config.yOffset);
        scene.traverse((node) => {
          if (node.isMesh && node.material) {
            const mats = Array.isArray(node.material)
              ? node.material
              : [node.material];
            mats.forEach((mat) => {
              if ('envMapIntensity' in mat) mat.envMapIntensity = 1.1;
              mat.needsUpdate = true;
            });
          }
        });

        modelCache.set(url, { scene, refs: 1 });
        resolve(scene);
      },
      undefined,
      reject,
    );
  });
}

function releaseCachedModel(url) {
  const entry = modelCache.get(url);
  if (!entry) return;
  entry.refs -= 1;
  if (entry.refs <= 0) {
    disposeObject(entry.scene);
    modelCache.delete(url);
  }
}

function createSoftShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  gradient.addColorStop(0, 'rgba(8, 5, 3, 0.58)');
  gradient.addColorStop(0.45, 'rgba(12, 8, 5, 0.24)');
  gradient.addColorStop(1, 'rgba(12, 8, 5, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export default function HeroModel({
  modelKey = 'mug',
  active = true,
  className = '',
}) {
  const wrapRef = useRef(null);
  const [status, setStatus] = useState('loading');
  const [dragging, setDragging] = useState(false);

  const activeConfig = MODELS[modelKey] ?? MODELS.mug;
  const configRef = useRef(activeConfig);
  configRef.current = activeConfig;
  const activeRef = useRef(active);
  activeRef.current = active;

  const rotationRef = useRef({
    azimuth: 0.62,
    polar: 0.24,
    targetAzimuth: 0.62,
    targetPolar: 0.24,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    lastInteract: 0,
  });

  const modelGroupRef = useRef(null);
  const engineRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;

    const reduce =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const size = {
      w: Math.max(Math.round(wrap.clientWidth) || 520, 200),
      h: Math.max(Math.round(wrap.clientHeight) || 520, 200),
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(27, size.w / size.h, 0.1, 100);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
    renderer.setSize(size.w, size.h, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    wrap.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xfff1dc, 0x3b2618, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.8);
    keyLight.position.set(3.2, 4.8, 3.4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd9b98c, 0.9);
    fillLight.position.set(-3.8, 1.4, 2.6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffeed6, 1.45);
    rimLight.position.set(-2.0, 3.0, -3.5);
    scene.add(rimLight);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);
    modelGroupRef.current = modelGroup;

    const shadowTex = createSoftShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.15, 2.15);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.68;
    scene.add(shadow);

    const applyCamera = (rot, cfg) => {
      const clampedPolar = Math.max(-0.08, Math.min(0.68, rot.polar));
      const cosP = Math.cos(clampedPolar);
      const radius = cfg.radius;
      camera.position.set(
        Math.sin(rot.azimuth) * cosP * radius,
        cfg.elevation * 0.55 + Math.sin(clampedPolar) * radius,
        Math.cos(rot.azimuth) * cosP * radius,
      );
      camera.lookAt(0, 0.04, 0);
    };

    const renderStatic = () => {
      if (!activeRef.current || document.hidden) return;
      applyCamera(rotationRef.current, configRef.current);
      renderer.render(scene, camera);
    };

    let raf = 0;
    let timer = 0;
    let lastTick = 0;
    let lastRender = 0;
    let elapsed = 0;

    const pause = () => {
      if (raf) cancelAnimationFrame(raf);
      if (timer) window.clearTimeout(timer);
      raf = 0;
      timer = 0;
      lastTick = 0;
    };

    const tick = (now) => {
      raf = 0;
      if (!activeRef.current || document.hidden || reduce) return;

      const dt = lastTick ? Math.min((now - lastTick) / 1000, 0.05) : 0;
      lastTick = now;
      elapsed += dt;

      const cfg = configRef.current;
      const rot = rotationRef.current;
      const idle = !rot.isDragging && now - rot.lastInteract > 1200;
      if (idle) rot.targetAzimuth += dt * 0.24;

      const damping = 1 - Math.exp(-7 * dt);
      rot.azimuth += (rot.targetAzimuth - rot.azimuth) * damping;
      rot.polar += (rot.targetPolar - rot.polar) * damping;

      const settling =
        Math.abs(rot.targetAzimuth - rot.azimuth) > 0.002 ||
        Math.abs(rot.targetPolar - rot.polar) > 0.002;
      const highRate = rot.isDragging || settling;

      if (highRate || now - lastRender >= IDLE_FRAME_MS) {
        applyCamera(rot, cfg);
        modelGroup.position.y = Math.sin(elapsed * 0.85) * 0.02;
        renderer.render(scene, camera);
        lastRender = now;
      }

      if (highRate) {
        raf = requestAnimationFrame(tick);
      } else {
        const wait = Math.max(0, IDLE_FRAME_MS - (now - lastRender));
        timer = window.setTimeout(() => {
          timer = 0;
          wake();
        }, wait);
      }
    };

    const wake = (immediate = false) => {
      if (!activeRef.current || document.hidden) return;
      if (reduce) {
        renderStatic();
        return;
      }
      if (immediate && timer) {
        window.clearTimeout(timer);
        timer = 0;
      }
      if (raf || timer) return;
      lastTick = 0;
      raf = requestAnimationFrame(tick);
    };

    engineRef.current = { wake, pause, renderStatic };

    let resizeRaf = 0;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.round(entry.contentRect.width), 200);
      const h = Math.max(Math.round(entry.contentRect.height), 200);
      if (w === size.w && h === size.h) return;
      size.w = w;
      size.h = h;
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
        renderer.setSize(w, h, false);
        renderStatic();
      });
    });
    resizeObserver.observe(wrap);

    const onVisibility = () => {
      if (document.hidden) pause();
      else wake();
    };
    document.addEventListener('visibilitychange', onVisibility);
    wake();

    return () => {
      pause();
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      modelGroupRef.current = null;
      engineRef.current = null;
      // Model geometries/materials belong to the shared cache; only dispose local assets.
      shadowGeo.dispose();
      shadowMat.dispose();
      if (shadowTex) shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === wrap) {
        wrap.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    activeRef.current = active;
    if (active) engineRef.current?.wake();
    else engineRef.current?.pause();
  }, [active]);

  // Load / swap GLB whenever modelKey changes (cached after first load)
  useEffect(() => {
    const group = modelGroupRef.current;
    if (!group) return undefined;

    let cancelled = false;
    let acquiredUrl = null;
    setStatus('loading');

    loadCachedModel(activeConfig.url, activeConfig)
      .then((scene) => {
        if (cancelled) {
          releaseCachedModel(activeConfig.url);
          return;
        }
        acquiredUrl = activeConfig.url;
        while (group.children.length > 0) {
          group.remove(group.children[0]);
        }
        group.add(scene.clone(true));
        setStatus('ready');
        engineRef.current?.renderStatic();
        engineRef.current?.wake();
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
      if (acquiredUrl) releaseCachedModel(acquiredUrl);
    };
  }, [activeConfig]);

  const handlePointerDown = (event) => {
    const rot = rotationRef.current;
    rot.isDragging = true;
    rot.lastX = event.clientX;
    rot.lastY = event.clientY;
    rot.lastInteract = performance.now();
    setDragging(true);
    engineRef.current?.wake(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const rot = rotationRef.current;
    if (!rot.isDragging) return;
    const dx = event.clientX - rot.lastX;
    const dy = event.clientY - rot.lastY;
    rot.lastX = event.clientX;
    rot.lastY = event.clientY;
    rot.targetAzimuth -= dx * 0.0085;
    rot.targetPolar = Math.max(
      -0.05,
      Math.min(0.65, rot.targetPolar + dy * 0.0055),
    );
    rot.lastInteract = performance.now();
    engineRef.current?.wake(true);
  };

  const handlePointerUp = () => {
    const rot = rotationRef.current;
    rot.isDragging = false;
    rot.lastInteract = performance.now();
    setDragging(false);
  };

  return (
    <div
      className={['hero-model-stage', className].filter(Boolean).join(' ')}
      data-dragging={dragging ? '' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      role="img"
      aria-label={`Interactive 3D view of ${activeConfig.label}`}
    >
      <div ref={wrapRef} className="hero-model-canvas" />
      {status === 'loading' && (
        <div className="hero-model-status" aria-live="polite">
          <span className="hero-model-spinner" />
          <span>Preparing view…</span>
        </div>
      )}
      {status === 'error' && (
        <div className="hero-model-status hero-model-status--error">
          <span>3D preview unavailable on this device.</span>
        </div>
      )}
    </div>
  );
}
