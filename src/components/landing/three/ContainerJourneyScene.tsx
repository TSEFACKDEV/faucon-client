'use client';

import { useEffect, useRef, type RefObject } from 'react';
import * as THREE from 'three';

interface Props {
  /** Progression de scroll de la section, 0 → 1 (lus dans la boucle rAF). */
  progressRef: RefObject<number>;
  reduced?: boolean;
  className?: string;
}

const WHITE_START = 0.5;
const WHITE_END = 0.75;
const CATCHUP_END = 0.9;
const TOTAL_NODES = 150;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** État du scénario dérivé de la progression (partagé avec le HUD DOM). */
export function journeyTelemetry(progress: number) {
  const p = clamp01(progress);
  const collected = Math.round(p * TOTAL_NODES);
  const whiteStartCount = Math.round(WHITE_START * TOTAL_NODES);
  let transmitted: number;
  if (p <= WHITE_START) {
    transmitted = collected;
  } else if (p < WHITE_END) {
    transmitted = whiteStartCount;
  } else if (p < CATCHUP_END) {
    const k = smoothstep(WHITE_END, CATCHUP_END, p);
    transmitted = Math.round(whiteStartCount + (collected - whiteStartCount) * k);
  } else {
    transmitted = collected;
  }
  const pending = Math.max(0, collected - transmitted);
  let state: 'live' | 'moving' | 'offline' | 'syncing' | 'synced';
  if (p < 0.25) state = 'live';
  else if (p < WHITE_START) state = 'moving';
  else if (p < WHITE_END) state = 'offline';
  else if (p < CATCHUP_END) state = 'syncing';
  else state = 'synced';
  return { collected, transmitted, pending, state };
}

