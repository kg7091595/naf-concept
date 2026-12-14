"use client";
/* eslint-disable react-hooks/immutability --
   three.js scene objects are mutated every frame inside useFrame, outside React's render.
   That is the intended react-three-fiber pattern; React never reads these values. */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { beatAt, frameCamera, mixBeat, type Beat, type Story } from "./framing";

export type SceneProps = {
  story: Story;
  /** Smoothed scroll progress 0..1, written by GSAP ScrollTrigger. */
  progress: MutableRefObject<number>;
  brand: string;
  active: boolean;
  onReady: () => void;
};

/** The live 3D story. Loaded only on capable devices, after the poster has painted. */
export default function Scene(props: SceneProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={props.active ? "always" : "never"}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      camera={{ fov: 30, near: 0.01, far: 20, position: [0, 0.3, 1.2] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1.05;
        // The canvas has no alpha, so three.js would clear render targets to opaque black and the
        // contact-shadow texture would darken the whole floor square. Clear them transparent.
        gl.setClearAlpha(0);
      }}
      aria-hidden="true"
    >
      <color attach="background" args={[props.story.stage]} />
      <fog attach="fog" args={[props.story.stage, 5, 11]} />
      <Lights exposure={props.story.exposure ?? 1} stage={props.story.stage} />
      <Floor colour={props.story.stage} />
      <Model {...props} />
      <ContactShadows position={[0, 0.001, 0]} scale={3} resolution={512} blur={2.4} far={0.8} opacity={0.55} color="#120c08" />
    </Canvas>
  );
}

function Lights({ exposure, stage }: { exposure: number; stage: string }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    // Reflections for the tinplate, generated locally (no HDR download).
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.45 * Math.max(0.6, exposure);
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, exposure]);
  return (
    <>
      <ambientLight intensity={0.25} />
      {/* Blender lights the posters with the stage colour too; on light stages (exposure < 1) this
          stands in for that, so the floor stays as light as in the posters. */}
      {exposure < 1 && <hemisphereLight args={[stage, stage, (1 - exposure) * 2.2]} />}
      <directionalLight position={[-0.9, 1.2, 1.1]} intensity={2.4 * exposure} color="#fff4e6" />
      <directionalLight position={[0.9, 0.9, -0.9]} intensity={1.6 * exposure} color="#ffd9a0" />
      <directionalLight position={[1.2, 0.3, 0.8]} intensity={0.5 * exposure} color="#e8eef5" />
    </>
  );
}

