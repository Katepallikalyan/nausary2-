import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Timer } from 'three/addons/misc/Timer.js';
import gsap from 'gsap';
import { Compass, Moon, Pause, Play, Sun, Sunrise } from 'lucide-react';
import { buildArchitecturalTerraceOrGarden } from '../../three/architecturalGardenBuilder';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewportCapability } from '../../hooks/useViewportCapability';
import { BotanicalPicture } from '../common/BotanicalPicture';

type WalkthroughVantage = 'courtyard' | 'pergola' | 'water' | 'canopy';
type TimeOfDay = 'morning' | 'golden' | 'twilight';

interface VantageConfig {
  id: WalkthroughVantage;
  label: string;
  caption: string;
  pos: [number, number, number];
  target: [number, number, number];
}

const VANTAGES: VantageConfig[] = [
  {
    id: 'courtyard',
    label: 'Courtyard Entry',
    caption: 'Architectural entry overlooking travertine planters, stepping pads & timber canopy',
    pos: [5.4, 2.75, 5.9],
    target: [-0.7, 1.0, -1.2],
  },
  {
    id: 'pergola',
    label: 'Pergola Lounge',
    caption: 'Inside the louvered cedar pavilion watching palm shadows move across stone',
    pos: [-1.1, 1.55, 1.2],
    target: [-2.4, 1.25, -2.5],
  },
  {
    id: 'water',
    label: 'Basalt Water Mirror',
    caption: 'Low reflective angle across dark stone water basin and brass bollards',
    pos: [4.6, 0.95, 3.2],
    target: [1.6, 0.65, -0.4],
  },
  {
    id: 'canopy',
    label: 'Specimen Border',
    caption: 'Close canopy promenade beside Monstera, fruiting citrus & flowering accents',
    pos: [-2.9, 1.65, 3.8],
    target: [-4.6, 1.2, -0.5],
  },
];