export default function ContainerJourneyScene({ progressRef, reduced = false, className = '' }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      mount.dataset.fallback = 'true';
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0x04101f, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x04101f, 0.024);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 240);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    /* ── Lumières ─────────────────────────────────────────────── */
    const hemi = new THREE.HemisphereLight(0x9fd4ff, 0x03101f, 1.15);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xbfe6ff, 1.5);
    key.position.set(-6, 12, 8);
    scene.add(key);
    const warm = new THREE.DirectionalLight(0xffc46b, 0.8);
    warm.position.set(10, 6, -8);
    scene.add(warm);

    /* ── Sol technique (grille + relief) ──────────────────────── */
    const groundUniforms = {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(0x041120) },
      uLine: { value: new THREE.Color(0x1d6ea8) },
      uDim: { value: 0 },
    };
    const groundGeo = track(new THREE.PlaneGeometry(130, 100, 90, 70));
    const groundMat = track(
      new THREE.ShaderMaterial({
        uniforms: groundUniforms,
        vertexShader: /* glsl */ `
          varying vec3 vPos;
          void main() {
            vec3 p = position;
            float flatZone = smoothstep(3.5, 11.0, abs(p.y + 0.4));
            float h = sin(p.x * 0.34) * cos(p.y * 0.27) * 0.55
                    + sin((p.x + p.y) * 0.18) * 0.35
                    + sin(p.x * 0.9) * 0.08;
            p.z += h * flatZone;
            vPos = p;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uDeep;
          uniform vec3 uLine;
          uniform float uDim;
          varying vec3 vPos;
          void main() {
            vec2 g = abs(fract(vPos.xy * 0.34) - 0.5) / fwidth(vPos.xy * 0.34);
            float line = 1.0 - min(min(g.x, g.y), 1.0);
            float dist = length(vPos.xy - vec2(0.0, -18.0));
            float fade = 1.0 - smoothstep(28.0, 62.0, dist);
            vec3 col = uDeep + vec3(0.01, 0.03, 0.05) * (vPos.z * 0.5 + 0.5);
            col += uLine * line * 0.42 * fade * (1.0 - uDim * 0.55);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    );
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, 0);
    scene.add(ground);

    /* ── Particules d'ambiance ────────────────────────────────── */
    const dustCount = 220;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 46;
      dustPositions[i * 3 + 1] = 0.6 + Math.random() * 9;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 26;
    }
    const dustGeo = track(new THREE.BufferGeometry());
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = track(
      new THREE.PointsMaterial({
        color: 0x7fd8ff,
        size: 0.11,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    /* ── Itinéraire ───────────────────────────────────────────── */
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-12.0, 0.32, -1.5),
        new THREE.Vector3(-8.5, 0.32, 1.7),
        new THREE.Vector3(-4.4, 0.32, -1.1),
        new THREE.Vector3(-0.4, 0.32, 1.8),
        new THREE.Vector3(3.7, 0.32, -1.6),
        new THREE.Vector3(7.9, 0.32, 1.2),
        new THREE.Vector3(12.2, 0.32, -0.3),
      ],
      false,
      'catmullrom',
      0.5
    );

    const routeGeo = track(new THREE.TubeGeometry(curve, 220, 0.04, 6, false));
    const routeMat = track(
      new THREE.MeshBasicMaterial({ color: 0x1f5a8f, transparent: true, opacity: 0.85 })
    );
    scene.add(new THREE.Mesh(routeGeo, routeMat));

    // Nœuds lumineux le long du tracé
    const nodeGeo = track(new THREE.SphereGeometry(0.075, 8, 8));
    const nodeMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, TOTAL_NODES);
    const nodeDummy = new THREE.Object3D();
    for (let i = 0; i < TOTAL_NODES; i += 1) {
      const t = i / (TOTAL_NODES - 1);
      const pt = curve.getPointAt(t);
      nodeDummy.position.set(pt.x, pt.y + 0.1, pt.z);
      nodeDummy.updateMatrix();
      nodes.setMatrixAt(i, nodeDummy.matrix);
      nodes.setColorAt(i, new THREE.Color(0x1b3c62));
    }
    nodes.instanceMatrix.needsUpdate = true;
    if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;
    scene.add(nodes);
    disposables.push(nodes);

    /* ── Décors : terminal de départ + dépôt d'arrivée ────────── */
    const metalMat = track(new THREE.MeshStandardMaterial({ color: 0x1a2b3c, roughness: 0.5, metalness: 0.6 }));
    const cyanMat = track(new THREE.MeshBasicMaterial({ color: 0x45dbff }));
    const containerGeo = track(new THREE.BoxGeometry(0.95, 0.68, 0.95));
    const containerMat = track(new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.3 }));
    const palette = [0x0a4fd6, 0x0d8fb5, 0xd9a021, 0x264668, 0xc8552b, 0x1f7a8c];

    const propGroup = new THREE.Group();
    scene.add(propGroup);

    const addStack = (cx: number, cz: number, columns: number, rows: number, height: number) => {
      const count = columns * rows * height;
      const inst = new THREE.InstancedMesh(containerGeo, containerMat, count);
      const d = new THREE.Object3D();
      const c = new THREE.Color();
      let idx = 0;
      for (let col = 0; col < columns; col += 1) {
        for (let row = 0; row < rows; row += 1) {
          const h = Math.max(1, height - ((col + row) % 2));
          for (let layer = 0; layer < h; layer += 1) {
            d.position.set(cx + col * 1.02, 0.36 + layer * 0.72, cz + row * 1.02);
            d.updateMatrix();
            inst.setMatrixAt(idx, d.matrix);
            inst.setColorAt(idx, c.setHex(palette[(idx + col * 2 + row) % palette.length]));
            idx += 1;
          }
        }
      }
      inst.count = idx;
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      propGroup.add(inst);
      disposables.push(inst);
    };
    addStack(-13.4, -4.6, 5, 2, 3);
    addStack(12.8, -3.2, 4, 2, 3);
    addStack(12.6, 2.2, 2, 1, 2);

    const addGantry = (x: number, z: number, scale = 1) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.scale.setScalar(scale);
      const legGeo = track(new THREE.BoxGeometry(0.24, 4.6, 0.24));
      for (const lx of [-1.5, 1.5]) {
        for (const lz of [-1.0, 1.0]) {
          const leg = new THREE.Mesh(legGeo, metalMat);
          leg.position.set(lx, 2.3, lz);
          g.add(leg);
        }
      }
      const beam = new THREE.Mesh(track(new THREE.BoxGeometry(5.4, 0.26, 0.3)), metalMat);
      beam.position.set(0, 4.7, 0);
      g.add(beam);
      const strip = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.05, 0.06)), cyanMat);
      strip.position.set(0, 4.55, 0.18);
      g.add(strip);
      const hoist = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.4, 0.6)), cyanMat);
      hoist.position.set(-1.2, 4.45, 0);
      g.add(hoist);
      propGroup.add(g);
    };
    addGantry(-11.6, -2.6, 1);
    addGantry(11.6, -1.6, 0.85);

    // Balises de section le long du corridor
    const beaconGeo = track(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 6));
    for (const t of [0.15, 0.34, 0.62, 0.86]) {
      const pt = curve.getPointAt(t);
      const pole = new THREE.Mesh(beaconGeo, cyanMat);
      pole.position.set(pt.x, 0.9, pt.z + 1.5);
      propGroup.add(pole);
    }

    // Anneau de geofence (périmètre de sécurité)
    const geofenceGeo = track(new THREE.TorusGeometry(2.4, 0.035, 8, 72));
    const geofenceMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x45dbff,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const geofence = new THREE.Mesh(geofenceGeo, geofenceMat);
    const geofenceCenter = curve.getPointAt(0.42);
    geofence.position.set(geofenceCenter.x, 0.16, geofenceCenter.z);
    geofence.rotation.x = Math.PI / 2;
    scene.add(geofence);

    /* ── Véhicule + conteneur suivi ───────────────────────────── */
    const vehicle = new THREE.Group();
    scene.add(vehicle);

    const flatbed = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.05, 0.14, 2.05)),
      track(new THREE.MeshStandardMaterial({ color: 0x1c3a58, roughness: 0.5, metalness: 0.5 }))
    );
    flatbed.position.y = 0.24;
    vehicle.add(flatbed);

    const cab = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.0, 0.62, 0.62)),
      track(new THREE.MeshStandardMaterial({ color: 0xdbe6f2, roughness: 0.4, metalness: 0.3 }))
    );
    cab.position.set(0, 0.55, 1.28);
    vehicle.add(cab);

    const wheelGeo = track(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 12));
    const wheelMat = track(new THREE.MeshStandardMaterial({ color: 0x0a1420, roughness: 0.8 }));
    for (const wx of [-0.56, 0.56]) {
      for (const wz of [-0.7, 0.55, 1.25]) {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.2, wz);
        vehicle.add(wheel);
      }
    }

    const loadGeo = track(new THREE.BoxGeometry(0.9, 0.82, 1.5));
    const loadMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffb000,
        emissive: 0xff9d00,
        emissiveIntensity: 0.55,
        roughness: 0.35,
        metalness: 0.45,
      })
    );
    const load = new THREE.Mesh(loadGeo, loadMat);
    load.position.set(0, 0.74, -0.15);
    vehicle.add(load);

    const loadEdges = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(loadGeo)),
      track(new THREE.LineBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: 0.9 }))
    );
    loadEdges.position.copy(load.position);
    vehicle.add(loadEdges);

    const signalBeamMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x6fe4ff,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    const signalBeam = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.03, 0.12, 4.2, 10, 1, true)),
      signalBeamMat
    );
    signalBeam.position.set(0, 3.2, -0.15);
    vehicle.add(signalBeam);

    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffc24d,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const pulseRing = new THREE.Mesh(track(new THREE.RingGeometry(0.95, 1.04, 44)), ringMat);
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.position.set(0, 0.06, -0.15);
    vehicle.add(pulseRing);

    const vehicleLight = new THREE.PointLight(0xffb000, 12, 9, 2);
    vehicleLight.position.set(0, 1.6, -0.15);
    vehicle.add(vehicleLight);

    /* ── Caméra : clés par chapitre ───────────────────────────── */
    const cameraKeys = [
      { p: 0.0, pos: [-18.0, 6.6, 11.5], look: [-10.8, 0.5, -0.5] },
      { p: 0.25, pos: [-11.0, 5.6, 11.2], look: [-6.2, 0.5, 0.2] },
      { p: 0.5, pos: [-1.8, 6.0, 11.8], look: [0.4, 0.5, 0.3] },
      { p: 0.75, pos: [7.6, 5.5, 11.4], look: [6.6, 0.5, -0.2] },
      { p: 1.0, pos: [18.0, 6.6, 11.5], look: [11.2, 0.5, -0.3] },
    ];
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();
    const tmpPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    let mobileBack = 0;

    const applyCamera = (p: number) => {
      let a = cameraKeys[0];
      let b = cameraKeys[cameraKeys.length - 1];
      for (let i = 0; i < cameraKeys.length - 1; i += 1) {
        if (p >= cameraKeys[i].p && p <= cameraKeys[i + 1].p) {
          a = cameraKeys[i];
          b = cameraKeys[i + 1];
          break;
        }
      }
      const span = Math.max(b.p - a.p, 0.0001);
      const raw = clamp01((p - a.p) / span);
      const k = raw * raw * (3 - 2 * raw);
      camPos.set(a.pos[0], a.pos[1], a.pos[2]).lerp(tmpPos.set(b.pos[0], b.pos[1], b.pos[2]), k);
      camLook.set(a.look[0], a.look[1], a.look[2]).lerp(tmpLook.set(b.look[0], b.look[1], b.look[2]), k);
      if (mobileBack > 0) {
        // Mobile : remonter le sujet au-dessus de la carte de chapitre
        camPos.y += mobileBack * 0.32;
        camLook.y -= 1.15;
      } else {
        // Desktop : décaler le sujet à droite de la carte de chapitre
        camLook.x -= 2.0;
      }
      camera.position.copy(camPos);
      camera.lookAt(camLook);
    };

    /* ── Couleurs interpolées ─────────────────────────────────── */
    const gold = new THREE.Color(0xffb000);
    const dimAmber = new THREE.Color(0x9a5a10);
    const cyan = new THREE.Color(0x45dbff);
    const dimBlue = new THREE.Color(0x1b3c62);
    const amberNode = new THREE.Color(0xb87a1e);
    const ringGold = new THREE.Color(0xffc24d);
    const ringAmber = new THREE.Color(0xff7a1a);
    const tmpColor = new THREE.Color();

    // Direction +Z du véhicule alignée sur la tangente de la courbe
    const forward = new THREE.Vector3(0, 0, 1);
    const tangent = new THREE.Vector3();
    const point = new THREE.Vector3();

    const resize = () => {
      const w = Math.max(mount.clientWidth, 1);
      const h = Math.max(mount.clientHeight, 1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      mobileBack = w < 760 ? ((760 - w) / 760) * 6 + 1.2 : 0;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(mount);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastProgress = -1;
    let smoothed = clamp01(progressRef.current ?? 0);

    const applyScene = (p: number, t: number) => {
      const telemetry = journeyTelemetry(p);
      const signal =
        clamp01(1 - smoothstep(WHITE_START - 0.02, WHITE_START + 0.03, p)) +
        smoothstep(WHITE_END - 0.02, WHITE_END + 0.05, p);
      const signalClamped = clamp01(signal);

      groundUniforms.uTime.value = t;
      groundUniforms.uDim.value = 1 - signalClamped;
      (scene.fog as THREE.FogExp2).density = 0.024 + (1 - signalClamped) * 0.02;
      hemi.intensity = 1.15 - (1 - signalClamped) * 0.45;
      key.intensity = 1.5 - (1 - signalClamped) * 0.5;

      // Nœuds : transmis = cyan, en attente zone blanche = ambre, à venir = bleu sombre
      const whiteStartIdx = Math.round(WHITE_START * TOTAL_NODES);
      const whiteEndIdx = Math.round(WHITE_END * TOTAL_NODES);
      for (let i = 0; i < TOTAL_NODES; i += 1) {
        let c = dimBlue;
        if (i < telemetry.transmitted) {
          c = cyan;
        } else if (i <= whiteEndIdx && i >= whiteStartIdx && i < telemetry.collected) {
          c = amberNode;
        }
        nodes.setColorAt(i, tmpColor.copy(c));
      }
      if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;

      // Véhicule sur la courbe
      const curveT = clamp01(p) * 0.994 + 0.003;
      curve.getPointAt(curveT, point);
      curve.getTangentAt(curveT, tangent);
      tangent.y = 0;
      tangent.normalize();
      vehicle.position.set(point.x, point.y, point.z);
      vehicle.quaternion.setFromUnitVectors(forward, tangent);

      // Balise, conteneur, halo
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
      loadMat.emissive.lerpColors(dimAmber, gold, signalClamped);
      loadMat.color.lerpColors(dimAmber, gold, signalClamped);
      loadMat.emissiveIntensity = 0.35 + signalClamped * (0.35 + pulse * 0.35);
      signalBeamMat.opacity = signalClamped * (0.3 + pulse * 0.22);
      signalBeam.visible = signalClamped > 0.02;
      signalBeam.scale.y = 0.8 + signalClamped * 0.25;
      ringMat.color.lerpColors(ringAmber, ringGold, signalClamped);
      const ringScale = 0.9 + pulse * (signalClamped > 0.5 ? 0.55 : 0.2);
      pulseRing.scale.setScalar(ringScale);
      ringMat.opacity = (1 - pulse) * 0.55 + 0.18;
      vehicleLight.color.lerpColors(ringAmber, gold, signalClamped);
      vehicleLight.intensity = 8 + pulse * 6 * signalClamped;

      // Geofence : pulse avant la zone blanche, s'éteint pendant la coupure
      const geoPulse = 1 + Math.sin(t * 1.6) * 0.04;
      geofence.scale.setScalar(geoPulse);
      geofenceMat.opacity = (0.22 + pulse * 0.3) * (p < WHITE_END ? 1 : 0.45);
      geofenceMat.color.lerpColors(ringAmber, cyan, signalClamped);

      dust.rotation.y = t * 0.01;

      applyCamera(p);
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
      const target = clamp01(progressRef.current ?? 0);
      if (reduced) {
        if (Math.abs(target - lastProgress) < 0.0004) return;
        smoothed = target;
        lastProgress = target;
        applyScene(smoothed, 1.8);
        return;
      }
      elapsed += dt;
      smoothed += (target - smoothed) * Math.min(1, dt * 7);
      lastProgress = smoothed;
      applyScene(smoothed, elapsed);
    };

    applyCamera(clamp01(progressRef.current ?? 0));
    rafId = requestAnimationFrame(frame);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(rafId);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      ro.disconnect();
      io.disconnect();
      disposables.forEach((item) => item.dispose());
      loadEdges.geometry.dispose();
      (loadEdges.material as THREE.Material).dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [progressRef, reduced]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`h-full w-full ${className}`}
      style={{
        background:
          'radial-gradient(110% 80% at 50% 35%, rgba(12, 60, 104, 0.55) 0%, rgba(4, 16, 31, 0.4) 50%, #04101f 100%)',
      }}
    />
  );
}
