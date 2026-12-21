"use client";
/* eslint-disable react-hooks/immutability --
   three.js objects and shader uniforms are mutated every frame inside useFrame, outside React's
   render. That is the intended react-three-fiber pattern; React never reads these values. */

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";

export type HeroSceneProps = {
  model: string;
  active: boolean;
  onReady: () => void;
  onGrab: (grabbing: boolean) => void;
};

/**
 * Home hero: a road tanker and the two bulk tins, all Blender models, float in the night. Drag one to spin it (it keeps its
 * momentum and settles); tap one and it disintegrates into saffron dust, then re-forms.
 */
export default function HeroScene(props: HeroSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={props.active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 28, near: 0.05, far: 30, position: [0, 0.15, 3.1] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1.1;
        gl.setClearColor(0x000000, 0);
      }}
      aria-hidden="true"
    >
      <Lights />
      <Packs {...props} />
      <Dust count={220} />
      <ContactShadows position={[0, -0.62, 0]} scale={4} resolution={512} blur={2.8} far={1.2} opacity={0.5} color="#000000" />
    </Canvas>
  );
}

function Lights() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.5;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[-1.6, 2.2, 2.4]} intensity={2.6} color="#fff1dc" />
      <directionalLight position={[2.2, 0.6, -1.2]} intensity={2.2} color="#6fd1bf" />
      <directionalLight position={[1.4, -0.6, 1.8]} intensity={0.8} color="#f59a2f" />
    </>
  );
}

/* ---------------------------------------------------------------------------
   Shared GLSL: value-noise fbm in 0..1, used by both the dissolving surface and
   the particles so that dust leaves exactly where the surface burns away.
   --------------------------------------------------------------------------- */
const NOISE = /* glsl */ `
float dHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float dNoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dHash(i + vec3(0,0,0)), dHash(i + vec3(1,0,0)), f.x), mix(dHash(i + vec3(0,1,0)), dHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(dHash(i + vec3(0,0,1)), dHash(i + vec3(1,0,1)), f.x), mix(dHash(i + vec3(0,1,1)), dHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float dField(vec3 p, vec2 yr) {
  float n = 0.6 * dNoise(p * 9.0) + 0.4 * dNoise(p * 21.0);
  float h = clamp((p.y - yr.x) / max(0.0001, yr.y - yr.x), 0.0, 1.0);
  return 0.62 * n + 0.38 * (1.0 - h); // burns from the top down, with a ragged edge
}
`;

type DissolveUniforms = {
  uDissolve: { value: number };
  uInv: { value: THREE.Matrix4 };
  uYRange: { value: THREE.Vector2 };
  uEdge: { value: THREE.Color };
};

/** Patch a standard material so it burns away along the shared noise field, with a glowing edge. */
function makeDissolving(source: THREE.Material, u: DissolveUniforms) {
  const m = source.clone() as THREE.MeshStandardMaterial;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 uInv;\nvarying vec3 vDPos;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvDPos = (uInv * modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float uDissolve;\nuniform vec2 uYRange;\nuniform vec3 uEdge;\nvarying vec3 vDPos;\n${NOISE}`)
      .replace(
        "#include <clipping_planes_fragment>",
        "#include <clipping_planes_fragment>\nfloat dF = dField(vDPos, uYRange);\nif (dF < uDissolve) discard;\nfloat dEdge = (1.0 - smoothstep(0.0, 0.05, dF - uDissolve)) * step(0.0001, uDissolve);",
      )
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uEdge * dEdge * 4.0;")
      // Inside faces only show through the burning hole: paint them as glowing embers,
      // hottest near the edge, so the pack reads as solid material burning away, not a shell.
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
if (!gl_FrontFacing) {
  float heat = 1.0 - smoothstep(0.0, 0.22, dF - uDissolve);
  gl_FragColor = vec4(mix(vec3(0.42, 0.13, 0.03), uEdge * 1.6, heat), 1.0);
}`,
      );
  };
  // Both sides, so the inside can glow; a closed pack hides its inner faces until it burns.
  m.side = THREE.DoubleSide;
  m.customProgramCacheKey = () => "naf-dissolve";
  return m;
}