export const GardenWalkthroughCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { isMobile, hasWebGL } = useViewportCapability();
  const [enableOnMobile, setEnableOnMobile] = useState(false);

  const [vantage, setVantage] = useState<WalkthroughVantage>('courtyard');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('golden');
  const [breezePlaying, setBreezePlaying] = useState(!prefersReduced);

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const envRefs = useRef<{
    scene: THREE.Scene;
    sun: THREE.DirectionalLight;
    ambient: THREE.AmbientLight;
    lanterns: THREE.PointLight[];
  } | null>(null);

  const breezeRef = useRef(breezePlaying && !prefersReduced);
  useEffect(() => {
    breezeRef.current = breezePlaying && !prefersReduced;
  }, [breezePlaying, prefersReduced]);

  const shouldShowWebGL = hasWebGL && (!isMobile || enableOnMobile);

  // Smooth GSAP camera transition between architectural viewpoints
  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const cfg = VANTAGES.find((v) => v.id === vantage) ?? VANTAGES[0];
    const dur = prefersReduced ? 0.05 : 1.35;

    gsap.to(cam.position, {
      x: cfg.pos[0],
      y: cfg.pos[1],
      z: cfg.pos[2],
      duration: dur,
      ease: 'power3.inOut',
    });
    gsap.to(ctrl.target, {
      x: cfg.target[0],
      y: cfg.target[1],
      z: cfg.target[2],
      duration: dur,
      ease: 'power3.inOut',
      onUpdate: () => ctrl.update(),
    });
  }, [vantage, prefersReduced]);

  // Dynamic time-of-day atmospheric lighting
  useEffect(() => {
    const env = envRefs.current;
    if (!env) return;
    const { scene, sun, ambient, lanterns } = env;

    if (timeOfDay === 'morning') {
      scene.background = new THREE.Color(0xcde2dc);
      (scene.fog as THREE.FogExp2).color.setHex(0xcde2dc);
      sun.color.setHex(0xfff5e4);
      sun.intensity = 2.15;
      sun.position.set(8.0, 6.8, 4.0);
      ambient.color.setHex(0xe5f0ea);
      ambient.intensity = 0.72;
      lanterns.forEach((l) => (l.intensity = 0.25));
    } else if (timeOfDay === 'golden') {
      scene.background = new THREE.Color(0xd7e0cf);
      (scene.fog as THREE.FogExp2).color.setHex(0xd7e0cf);
      sun.color.setHex(0xffd089);
      sun.intensity = 2.65;
      sun.position.set(7.5, 5.6, 6.5);
      ambient.color.setHex(0xffe9c8);
      ambient.intensity = 0.54;
      lanterns.forEach((l) => (l.intensity = 1.25));
    } else {
      scene.background = new THREE.Color(0x0b1c15);
      (scene.fog as THREE.FogExp2).color.setHex(0x0b1c15);
      sun.color.setHex(0x7aa0b8);
      sun.intensity = 0.75;
      sun.position.set(-5.0, 8.0, -4.0);
      ambient.color.setHex(0x284539);
      ambient.intensity = 0.55;
      lanterns.forEach((l) => (l.intensity = 3.2));
    }
  }, [timeOfDay]);

  useEffect(() => {
    if (!shouldShowWebGL || !containerRef.current) return;
    const container = containerRef.current;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D architectural garden walkthrough. Drag to orbit, scroll to zoom, or select a viewpoint preset.'
    );
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xd7e0cf);
    scene.fog = new THREE.FogExp2(0xd7e0cf, 0.024);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.45;

    const garden = buildArchitecturalTerraceOrGarden('terrace-after');
    scene.add(garden.root);

    const ambient = new THREE.AmbientLight(0xffe9c8, 0.54);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffd089, 2.65);
    sun.position.set(7.5, 5.6, 6.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 30;
    sun.shadow.camera.left = -8;
    sun.shadow.camera.right = 8;
    sun.shadow.camera.top = 8;
    sun.shadow.camera.bottom = -8;
    sun.shadow.bias = -0.0005;
    sun.shadow.radius = 2.5;
    scene.add(sun);

    envRefs.current = { scene, sun, ambient, lanterns: garden.lanternLights };

    const initial = VANTAGES[0];
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 80);
    camera.position.set(...initial.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initial.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minPolarAngle = 0.22;
    controls.update();
    controlsRef.current = controls;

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

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        updateLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const timer = new Timer();

    const animate = (ts: number) => {
      timer.update(ts);
      const elapsed = timer.getElapsed();

      if (breezeRef.current) {
        for (const t of garden.swayTargets) {
          t.object.rotation.x = t.baseRotX + Math.sin(elapsed * t.speed + t.phase) * t.amplitude;
          t.object.rotation.z =
            t.baseRotZ + Math.cos(elapsed * t.speed * 0.8 + t.phase) * (t.amplitude * 0.6);
        }
        if (garden.waterMesh) {
          const pos = garden.waterMesh.geometry.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < pos.count; i++) {
            const wx = pos.getX(i);
            const wz = pos.getZ(i);
            pos.setY(i, Math.sin(wx * 2.4 + elapsed * 1.6) * 0.006 + Math.cos(wz * 2.2 + elapsed * 1.3) * 0.005);
          }
          pos.needsUpdate = true;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    const updateLoop = () => {
      if (document.hidden || !isVisible) renderer.setAnimationLoop(null);
      else renderer.setAnimationLoop(animate);
    };

    document.addEventListener('visibilitychange', updateLoop);
    updateLoop();

    return () => {
      renderer.setAnimationLoop(null);
      document.removeEventListener('visibilitychange', updateLoop);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      garden.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [shouldShowWebGL]);

  const activeConfig = VANTAGES.find((v) => v.id === vantage) ?? VANTAGES[0];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-gold-champagne/30 bg-forest-rich shadow-2xl">
      {/* Top interactive HUD bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold-champagne/20 bg-forest-deep/95 px-5 py-3.5">
        <div className="flex items-center gap-2.5 text-sm text-ivory">
          <Compass className="h-4 w-4 text-gold-champagne" aria-hidden="true" />
          <span className="font-medium">Interactive 3D Sanctuary Walkthrough</span>
          <span className="hidden text-xs text-ink-mist lg:inline">
            · Drag to orbit · Scroll to zoom
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-gold-champagne/25 bg-forest-rich p-1">
            <button
              type="button"
              onClick={() => setTimeOfDay('morning')}
              aria-pressed={timeOfDay === 'morning'}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-medium transition ${
                timeOfDay === 'morning'
                  ? 'bg-gold-champagne text-forest-deep'
                  : 'text-ink-mist hover:text-ivory'
              }`}
            >
              <Sunrise className="h-3.5 w-3.5" aria-hidden="true" />
              Morning
            </button>
            <button
              type="button"
              onClick={() => setTimeOfDay('golden')}
              aria-pressed={timeOfDay === 'golden'}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-medium transition ${
                timeOfDay === 'golden'
                  ? 'bg-gold-champagne text-forest-deep'
                  : 'text-ink-mist hover:text-ivory'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              Golden Hour
            </button>
            <button
              type="button"
              onClick={() => setTimeOfDay('twilight')}
              aria-pressed={timeOfDay === 'twilight'}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-medium transition ${
                timeOfDay === 'twilight'
                  ? 'bg-gold-champagne text-forest-deep'
                  : 'text-ink-mist hover:text-ivory'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              Lanterns
            </button>
          </div>

          {shouldShowWebGL && (
            <button
              type="button"
              onClick={() => setBreezePlaying((b) => !b)}
              aria-pressed={breezePlaying}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-gold-champagne/30 px-3.5 text-xs font-medium text-ivory transition hover:border-gold-bright"
            >
              {breezePlaying ? (
                <Pause className="h-3.5 w-3.5 text-gold-champagne" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5 text-gold-champagne" aria-hidden="true" />
              )}
              {breezePlaying ? 'Pause Breeze' : 'Play Breeze'}
            </button>
          )}
        </div>
      </div>

      {/* 3D Viewport / Mobile Fallback */}
      <div className="relative h-[420px] w-full sm:h-[500px] lg:h-[560px]">
        {shouldShowWebGL ? (
          <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        ) : (
          <div className="relative h-full w-full">
            <BotanicalPicture
              basePath="/images/gallery/terrace-after"
              alt="Rendered Aranya Atelier rooftop terrace sanctuary"
              width={1440}
              height={900}
              className="h-full w-full object-cover"
            />
            {isMobile && hasWebGL && (
              <div className="absolute inset-0 flex items-center justify-center bg-forest-deep/35 backdrop-blur-[1px]">
                <button
                  type="button"
                  onClick={() => setEnableOnMobile(true)}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gold-champagne px-6 py-3 text-sm font-semibold text-forest-deep shadow-lg transition hover:bg-gold-bright"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Launch Live 3D Walkthrough
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Camera Viewpoint Controls */}
      <div className="flex flex-col gap-3 border-t border-gold-champagne/20 bg-forest-deep/95 px-5 py-4 md:flex-row md:items-center md:justify-between">
        <p className="text-xs text-ink-mist md:max-w-md">{activeConfig.caption}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="3D Camera Viewpoints">
          {VANTAGES.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setVantage(v.id)}
              aria-pressed={vantage === v.id}
              className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                vantage === v.id
                  ? 'border-gold-champagne bg-gold-champagne text-forest-deep'
                  : 'border-gold-champagne/25 bg-forest-rich/70 text-ivory hover:border-gold-champagne/60'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
