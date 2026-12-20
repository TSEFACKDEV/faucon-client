'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Scène 3D du hero Faucon : port de nuit, porte-conteneurs en mouvement,
 * conteneur suivi (or) avec balise lumineuse, grue portuaire en arrière-plan.
 * Three.js impératif, sans dépendance React Three Fiber : un seul canvas,
 * géométries simples, pas d'ombres, DPR plafonné, pause hors écran.
 */
export default function ContainerHeroScene({ className = '' }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      mount.dataset.fallback = 'true';
      return;
    }

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reduceQuery.matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x04101f, 0.028);

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 260);
    const baseCam = new THREE.Vector3(9.6, 4.7, 14.2);
    const lookTarget = new THREE.Vector3(0.6, 1.15, 0);
    camera.position.copy(baseCam);
    camera.lookAt(lookTarget);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    /* ── Lumières ─────────────────────────────────────────────── */
    const hemi = new THREE.HemisphereLight(0x9fd4ff, 0x020814, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffd08a, 1.9);
    keyLight.position.set(-8, 10, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x3fc8ff, 1.4);
    rimLight.position.set(7, 5, -8);
    scene.add(rimLight);

    const shipGlow = new THREE.PointLight(0x2bc4ff, 38, 22, 2);
    shipGlow.position.set(2.5, 3.2, 2.2);
    scene.add(shipGlow);

    /* ── Océan (shader grille + vagues) ───────────────────────── */
    const oceanUniforms = {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(0x030d1b) },
      uGlow: { value: new THREE.Color(0x0a3350) },
    };
    const oceanGeo = track(new THREE.PlaneGeometry(240, 160, 96, 64));
    const oceanMat = track(
      new THREE.ShaderMaterial({
        uniforms: oceanUniforms,
        transparent: false,
        vertexShader: /* glsl */ `
          uniform float uTime;
          varying vec3 vPos;
          varying float vWave;
          void main() {
            vec3 p = position;
            float w = sin(p.x * 0.32 + uTime * 0.85) * 0.16
                    + cos(p.y * 0.26 - uTime * 0.55) * 0.13
                    + sin((p.x + p.y) * 0.17 + uTime * 0.35) * 0.09;
            p.z += w;
            vWave = w;
            vPos = p;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uDeep;
          uniform vec3 uGlow;
          varying vec3 vPos;
          varying float vWave;
          void main() {
            vec2 g = abs(fract(vPos.xy * 0.22) - 0.5) / fwidth(vPos.xy * 0.22);
            float line = 1.0 - min(min(g.x, g.y), 1.0);
            vec3 col = mix(uDeep, uGlow, clamp(vWave * 1.6 + 0.32, 0.0, 1.0));
            col += vec3(0.0, 0.55, 0.9) * line * 0.28;
            float d = length(vPos.xy);
            col = mix(col, uDeep * 0.72, smoothstep(34.0, 82.0, d));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    );
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(0, 0, -22);
    scene.add(ocean);

    /* ── Étoiles / particules réseau ──────────────────────────── */
    const starCount = 260;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const radius = 38 + Math.random() * 34;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      starPositions[i * 3] = Math.cos(theta) * Math.sin(phi) * radius;
      starPositions[i * 3 + 1] = 6 + Math.cos(phi) * radius * 0.55;
      starPositions[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * radius - 12;
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = track(
      new THREE.PointsMaterial({
        color: 0x9fdcff,
        size: 0.16,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      })
    );
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    /* ── Matériaux partagés ───────────────────────────────────── */
    const hullMat = track(new THREE.MeshStandardMaterial({ color: 0x14293f, roughness: 0.42, metalness: 0.55 }));
    const deckMat = track(new THREE.MeshStandardMaterial({ color: 0x22384f, roughness: 0.6, metalness: 0.35 }));
    const towerMat = track(new THREE.MeshStandardMaterial({ color: 0xcdd9e6, roughness: 0.5, metalness: 0.25 }));
    const windowMat = track(new THREE.MeshBasicMaterial({ color: 0x7fe8ff }));
    const metalMat = track(new THREE.MeshStandardMaterial({ color: 0x1a2b3c, roughness: 0.5, metalness: 0.6 }));
    const cyanMat = track(new THREE.MeshBasicMaterial({ color: 0x45dbff }));
    const redMat = track(new THREE.MeshBasicMaterial({ color: 0xff3b30 }));

    /* ── Porte-conteneurs ─────────────────────────────────────── */
    const ship = new THREE.Group();
    ship.position.set(-0.6, 0, 0.4);
    scene.add(ship);

    const hullShape = new THREE.Shape();
    hullShape.moveTo(-4.5, -1.05);
    hullShape.lineTo(3.1, -1.05);
    hullShape.lineTo(4.7, 0);
    hullShape.lineTo(3.1, 1.05);
    hullShape.lineTo(-4.5, 1.05);
    hullShape.closePath();
    const hullGeo = track(
      new THREE.ExtrudeGeometry(hullShape, { depth: 1.15, bevelEnabled: false })
    );
    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.rotation.x = -Math.PI / 2;
    hull.position.y = -0.15;
    ship.add(hull);

    const deck = new THREE.Mesh(track(new THREE.BoxGeometry(7.8, 0.14, 2.0)), deckMat);
    deck.position.set(-0.2, 1.02, 0);
    ship.add(deck);

    // Château arrière + passerelle
    const tower = new THREE.Mesh(track(new THREE.BoxGeometry(1.7, 2.2, 1.7)), towerMat);
    tower.position.set(-3.35, 2.1, 0);
    ship.add(tower);
    const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.5, 2.1)), towerMat);
    bridge.position.set(-3.3, 3.15, 0);
    ship.add(bridge);
    const windowBand = new THREE.Mesh(track(new THREE.BoxGeometry(2.14, 0.14, 1.6)), windowMat);
    windowBand.position.set(-3.28, 3.2, 0);
    ship.add(windowBand);
    const funnel = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 1.0, 0.8)), deckMat);
    funnel.position.set(-3.6, 3.75, 0);
    ship.add(funnel);
    const mast = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 1.2, 0.06)), metalMat);
    mast.position.set(-3.2, 4.3, 0);
    ship.add(mast);
    const mastLight = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 10, 10)), redMat);
    mastLight.position.set(-3.2, 4.92, 0);
    ship.add(mastLight);

    // Conteneurs empilés (InstancedMesh : 1 seul draw call)
    const palette = [0x0a4fd6, 0x0d8fb5, 0xd9a021, 0x264668, 0xc8552b, 0x1f7a8c, 0x8f6a12];
    const boxGeo = track(new THREE.BoxGeometry(0.92, 0.66, 0.92));
    const boxMat = track(new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.3 }));
    const slots: Array<{ x: number; y: number; z: number; color: number }> = [];
    const stackHeights = [2, 3, 2, 3, 2, 1];
    for (let col = 0; col < stackHeights.length; col += 1) {
      const x = -2.0 + col * 1.02;
      for (let layer = 0; layer < stackHeights[col]; layer += 1) {
        for (const z of [-0.5, 0.5]) {
          slots.push({
            x,
            y: 1.42 + layer * 0.72,
            z,
            color: palette[(col * 3 + layer + (z > 0 ? 1 : 0)) % palette.length],
          });
        }
      }
    }
    const containerMesh = new THREE.InstancedMesh(boxGeo, boxMat, slots.length);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    slots.forEach((slot, index) => {
      dummy.position.set(slot.x, slot.y, slot.z);
      dummy.updateMatrix();
      containerMesh.setMatrixAt(index, dummy.matrix);
      containerMesh.setColorAt(index, color.setHex(slot.color));
    });
    containerMesh.instanceMatrix.needsUpdate = true;
    if (containerMesh.instanceColor) containerMesh.instanceColor.needsUpdate = true;
    ship.add(containerMesh);
    disposables.push(containerMesh);

    // Conteneur suivi (or) au sommet de la pile, avec arête lumineuse
    const trackedPos = new THREE.Vector3(1.06, 1.42 + 2 * 0.72 + 0.06, 0.5);
    const trackedGeo = track(new THREE.BoxGeometry(0.98, 0.72, 0.98));
    const trackedMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffb000,
        emissive: 0xff9d00,
        emissiveIntensity: 0.55,
        roughness: 0.35,
        metalness: 0.45,
      })
    );
    const tracked = new THREE.Mesh(trackedGeo, trackedMat);
    tracked.position.copy(trackedPos);
    ship.add(tracked);

    const trackedEdges = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(trackedGeo)),
      track(new THREE.LineBasicMaterial({ color: 0xfff1c4 }))
    );
    trackedEdges.position.copy(trackedPos);
    ship.add(trackedEdges);

    // Faisceau de balise au-dessus du conteneur suivi
    const beamGeo = track(new THREE.CylinderGeometry(0.05, 0.16, 6.4, 12, 1, true));
    const beamMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffc24d,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(trackedPos.x, trackedPos.y + 3.4, trackedPos.z);
    ship.add(beam);

    const beaconRingGeo = track(new THREE.RingGeometry(0.7, 0.78, 40));
    const beaconRingMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffc24d,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const beaconRing = new THREE.Mesh(beaconRingGeo, beaconRingMat);
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.set(trackedPos.x, trackedPos.y + 0.42, trackedPos.z);
    ship.add(beaconRing);

    const beaconLight = new THREE.PointLight(0xffb000, 14, 8, 2);
    beaconLight.position.set(trackedPos.x, trackedPos.y + 0.9, trackedPos.z);
    ship.add(beaconLight);

    // Sillage lumineux derrière la coque
    const wakeMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x2fc6ff,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const wake = new THREE.Mesh(track(new THREE.PlaneGeometry(10, 1.6)), wakeMat);
    wake.rotation.x = -Math.PI / 2;
    wake.position.set(-7.4, 0.08, 0);
    ship.add(wake);

    /* ── Grue portuaire (arrière-plan) ────────────────────────── */
    const crane = new THREE.Group();
    crane.position.set(8.6, 0, -7.4);
    crane.rotation.y = -0.35;
    scene.add(crane);

    const legGeo = track(new THREE.BoxGeometry(0.32, 8.2, 0.32));
    for (const x of [-1.5, 1.5]) {
      for (const z of [-1.5, 1.5]) {
        const leg = new THREE.Mesh(legGeo, metalMat);
        leg.position.set(x, 4.1, z);
        crane.add(leg);
      }
    }
    const topBeam = new THREE.Mesh(track(new THREE.BoxGeometry(11.5, 0.36, 0.42)), metalMat);
    topBeam.position.set(-2.4, 8.3, 0);
    crane.add(topBeam);
    const trolley = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 0.45, 1.0)), cyanMat);
    trolley.position.set(-6.2, 8.05, 0);
    crane.add(trolley);
    const cable = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 3.6, 0.05)), cyanMat);
    cable.position.set(-6.2, 6.2, 0);
    crane.add(cable);
    const hanging = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.5, 0.9, 0.9)),
      track(new THREE.MeshStandardMaterial({ color: 0x0a4fd6, roughness: 0.5, metalness: 0.3 }))
    );
    hanging.position.set(-6.2, 4.1, 0);
    crane.add(hanging);
    const craneBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.13, 10, 10)), redMat);
    craneBeacon.position.set(-8.1, 8.55, 0);
    crane.add(craneBeacon);

    // Strips lumineux sur la structure de la grue
    for (const y of [2.2, 5.8]) {
      const strip = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.08, 4.2)), cyanMat);
      strip.position.set(1.66, y, 0);
      crane.add(strip);
    }

    // Blocs conteneurs sur le quai
    const quay = new THREE.Group();
    quay.position.set(10.2, 0, -7.8);
    scene.add(quay);
    const quayStack = [
      [-2.4, 0.35, 0.4], [-1.35, 0.35, 0.4], [-0.3, 0.35, 0.4], [-2.4, 1.05, 0.4],
      [-1.35, 1.05, 0.4], [0.75, 0.35, -0.4], [0.75, 1.05, -0.4], [-2.4, 1.75, 0.4],
    ];
    const quayMeshes = new THREE.InstancedMesh(boxGeo, boxMat, quayStack.length);
    quayStack.forEach(([x, y, z], index) => {
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      quayMeshes.setMatrixAt(index, dummy.matrix);
      quayMeshes.setColorAt(index, color.setHex(palette[(index * 2 + 1) % palette.length]));
    });
    quayMeshes.instanceMatrix.needsUpdate = true;
    if (quayMeshes.instanceColor) quayMeshes.instanceColor.needsUpdate = true;
    quay.add(quayMeshes);
    disposables.push(quayMeshes);

    /* ── Boucle d'animation ───────────────────────────────────── */
    const pointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };
    let scrollInHero = 0;

    const onPointerMove = (event: PointerEvent) => {
      if (reduced) return;
      const rect = mount.getBoundingClientRect();
      if (rect.height === 0) return;
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    };
    const onScroll = () => {
      const rect = mount.getBoundingClientRect();
      const h = Math.max(rect.height, 1);
      scrollInHero = THREE.MathUtils.clamp(-rect.top / h, 0, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let renderStatic: (() => void) | null = null;
    const resize = () => {
      const w = Math.max(mount.clientWidth, 1);
      const h = Math.max(mount.clientHeight, 1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Cadrage mobile : on recule légèrement pour garder navire + grue
      if (w < 720) {
        camera.fov = 48;
        camera.updateProjectionMatrix();
      } else {
        camera.fov = 40;
        camera.updateProjectionMatrix();
      }
      if (reduced) renderStatic?.();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(mount);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const applyScene = (t: number) => {
      oceanUniforms.uTime.value = t;
      oceanMat.uniforms.uTime.value = t;

      // Navire : dérive douce + tangage + roulis
      ship.position.x = -0.6 + Math.sin(t * 0.16) * 1.5;
      ship.position.y = Math.sin(t * 0.9) * 0.09;
      ship.rotation.z = Math.sin(t * 0.55) * 0.018;
      ship.rotation.x = Math.sin(t * 0.7 + 1.2) * 0.012;

      // Conteneur suivi : pulsation balise
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
      trackedMat.emissiveIntensity = 0.45 + pulse * 0.5;
      const edgeMat = trackedEdges.material as THREE.LineBasicMaterial;
      edgeMat.transparent = true;
      edgeMat.opacity = 0.55 + pulse * 0.45;
      beamMat.opacity = 0.2 + pulse * 0.24;
      const ringScale = 0.85 + pulse * 0.9;
      beaconRing.scale.setScalar(ringScale);
      beaconRingMat.opacity = (1 - pulse) * 0.5 + 0.12;
      beaconLight.intensity = 10 + pulse * 10;

      // Grue : clignotement + trolley qui glisse lentement
      craneBeacon.visible = Math.sin(t * 2.4) > 0.2;
      craneBeacon.scale.setScalar(1 + Math.sin(t * 2.4) * 0.3);
      trolley.position.x = -4.4 + Math.sin(t * 0.25) * 1.8;
      cable.position.x = trolley.position.x;
      hanging.position.x = trolley.position.x;
      hanging.position.y = 4.1 + Math.sin(t * 0.4) * 0.35;
      wakeMat.opacity = 0.1 + Math.sin(t * 1.4) * 0.04;
      stars.rotation.y = t * 0.008;

      // Caméra : parallaxe pointeur + léger recul au scroll
      if (!reduced) {
        smoothPointer.x += (pointer.x - smoothPointer.x) * 0.045;
        smoothPointer.y += (pointer.y - smoothPointer.y) * 0.045;
      } else {
        smoothPointer.x = 0;
        smoothPointer.y = 0;
      }
      camera.position.set(
        baseCam.x + smoothPointer.x * 1.1,
        baseCam.y - smoothPointer.y * 0.6,
        baseCam.z + scrollInHero * 2.2
      );
      camera.lookAt(lookTarget.x, lookTarget.y + smoothPointer.y * 0.15, lookTarget.z);

      renderer.render(scene, camera);
    };

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      if (!visible || document.hidden) {
        lastTime = now;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      applyScene(elapsed);
    };

    // Mouvement réduit : une seule image fixe, aucune boucle d'animation
    renderStatic = () => applyScene(2.4);

    const onReduceChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      if (reduced) {
        cancelAnimationFrame(rafId);
        applyScene(2.4);
      } else {
        lastTime = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    };
    reduceQuery.addEventListener('change', onReduceChange);

    if (reduced) applyScene(2.4);
    else rafId = requestAnimationFrame(frame);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(rafId);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      reduceQuery.removeEventListener('change', onReduceChange);
      ro.disconnect();
      io.disconnect();
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`h-full w-full ${className}`}
      style={{
        background:
          'radial-gradient(120% 90% at 62% 38%, rgba(13, 74, 122, 0.55) 0%, rgba(5, 20, 40, 0.2) 46%, transparent 72%), linear-gradient(180deg, #050f1f 0%, #04101f 58%, #030a15 100%)',
      }}
    />
  );
}