const PARTICLE_VERT = /* glsl */ `
uniform float uDissolve; uniform float uTime; uniform float uSize; uniform vec2 uYRange;
attribute vec3 aDir; attribute float aSeed;
varying float vAlpha; varying float vSeed;
${NOISE}
void main() {
  float dF = dField(position, uYRange);
  float t = clamp((uDissolve - dF) * 2.4, 0.0, 1.0);
  vec3 drift = vec3(sin(uTime * 1.7 + aSeed * 20.0), 0.0, cos(uTime * 1.3 + aSeed * 12.0)) * 0.04;
  vec3 p = position + aDir * t * (0.28 + aSeed * 0.5) + vec3(0.0, t * t * 0.35, 0.0) + drift * t;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (1.0 - 0.45 * t) * (0.6 + aSeed) / -mv.z;
  vAlpha = smoothstep(0.0, 0.06, t) * (1.0 - t);
  vSeed = aSeed;
}`;
const PARTICLE_FRAG = /* glsl */ `
varying float vAlpha; varying float vSeed;
void main() {
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  if (d > 0.5 || vAlpha < 0.01) discard;
  vec3 col = mix(vec3(1.0, 0.86, 0.36), vec3(0.98, 0.52, 0.16), vSeed);
  gl_FragColor = vec4(col * 1.6, vAlpha * (1.0 - smoothstep(0.15, 0.5, d)));
}`;

/** Small seeded generator (mulberry32): the same scatter on every visit, and pure for React. */
function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Points sampled over every mesh of a pack, in the pack's own local space. */
function sampleSurface(root: THREE.Object3D, count: number, rand: () => number) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  const meshes: { geo: THREE.BufferGeometry; area: number }[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry?.attributes.position) return;
    const geo = mesh.geometry.clone();
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld));
    const nonIndexed = geo.index ? geo.toNonIndexed() : geo;
    const pos = nonIndexed.attributes.position;
    let area = 0;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 3) {
      a.fromBufferAttribute(pos, i);
      b.fromBufferAttribute(pos, i + 1);
      c.fromBufferAttribute(pos, i + 2);
      area += new THREE.Triangle(a, b, c).getArea();
    }
    meshes.push({ geo: nonIndexed, area });
  });
  const total = meshes.reduce((s, m) => s + m.area, 0) || 1;
  const positions: number[] = [];
  const dirs: number[] = [];
  const seeds: number[] = [];
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (const m of meshes) {
    const k = Math.round((count * m.area) / total);
    if (!k) continue;
    if (!m.geo.attributes.normal) m.geo.computeVertexNormals();
    const sampler = new MeshSurfaceSampler(new THREE.Mesh(m.geo));
    // Present in three's sampler but missing from its type definitions.
    (sampler as unknown as { setRandomGenerator: (f: () => number) => void }).setRandomGenerator(rand);
    sampler.build();
    for (let i = 0; i < k; i++) {
      sampler.sample(p, n);
      positions.push(p.x, p.y, p.z);
      const r = new THREE.Vector3(rand() - 0.5, rand() * 0.6, rand() - 0.5);
      const d = n.clone().multiplyScalar(0.8).add(r).normalize();
      dirs.push(d.x, d.y, d.z);
      seeds.push(rand());
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("aDir", new THREE.Float32BufferAttribute(dirs, 3));
  g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 1));
  return g;
}

/* Layout: the two bulk tins share one real scale. The tanker is a 1:20 model, shown larger so it reads in front. */
const SCALE = 1.7;
const LAYOUT: { name: string; pos: [number, number, number]; ry: number; phase: number; k?: number }[] = [
  { name: "Tin15L", pos: [-0.26, 0.25, -0.3], ry: 0.34, phase: 1.7 },
  { name: "Tin15kg", pos: [0.26, 0.28, -0.34], ry: -0.26, phase: 0 },
  { name: "Tanker", pos: [0.0, -0.36, 0.3], ry: -0.42, phase: 3.1, k: 1.12 },
];
/* Soya pods rest along one ground line in front: x, y, z, size. */
const PODS: [number, number, number, number][] = [
  [-0.46, -0.5, 0.52, 0.75],
  [0.5, -0.5, 0.44, 0.7],
];

type PackState = {
  outer: THREE.Group;
  pivot: THREE.Group;
  uniforms: DissolveUniforms;
  particles: THREE.ShaderMaterial;
  rot: THREE.Euler;
  vel: THREE.Vector2; // angular velocity: x = pitch, y = yaw (rad/s)
  lift: number;
  liftVel: number;
  hover: number;
  burst: number; // seconds since tap, or -1
  base: { pos: THREE.Vector3; ry: number; phase: number };
};

