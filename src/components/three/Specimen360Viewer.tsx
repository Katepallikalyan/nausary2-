import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Timer } from 'three/addons/misc/Timer.js';
import { Pause, Play, RotateCcw, Sun } from 'lucide-react';
import type { PlantSpecimen } from '../../types/botanical';
import { buildBotanicalSpecimen } from '../../three/botanicalBuilders';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Specimen360ViewerProps {
  plant: PlantSpecimen;
}

type StudioLightMode = 'morning' | 'golden' | 'gallery';

export const Specimen360Viewer: React.FC<Specimen360ViewerProps> = ({ plant }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [autoRotate, setAutoRotate] = useState(!prefersReduced);
  const [lightMode, setLightMode] = useState<StudioLightMode>('morning');
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const lightSceneRef = useRef<{
    keyLight: THREE.DirectionalLight;
    ambient: THREE.AmbientLight;
    bg: THREE.Color;
    scene: THREE.Scene;
  } | null>(null);

  const autoRotateRef = useRef(autoRotate && !prefersReduced);
  useEffect(() => {
    autoRotateRef.current = autoRotate && !prefersReduced;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotateRef.current;
    }
  }, [autoRotate, prefersReduced]);

  useEffect(() => {
    const info = lightSceneRef.current;
    if (!info) return;
    if (lightMode === 'morning') {
      info.keyLight.color.setHex(0xfff7e6);
      info.keyLight.intensity = 2.4;
      info.ambient.intensity = 0.7;
      info.scene.background = new THREE.Color(0x132b1e);
    } else if (lightMode === 'golden') {
      info.keyLight.color.setHex(0xffcb80);
      info.keyLight.intensity = 2.8;
      info.ambient.intensity = 0.5;
      info.scene.background = new THREE.Color(0x162419);
    } else {
      info.keyLight.color.setHex(0xe8efe8);
      info.keyLight.intensity = 1.9;
      info.ambient.intensity = 0.85;
      info.scene.background = new THREE.Color(0x0b1d14);
    }
  }, [lightMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute(
      'aria-label',
      `Interactive 360 degree 3D viewer for ${plant.name}. Drag to rotate and scroll to zoom.`
    );
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x132b1e);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.6;

    const built = buildBotanicalSpecimen(plant.model3DType, plant.accentHex);
    scene.add(built.group);

    // Pedestal floor & brass ring
    const floorGeo = new THREE.CylinderGeometry(1.15, 1.25, 0.14, 48);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1c3426, roughness: 0.78 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.07;
    floor.receiveShadow = true;
    scene.add(floor);

    const ringGeo = new THREE.TorusGeometry(1.15, 0.014, 12, 64);
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xc49e5b, metalness: 0.85, roughness: 0.3 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    scene.add(ring);

    const box = new THREE.Box3().setFromObject(built.group);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const radius = Math.max(size.x, size.y, size.z) * 0.7;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.set(radius * 1.45, center.y + size.y * 0.25, radius * 2.1);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, center.y * 0.9, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = Math.max(1.4, radius * 1.1);
    controls.maxDistance = Math.max(4.8, radius * 4.2);
    controls.maxPolarAngle = Math.PI * 0.54;
    controls.minPolarAngle = 0.2;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 1.25;
    controls.update();
    controlsRef.current = controls;

    const ambient = new THREE.AmbientLight(0xf6f2e8, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff7e6, 2.4);
    keyLight.position.set(3.5, 4.5, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 3;
    keyLight.shadow.camera.bottom = -1.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rim = new THREE.DirectionalLight(0xc49e5b, 0.9);
    rim.position.set(-3, 2.2, -2.5);
    scene.add(rim);

    lightSceneRef.current = { keyLight, ambient, bg: scene.background as THREE.Color, scene };

    const ro = new ResizeObserver((entries) => {
      const e = entries[0];
      if (!e) return;
      const w = Math.max(e.contentRect.width, 1);
      const h = Math.max(e.contentRect.height, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const timer = new Timer();

    const animate = (ts: number) => {
      timer.update(ts);
      const elapsed = timer.getElapsed();
      if (!prefersReduced) {
        for (const t of built.swayTargets) {
          t.object.rotation.x = t.baseRotX + Math.sin(elapsed * t.speed + t.phase) * t.amplitude;
        }
      }
      controls.update();
      renderer.render(scene, camera);
    };

    renderer.setAnimationLoop(animate);

    return () => {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      controls.dispose();
      built.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [plant.id, plant.model3DType, plant.accentHex, plant.name, prefersReduced]);

  const handleResetView = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.set(1.8, 1.5, 2.8);
    ctrl.update();
  };

  return (
    <div className="relative h-full min-h-[360px] w-full overflow-hidden rounded-xl border border-gold-champagne/25 bg-forest-rich">
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-gold-champagne/30 bg-forest-deep/80 px-3 py-1 text-xs font-medium text-ivory backdrop-blur-md">
        360° Interactive Specimen · Drag to Orbit · Scroll to Zoom
      </div>

      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 rounded-full border border-gold-champagne/25 bg-forest-deep/85 p-1 backdrop-blur-md">
          {(['morning', 'golden', 'gallery'] as StudioLightMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setLightMode(mode)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-medium capitalize transition ${
                lightMode === mode
                  ? 'bg-gold-champagne text-forest-deep'
                  : 'text-ink-mist hover:text-ivory'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              {mode}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            aria-pressed={autoRotate}
            aria-label={autoRotate ? 'Pause 360 rotation' : 'Resume 360 rotation'}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-gold-champagne/30 bg-forest-deep/85 px-3.5 text-xs font-medium text-ivory backdrop-blur-md transition hover:border-gold-bright"
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {autoRotate ? 'Pause' : 'Spin'}
          </button>

          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset 3D camera angle"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-gold-champagne/30 bg-forest-deep/85 px-3.5 text-xs font-medium text-ivory backdrop-blur-md transition hover:border-gold-bright"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};