function Floor({ colour }: { colour: string }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.0005, 0]}>
      <planeGeometry args={[30, 30]} />
      <meshStandardMaterial color={colour} roughness={0.95} metalness={0} />
    </mesh>
  );
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function Model({ story, progress, brand, onReady }: SceneProps) {
  const gltf = useGLTF(story.model, false, true);
  const { camera, size, invalidate } = useThree();
  const persp = camera as THREE.PerspectiveCamera;

  const nodes = useMemo(() => {
    const get = (name: string) => gltf.scene.getObjectByName(name);
    const packs: Record<string, THREE.Object3D> = {};
    for (const n of story.packs) {
      const o = get(n);
      if (o) packs[n] = o.clone(true);
    }
    // Clusters: one base mesh, cloned at fixed spots (geometry is shared between clones).
    const clusters: Record<string, THREE.Group> = {};
    for (const [name, c] of Object.entries(story.clusters)) {
      const base = get(c.node);
      if (!base) continue;
      const g = new THREE.Group();
      c.spots.forEach(([x, y, z, ry, s], i) => {
        const b = base.clone(true);
        b.position.set(x, y, z);
        b.rotation.set(c.tilt * Math.sin(i), ry, -0.8 * c.tilt * Math.cos(i * 2));
        b.scale.setScalar(s * c.scale);
        g.add(b);
      });
      clusters[name] = g;
    }
    // Swirls: one InstancedMesh each.
    const swirls: Record<string, THREE.InstancedMesh> = {};
    for (const [name, w] of Object.entries(story.swirls)) {
      const node = get(w.node) as THREE.Mesh | undefined;
      if (!node?.isMesh) continue;
      const m = new THREE.InstancedMesh(node.geometry, node.material as THREE.Material, w.spots.length);
      m.frustumCulled = false;
      swirls[name] = m;
    }
    return { packs, clusters, swirls };
  }, [gltf, story]);

  // Brand swap: each label is its own material, so only the texture changes.
  const labelMats = useMemo(() => {
    const found: Record<string, THREE.MeshStandardMaterial> = {};
    for (const obj of Object.values(nodes.packs))
      obj.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) if (mat.name in story.labels) found[mat.name] = mat as THREE.MeshStandardMaterial;
      });
    return found;
  }, [nodes, story]);
  const originalMaps = useRef<Record<string, THREE.Texture | null>>({});
  useEffect(() => {
    let cancelled = false;
    for (const [name, mat] of Object.entries(labelMats)) {
      if (!(name in originalMaps.current)) originalMaps.current[name] = mat.map;
      const url = story.labels[name]?.[brand];
      if (!url) {
        mat.map = originalMaps.current[name];
        mat.needsUpdate = true;
        invalidate();
        continue;
      }
      new THREE.TextureLoader().load(url, (tex) => {
        if (cancelled) return;
        tex.flipY = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        mat.map = tex;
        mat.needsUpdate = true;
        invalidate();
      });
    }
    return () => {
      cancelled = true;
    };
  }, [brand, labelMats, story, invalidate]);

  const intro = useRef<number | null>(null);
  const ready = useRef(false);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const now = state.clock.elapsedTime;
    if (intro.current === null) intro.current = now;
    const introT = easeOut(Math.min(1, (now - intro.current) / 1.6));
    const scrolled: Beat = beatAt(story.beats, progress.current);
    const pose = introT < 1 ? mixBeat(story.beats[0], scrolled, introT) : scrolled;

    // camera
    const cam = frameCamera(pose.camera, size.width / size.height);
    persp.position.set(...cam.p);
    target.set(...cam.t);
    persp.lookAt(target);
    if (Math.abs(persp.fov - cam.fov) > 0.01) {
      persp.fov = cam.fov;
      persp.updateProjectionMatrix();
    }

    // packs and props
    for (const [name, obj] of Object.entries(nodes.packs)) {
      const st = pose.objects[name];
      if (!st) continue;
      obj.visible = st.s > 0.002;
      obj.position.set(...st.p);
      obj.rotation.set(0, st.ry, 0);
      obj.scale.setScalar(Math.max(st.s, 0.0001));
    }

    // clusters rise in as a group
    for (const [name, g] of Object.entries(nodes.clusters)) {
      const st = pose.objects[name];
      if (!st) continue;
      g.visible = st.s > 0.002;
      g.position.set(...st.p);
      g.scale.setScalar(Math.max(st.s, 0.0001));
    }

    // swirls turn around the centre while their beat is on screen
    for (const [name, m] of Object.entries(nodes.swirls)) {
      const st = pose.objects[name];
      if (!st) continue;
      m.visible = st.s > 0.002;
      if (!m.visible) continue;
      const k = story.swirls[name].scale;
      const swirl = now * 0.25 + progress.current * 4;
      story.swirls[name].spots.forEach(([x, y, z, r], i) => {
        const a = swirl * (i % 2 ? 1 : -0.8);
        const cx = x * Math.cos(a) - z * Math.sin(a);
        const cz = x * Math.sin(a) + z * Math.cos(a);
        tmp.position.set(cx * (0.6 + 0.4 * st.s), y * st.s + 0.01 * Math.sin(now * 1.3 + i), cz * (0.6 + 0.4 * st.s));
        tmp.rotation.set(r + now * 0.4, r * 1.3, -r * 0.7);
        tmp.scale.setScalar(k * Math.max(st.s, 0.0001));
        tmp.updateMatrix();
        m.setMatrixAt(i, tmp.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    }

    if (!ready.current) {
      ready.current = true;
      onReady();
    }
  });

  return (
    <group>
      {Object.entries(nodes.packs).map(([name, obj]) => (
        <primitive key={name} object={obj} />
      ))}
      {Object.entries(nodes.clusters).map(([name, g]) => (
        <primitive key={name} object={g} />
      ))}
      {Object.entries(nodes.swirls).map(([name, m]) => (
        <primitive key={name} object={m} />
      ))}
    </group>
  );
}