function Packs({ model, onReady, onGrab }: HeroSceneProps) {
  const gltf = useGLTF(model, false, true);
  const { size, camera, gl } = useThree();
  const root = useRef<THREE.Group>(null);
  const drag = useRef<{ i: number; x: number; y: number; t: number; sx: number; sy: number; st: number; moved: number } | null>(null);
  const hovered = useRef<number>(-1);
  const pointer = useRef(new THREE.Vector2());
  const ready = useRef(false);

  const packs = useMemo<PackState[]>(() => {
    return LAYOUT.flatMap(({ name, pos, ry, phase, k = 1 }) => {
      const src = gltf.scene.getObjectByName(name);
      if (!src) return [];
      const obj = src.clone(true);
      obj.position.set(0, 0, 0);
      obj.rotation.set(0, 0, 0);
      obj.scale.setScalar(SCALE * k);
      // Spin around the pack's centre, not its base.
      const box = new THREE.Box3().setFromObject(obj);
      const centre = box.getCenter(new THREE.Vector3());
      obj.position.sub(centre);
      const pivot = new THREE.Group();
      pivot.add(obj);
      const outer = new THREE.Group();
      outer.add(pivot);
      outer.position.set(...pos);

      const uniforms: DissolveUniforms = {
        uDissolve: { value: -0.05 },
        uInv: { value: new THREE.Matrix4() },
        uYRange: { value: new THREE.Vector2(box.min.y - centre.y, box.max.y - centre.y) },
        uEdge: { value: new THREE.Color("#ffb347") },
      };
      obj.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => makeDissolving(m, uniforms)) : makeDissolving(mesh.material, uniforms);
      });

      const particles = new THREE.ShaderMaterial({
        uniforms: { uDissolve: uniforms.uDissolve, uYRange: uniforms.uYRange, uTime: { value: 0 }, uSize: { value: 26 } },
        vertexShader: PARTICLE_VERT,
        fragmentShader: PARTICLE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const points = new THREE.Points(sampleSurface(pivot, name === "Tin15kg" ? 2600 : 1800, seeded(17 + phase * 10)), particles);
      points.frustumCulled = false;
      points.raycast = () => {}; // the dust must never catch the pointer; only the pack surface does
      pivot.add(points);

      return [{ outer, pivot, uniforms, particles, rot: new THREE.Euler(0, ry, 0), vel: new THREE.Vector2(0, 0), lift: 0, liftVel: 0, hover: 0, burst: -1, base: { pos: new THREE.Vector3(...pos), ry, phase } }];
    });
  }, [gltf]);

  const pods = useMemo(() => {
    const g = new THREE.Group();
    const pod = gltf.scene.getObjectByName("Pod");
    if (!pod) return g;
    PODS.forEach(([x, y, z, s], i) => {
      const b = pod.clone(true);
      b.position.set(x, y, z);
      b.rotation.set(0.3 * Math.sin(i * 2), i * 1.9, 0.2 * Math.cos(i));
      b.scale.setScalar(SCALE * s * 2.4);
      g.add(b);
    });
    return g;
  }, [gltf]);

  // Track the mouse over the whole page for the gentle parallax.
  useEffect(() => {
    const el = gl.domElement;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return; // a finger scrolling the page should not tilt the scene
      const r = el.getBoundingClientRect();
      pointer.current.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [gl]);

  const indexOf = (e: ThreeEvent<PointerEvent>) => {
    let o: THREE.Object3D | null = e.object;
    while (o) {
      const i = packs.findIndex((p) => p.outer === o);
      if (i >= 0) return i;
      o = o.parent;
    }
    return -1;
  };

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    const i = indexOf(e);
    if (i < 0) return;
    e.stopPropagation();
    (e.target as unknown as Element).setPointerCapture?.(e.pointerId);
    const now = performance.now();
    drag.current = { i, x: e.clientX, y: e.clientY, t: now, sx: e.clientX, sy: e.clientY, st: now, moved: 0 };
    packs[i].vel.set(0, 0);
    onGrab(true);
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    const d = drag.current;
    if (!d) return;
    const now = performance.now();
    const dt = Math.max(1, now - d.t) / 1000;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const p = packs[d.i];
    p.rot.y += dx * 0.011;
    p.rot.x += dy * 0.007;
    // Smoothed angular velocity from the last few moves: this is the momentum on release.
    p.vel.y = p.vel.y * 0.6 + ((dx * 0.011) / dt) * 0.4;
    p.vel.x = p.vel.x * 0.6 + ((dy * 0.007) / dt) * 0.4;
    d.moved += Math.abs(dx) + Math.abs(dy);
    d.x = e.clientX;
    d.y = e.clientY;
    d.t = now;
  };
  const onUp = (e: ThreeEvent<PointerEvent>) => {
    const d = drag.current;
    if (!d) return;
    (e.target as unknown as Element).releasePointerCapture?.(e.pointerId);
    const p = packs[d.i];
    const quick = performance.now() - d.st < 350;
    if (d.moved < 8 && quick) {
      // A tap: pop up, spin, and disintegrate.
      if (p.burst < 0) p.burst = 0;
      p.liftVel += 1.6;
      p.vel.y += (p.rot.y % 2 > 1 ? 1 : -1) * 7;
    } else if (performance.now() - d.t > 120) {
      p.vel.set(0, 0); // held still before letting go: no throw
    }
    p.vel.clampLength(0, 24);
    drag.current = null;
    onGrab(false);
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const t = state.clock.elapsedTime;

    const aspect = size.width / size.height;
    // Closest distance at which the group (about 1.7 units wide) still fits with a margin.
    const dist = Math.max(2.95, 3.2 / aspect) * (size.width < 600 ? 1.1 : 1); // phones: a little more margin
    camera.position.set(pointer.current.x * 0.08, 0.15 + pointer.current.y * 0.05, dist);
    camera.lookAt(0, -0.05, 0);

    if (root.current) {
      root.current.rotation.y += (pointer.current.x * 0.12 - root.current.rotation.y) * 0.04;
      root.current.rotation.x += (-pointer.current.y * 0.05 - root.current.rotation.x) * 0.04;
    }

    packs.forEach((p, i) => {
      const held = drag.current?.i === i;
      if (!held) {
        // Momentum with friction; pitch springs back upright, yaw drifts back toward its rest angle.
        p.rot.y += p.vel.y * dt;
        p.rot.x += p.vel.x * dt;
        p.vel.y *= Math.exp(-1.5 * dt);
        p.vel.x *= Math.exp(-2.4 * dt);
        p.vel.x += -p.rot.x * 9 * dt;
        if (Math.abs(p.vel.y) < 0.4) {
          const twoPi = Math.PI * 2;
          const off = ((((p.rot.y - p.base.ry) % twoPi) + twoPi * 1.5) % twoPi) - Math.PI;
          p.vel.y += -off * 1.2 * dt;
        }
      }
      // Tap lift: a damped spring.
      p.liftVel += (-p.lift * 40 - p.liftVel * 6) * dt;
      p.lift += p.liftVel * dt;
      p.hover += ((hovered.current === i || held ? 1 : 0) - p.hover) * Math.min(1, dt * 10);

      p.outer.position.set(p.base.pos.x, p.base.pos.y + Math.sin(t * 0.9 + p.base.phase) * 0.03 + p.lift * 0.25, p.base.pos.z);
      p.pivot.rotation.set(p.rot.x, p.rot.y, Math.sin(t * 0.7 + p.base.phase) * 0.03);
      p.pivot.scale.setScalar(1 + p.hover * 0.045);

      // Disintegrate (0 → 1.1 s), hold, re-form (1.4 → 2.6 s).
      if (p.burst >= 0) {
        p.burst += dt;
        const b = p.burst;
        const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
        p.uniforms.uDissolve.value = b < 1.1 ? -0.05 + 1.12 * ease(b / 1.1) : b < 1.4 ? 1.07 : 1.07 - 1.12 * ease((b - 1.4) / 1.2);
        if (b > 2.6) {
          p.burst = -1;
          p.uniforms.uDissolve.value = -0.05;
        }
      }
      p.particles.uniforms.uTime.value = t;
      p.pivot.updateMatrixWorld();
      p.uniforms.uInv.value.copy(p.pivot.matrixWorld).invert();
    });

    pods.position.y = Math.sin(t * 0.8) * 0.015;

    if (!ready.current) {
      ready.current = true;
      onReady();
    }
  });

  return (
    <group ref={root}>
      {packs.map((p, i) => (
        <primitive
          key={i}
          object={p.outer}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerOver={(e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation();
            hovered.current = i;
          }}
          onPointerOut={() => {
            if (hovered.current === i) hovered.current = -1;
          }}
        />
      ))}
      <primitive object={pods} />
    </group>
  );
}

