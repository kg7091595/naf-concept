/**
 * Story maths shared by the 3D scene. The Blender poster renders use the same rules
 * (blender/build_cottonseed.py, camera_for), so a poster and the live scene match. All five products use it.
 */
export type Vec3 = [number, number, number];
export type ObjState = { p: Vec3; ry: number; s: number };
export type CamState = { p: Vec3; t: Vec3; fov: number; fit: number };
export type Beat = { id: string; camera: CamState; objects: Record<string, ObjState> };
export type Story = {
  product: string;
  stage: string;
  /** Light level: 1 for dark stages; light stages take less (the Blender posters use the same number). */
  exposure: number;
  model: string;
  /** Label material name -> brand id -> texture. A brand without an entry shows the model's own label. */
  labels: Record<string, Record<string, string>>;
  /** GLB nodes posed one by one in each beat. */
  packs: string[];
  /** Groups of copies of one node at fixed spots, [x, y, z, ry, s]: cotton bolls, soya pods, a mustard field. */
  clusters: Record<string, { node: string; spots: number[][]; scale: number; tilt: number }>;
  /** Small things that swirl around the centre, [x, y, z, r]: seeds, beans, palm fruit. */
  swirls: Record<string, { node: string; spots: number[][]; scale: number }>;
  beats: Beat[];
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export function mixBeat(a: Beat, b: Beat, t: number): Beat {
  const objects: Record<string, ObjState> = {};
  for (const k of Object.keys(a.objects)) {
    const x = a.objects[k];
    const y = b.objects[k] ?? x;
    objects[k] = { p: lerp3(x.p, y.p, t), ry: lerp(x.ry, y.ry, t), s: lerp(x.s, y.s, t) };
  }
  return {
    id: t < 0.5 ? a.id : b.id,
    camera: {
      p: lerp3(a.camera.p, b.camera.p, t),
      t: lerp3(a.camera.t, b.camera.t, t),
      fov: lerp(a.camera.fov, b.camera.fov, t),
      fit: lerp(a.camera.fit, b.camera.fit, t),
    },
    objects,
  };
}

/**
 * Scroll progress (0..1 over the text beats) to a scene state.
 * Beat 0 is the intro pose; text section k shows beat k+1 when centred,
 * and the scene moves between beats as you scroll between sections.
 */
export function beatAt(beats: Beat[], progress: number): Beat {
  const sections = beats.length - 1;
  // progress k/(sections-1) is the moment text section k fills the screen
  const x = Math.min(sections - 1, Math.max(0, progress * (sections - 1)));
  const i = Math.min(sections - 2, Math.floor(x));
  const f = smooth(0.2, 0.8, x - i);
  return mixBeat(beats[i + 1], beats[i + 2], f);
}

/**
 * Framing rules shared with Blender's camera_for():
 * - narrow (phone) frames pull back so the subject fits, and aim lower so it sits above the text cards;
 * - wide (desktop) frames keep the subject in the left 60%, clear of the text card on the right.
 */
export function frameCamera(cam: CamState, aspect: number) {
  const desk = Math.min(1, Math.max(0, (aspect - 1.1) / 0.3));
  const eff = aspect * (1 - 0.45 * desk);
  const k = Math.max(1, cam.fit / eff);
  const p: Vec3 = [cam.t[0] + (cam.p[0] - cam.t[0]) * k, cam.t[1] + (cam.p[1] - cam.t[1]) * k, cam.t[2] + (cam.p[2] - cam.t[2]) * k];
  const t: Vec3 = [...cam.t];
  const dx = t[0] - p[0];
  const dz = t[2] - p[2];
  const dist = Math.hypot(dx, t[1] - p[1], dz);
  const lift = Math.min(1, Math.max(0, (0.8 - aspect) / 0.3)) * 0.09 * dist;
  t[1] -= lift;
  if (desk > 0) {
    const width = 2 * dist * Math.tan(((cam.fov * Math.PI) / 180) / 2) * aspect;
    const shift = 0.21 * desk * width;
    const h = Math.hypot(dx, dz) || 1;
    const rx = -dz / h;
    const rz = dx / h;
    p[0] += rx * shift;
    p[2] += rz * shift;
    t[0] += rx * shift;
    t[2] += rz * shift;
  }
  return { p, t, fov: cam.fov };
}
