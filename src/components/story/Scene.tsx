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
      }}
      aria-hidden="true"
    >
      <color attach="background" args={[props.story.stage]} />
      <fog attach="fog" args={[props.story.stage, 5, 11]} />
      <Lights />
      <Floor colour={props.story.stage} />
      <Model {...props} />
      <ContactShadows position={[0, 0.001, 0]} scale={3} resolution={512} blur={2.4} far={0.8} opacity={0.55} color="#120c08" />
    </Canvas>
  );
}

function Lights() {
  const { gl, scene } = useThree();
  useEffect(() => {
    // Reflections for the tinplate, generated locally (no HDR download).
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.45;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[-0.9, 1.2, 1.1]} intensity={2.4} color="#fff4e6" />
      <directionalLight position={[0.9, 0.9, -0.9]} intensity={1.6} color="#ffd9a0" />
      <directionalLight position={[1.2, 0.3, 0.8]} intensity={0.5} color="#e8eef5" />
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
    for (const n of ["Tin15kg", "Tin15L", "Jerry5L", "Pouch1L", "Kadhai"]) {
      const o = get(n);
      if (o) packs[n] = o.clone(true);
    }
    // Bolls: one base mesh, instanced as clones at the shared spots.
    const bolls = new THREE.Group();
    const boll = get("Boll");
    if (boll) {
      story.bolls.forEach(([x, y, z, ry, s], i) => {
        const b = boll.clone(true);
        b.position.set(x, y, z);
        b.rotation.set(0.25 * Math.sin(i), ry, -0.2 * Math.cos(i * 2));
        b.scale.setScalar(s * 1.6);
        bolls.add(b);
      });
    }
    // Seeds: one InstancedMesh.
    const seedNode = get("Seed") as THREE.Mesh | undefined;
    let seeds: THREE.InstancedMesh | null = null;
    if (seedNode?.isMesh) {
      seeds = new THREE.InstancedMesh(seedNode.geometry, seedNode.material as THREE.Material, story.seeds.length);
      seeds.frustumCulled = false;
    }
    return { packs, bolls, seeds };
  }, [gltf, story]);

  // Brand swap on the 15 kg tin: the label is its own material, so only the texture changes.
  const labelMat = useMemo(() => {
    let m: THREE.MeshStandardMaterial | null = null;
    nodes.packs.Tin15kg?.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) if (mat.name === "Label_Tin15kg") m = mat as THREE.MeshStandardMaterial;
    });
    return m as THREE.MeshStandardMaterial | null;
  }, [nodes]);
  const originalMap = useRef<THREE.Texture | null>(null);
  useEffect(() => {
    if (!labelMat) return;
    originalMap.current ??= labelMat.map;
    if (brand === "vivalite") {
      labelMat.map = originalMap.current;
      labelMat.needsUpdate = true;
      invalidate();
      return;
    }
    const url = story.labels.Label_Tin15kg?.[brand];
    if (!url) return;
    let cancelled = false;
    new THREE.TextureLoader().load(url, (tex) => {
      if (cancelled) return;
      tex.flipY = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      labelMat.map = tex;
      labelMat.needsUpdate = true;
      invalidate();
    });
    return () => {
      cancelled = true;
    };
  }, [brand, labelMat, story, invalidate]);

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

    // packs and kadhai
    for (const [name, obj] of Object.entries(nodes.packs)) {
      const st = pose.objects[name];
      if (!st) continue;
      obj.visible = st.s > 0.002;
      obj.position.set(...st.p);
      obj.rotation.set(0, st.ry, 0);
      obj.scale.setScalar(Math.max(st.s, 0.0001));
    }

    // cotton bolls rise in as a group
    const b = pose.objects.Bolls;
    if (b) {
      nodes.bolls.visible = b.s > 0.002;
      nodes.bolls.position.set(...b.p);
      nodes.bolls.scale.setScalar(Math.max(b.s, 0.0001));
    }

    // seeds swirl around the tin while the cotton beat is on screen
    const s = pose.objects.Seeds;
    if (nodes.seeds && s) {
      nodes.seeds.visible = s.s > 0.002;
      const swirl = now * 0.25 + progress.current * 4;
      story.seeds.forEach(([x, y, z, r], i) => {
        const a = swirl * (i % 2 ? 1 : -0.8);
        const cx = x * Math.cos(a) - z * Math.sin(a);
        const cz = x * Math.sin(a) + z * Math.cos(a);
        tmp.position.set(cx * (0.6 + 0.4 * s.s), y * s.s + 0.01 * Math.sin(now * 1.3 + i), cz * (0.6 + 0.4 * s.s));
        tmp.rotation.set(r + now * 0.4, r * 1.3, -r * 0.7);
        tmp.scale.setScalar(1.8 * Math.max(s.s, 0.0001));
        tmp.updateMatrix();
        nodes.seeds!.setMatrixAt(i, tmp.matrix);
      });
      nodes.seeds.instanceMatrix.needsUpdate = true;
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
      <primitive object={nodes.bolls} />
      {nodes.seeds && <primitive object={nodes.seeds} />}
    </group>
  );
}