/** Ambient gold dust: slow, upward, shy of the cursor. */
function Dust({ count }: { count: number }) {
  const { geometry, material } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const rand = seeded(7);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 4.2;
      pos[i * 3 + 1] = (rand() - 0.5) * 2.6;
      pos[i * 3 + 2] = (rand() - 0.5) * 2.2 - 0.4;
      seed[i] = rand();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPointer: { value: new THREE.Vector2(9, 9) } },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform vec2 uPointer; attribute float aSeed; varying float vA;
        void main() {
          vec3 p = position;
          p.y = mod(p.y + 1.3 + uTime * (0.03 + aSeed * 0.05), 2.6) - 1.3;
          p.x += sin(uTime * 0.4 + aSeed * 30.0) * 0.06;
          vec4 clip = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          vec2 ndc = clip.xy / clip.w;
          vec2 away = ndc - uPointer;
          float push = 0.12 * exp(-dot(away, away) * 18.0);
          clip.xy += normalize(away + 1e-4) * push * clip.w;
          gl_Position = clip;
          gl_PointSize = (2.0 + aSeed * 4.0) * (3.0 / clip.w) * 1.4;
          vA = (0.25 + 0.75 * aSeed) * (0.5 + 0.5 * sin(uTime * (0.8 + aSeed) + aSeed * 40.0));
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() { float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(1.0, 0.8, 0.4, vA * (1.0 - d * 2.0)); }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: g, material: m };
  }, [count]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uPointer.value.lerp(state.pointer, 0.1);
  });

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
