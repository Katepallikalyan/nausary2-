import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Timer } from 'three/addons/misc/Timer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Box, RotateCw } from 'lucide-react';
import { buildBotanicalSpecimen } from '../../three/botanicalBuilders';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewportCapability } from '../../hooks/useViewportCapability';

gsap.registerPlugin(ScrollTrigger);

interface HeroBotanicalCanvasProps {
  triggerRef: React.RefObject<HTMLElement | null>;
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(246, 224, 176, 1)');
  grad.addColorStop(0.45, 'rgba(196, 158, 91, 0.55)');
  grad.addColorStop(1, 'rgba(196, 158, 91, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const HeroBotanicalCanvas: React.FC<HeroBotanicalCanvasProps> = ({ triggerRef }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { isMobile, hasWebGL } = useViewportCapability();
  const [forceMobile3D, setForceMobile3D] = useState(false);

  const reducedRef = useRef(prefersReduced);
  useEffect(() => {
    reducedRef.current = prefersReduced;
  }, [prefersReduced]);

  const shouldRenderWebGL = hasWebGL && (!isMobile || forceMobile3D) && !prefersReduced;

  useEffect(() => {
    if (!shouldRenderWebGL || !containerRef.current) return;

    const container = containerRef.current;
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D foreground tropical Monstera and palm fronds swaying in warm sunlight with drifting pollen motes'
    );
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.45;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 45);
    camera.position.set(-0.25, 1.48, 4.3);
    const lookTarget = new THREE.Vector3(0.45, 1.15, 0);
    camera.lookAt(lookTarget);

    // Natural pot-free swaying Monstera & palm foliage framing the lower-right sanctuary border
    const heroPlant = buildBotanicalSpecimen('monstera', '#1E4D32', { omitPot: true });
    heroPlant.group.position.set(1.92, -0.82, 0.25);
    heroPlant.group.scale.setScalar(1.04);
    scene.add(heroPlant.group);

    // Deep forest palm frond clusters framing the far right canopy
    const backPalm = buildBotanicalSpecimen('palm', '#1A442C', { omitPot: true });
    backPalm.group.position.set(2.85, -0.78, -0.65);
    backPalm.group.scale.setScalar(1.08);
    scene.add(backPalm.group);

    // Subtle left lower foreground palm silhouette for layered botanical parallax
    const forePalm = buildBotanicalSpecimen('palm', '#204E32', { omitPot: true });
    forePalm.group.position.set(-2.95, -1.12, 0.62);
    forePalm.group.rotation.y = 1.15;
    forePalm.group.scale.setScalar(0.84);
    scene.add(forePalm.group);

    // Floating golden botanical pollen particles
    const PARTICLE_COUNT = 380;
    const pGeo = new THREE.BufferGeometry();
    const pPositions = new Float32Array(PARTICLE_COUNT * 3);
    const pSpeeds = new Float32Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 9.0;
      pPositions[i * 3 + 1] = Math.random() * 4.5 - 0.4;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 5.0;
      pSpeeds[i] = 0.08 + Math.random() * 0.16;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pTex = createSoftParticleTexture();
    const pMat = new THREE.PointsMaterial({
      size: 0.055,
      map: pTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Natural sunlight key + cool garden bounce lighting
    scene.add(new THREE.AmbientLight(0xd9e8dc, 0.5));
    const keyLight = new THREE.DirectionalLight(0xffe6b8, 2.45);
    keyLight.position.set(4.5, 5.2, 4.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -1.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 3;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9ac7ad, 1.05);
    rimLight.position.set(-4.0, 2.5, -2.5);
    scene.add(rimLight);

    const warmPoolLight = new THREE.PointLight(0xd8b779, 1.15, 8);
    warmPoolLight.position.set(1.6, 0.9, 1.5);
    scene.add(warmPoolLight);

    // GSAP ScrollTrigger cinematic camera flight tied to hero scroll
    const scrollRig = { camZ: 4.3, camY: 1.48, camX: -0.25, plantRot: 0 };
    const scrollTween = triggerRef.current
      ? gsap.to(scrollRig, {
          camZ: 2.95,
          camY: 1.92,
          camX: 0.2,
          plantRot: 0.48,
          ease: 'none',
          scrollTrigger: {
            trigger: triggerRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        })
      : null;

    // Smooth pointer parallax
    const pointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // ResizeObserver for exact canvas aspect maintenance
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 1);
      const h = Math.max(entry.contentRect.height, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    // Pause loop when hidden or off-screen
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        updateLoopState();
      },
      { threshold: 0.12 }
    );
    io.observe(container);

    const timer = new Timer();

    const animate = (timestamp: number) => {
      timer.update(timestamp);
      const dt = Math.min(timer.getDelta(), 0.05);
      const elapsed = timer.getElapsed();

      if (!reducedRef.current) {
        smoothPointer.x += (pointer.x - smoothPointer.x) * 0.045;
        smoothPointer.y += (pointer.y - smoothPointer.y) * 0.045;

        // Organic gentle leaf sway
        for (const t of heroPlant.swayTargets) {
          t.object.rotation.x = t.baseRotX + Math.sin(elapsed * t.speed + t.phase) * t.amplitude;
          t.object.rotation.z =
            t.baseRotZ + Math.cos(elapsed * t.speed * 0.78 + t.phase) * (t.amplitude * 0.65);
        }
        for (const t of backPalm.swayTargets) {
          t.object.rotation.x = t.baseRotX + Math.sin(elapsed * t.speed + t.phase) * t.amplitude;
        }
        for (const t of forePalm.swayTargets) {
          t.object.rotation.x = t.baseRotX + Math.sin(elapsed * t.speed + t.phase) * t.amplitude;
        }

        // Subtle interactive rotation + scroll rig blend
        heroPlant.group.rotation.y =
          scrollRig.plantRot + smoothPointer.x * 0.16 + Math.sin(elapsed * 0.25) * 0.05;

        // Drifting golden botanical motes
        const posAttr = pGeo.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const i3 = i * 3;
          arr[i3 + 1] += pSpeeds[i] * dt;
          arr[i3] += Math.sin(elapsed * 0.6 + i) * 0.0012;
          if (arr[i3 + 1] > 4.2) {
            arr[i3 + 1] = -0.35;
          }
        }
        posAttr.needsUpdate = true;

        camera.position.set(
          scrollRig.camX + smoothPointer.x * 0.22,
          scrollRig.camY + smoothPointer.y * 0.12,
          scrollRig.camZ
        );
      } else {
        camera.position.set(scrollRig.camX, scrollRig.camY, scrollRig.camZ);
      }

      camera.lookAt(0.45, 1.05, 0);
      renderer.render(scene, camera);
    };

    const updateLoopState = () => {
      if (document.hidden || !isVisible) {
        renderer.setAnimationLoop(null);
      } else {
        renderer.setAnimationLoop(animate);
      }
    };

    const onVisChange = () => updateLoopState();
    document.addEventListener('visibilitychange', onVisChange);
    updateLoopState();

    return () => {
      renderer.setAnimationLoop(null);
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('pointermove', onPointerMove);
      ro.disconnect();
      io.disconnect();
      scrollTween?.scrollTrigger?.kill();
      scrollTween?.kill();

      heroPlant.dispose();
      backPalm.dispose();
      forePalm.dispose();
      pGeo.dispose();
      pMat.dispose();
      pTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [shouldRenderWebGL, triggerRef]);

  if (!shouldRenderWebGL) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        {isMobile && hasWebGL && !prefersReduced && (
          <button
            type="button"
            onClick={() => setForceMobile3D(true)}
            className="absolute right-4 top-[82px] z-20 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-gold-champagne/45 bg-forest-deep/90 px-3.5 py-1.5 text-xs font-medium text-ivory backdrop-blur-md transition hover:border-gold-bright hover:bg-forest-rich"
          >
            <Box className="h-3.5 w-3.5 text-gold-champagne" aria-hidden="true" />
            Live 3D View
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute bottom-20 right-6 hidden items-center gap-2 rounded-full border border-gold-champagne/25 bg-forest-deep/75 px-3.5 py-1.5 text-xs text-ink-mist backdrop-blur-md md:inline-flex">
        <RotateCw className="h-3.5 w-3.5 text-gold-champagne" aria-hidden="true" />
        <span>Move pointer to shift light &amp; foliage</span>
      </div>
    </div>
  );
};
