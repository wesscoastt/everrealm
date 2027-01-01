import * as THREE from 'three';
import { SEA } from './terrain';

// Whatever's moored moves a little (owner 2026-11-05: "the boats at the docks and at sea as assets of their own, bobbing").
// It's done in the vertex shader, so a harbour full of boats is still a handful of draws: each vertex knows where the boat
// it belongs to is, which way she lies and how lively she is, and the boat rides up and down and rolls about her own keel.
// A rowing boat's lively. A ship you can walk the deck of barely stirs, or your feet would be through the planks; but her
// masts are tall, so you see it at the top of them, as you do.

/** Is this one on the water? (A boat drawn up on a beach or standing on the stocks isn't.) */
export const isAfloat = (d: { t: string; y: number; sails?: string; deck?: number }): boolean =>
  d.y > SEA - 1 && d.y < SEA - 0.05 && (d.t === 'boat' || d.t === 'dyeBarge' || (d.t === 'ship' && d.sails !== 'bare'));

const CODE = `#include <displacementmap_vertex>
{
  // aFloat: where she lies (x, z), her heading, and how lively she is
  vec3 o = vec3(aFloat.x, ${(SEA - 0.1).toFixed(2)}, aFloat.y), r = transformed - o;
  vec3 keel = vec3(cos(aFloat.z), 0.0, -sin(aFloat.z)), abeam = vec3(-keel.z, 0.0, keel.x);
  float ph = aFloat.x * 0.37 + aFloat.y * 0.29;
  float roll = (sin(uTime * 1.05 + ph) * 0.7 + sin(uTime * 1.71 + ph * 2.3) * 0.3) * aFloat.w * 0.05;
  float pitch = sin(uTime * 0.83 + ph * 1.7) * aFloat.w * 0.018;
  transformed += cross(keel, r) * roll + cross(abeam, r) * pitch;
  // (up and down on the very wave that's under her, world/water.ts's own sum, or the sea comes in over the bottom boards)
  transformed.y += ((sin(dot(aFloat.xy, vec2(0.86, 0.51)) * 0.2732 - uTime * 1.014) * 0.055 + sin(dot(aFloat.xy, vec2(0.62, 0.78)) * 0.4654 - uTime * 1.324) * 0.035) * 0.75
    + sin(uTime * 1.1 + aFloat.x * 0.7 + aFloat.y * 0.5) * 0.018) * aFloat.w;
}`;
const wear = (m: THREE.Material, time: { value: number }, tag: string): void => {
  const was = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    was.call(m, s, r);
    s.uniforms.uTime ??= time;
    const has = /uniform float uTime;/.test(s.vertexShader);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aFloat;${has ? '' : '\nuniform float uTime;'}`).replace('#include <displacementmap_vertex>', CODE);
  };
  m.customProgramCacheKey = () => `afloat-${tag}-${key}`;
};

const worn = new WeakMap<THREE.Material, THREE.Material>();
let depth: THREE.MeshDepthMaterial | null = null;

/** The meshes of a batch of moored boats (every piece tagged by Batcher.float), made to ride the water. */
export function setAfloat(g: THREE.Group, time: { value: number }): THREE.Group {
  if (!depth) { depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); wear(depth, time, 'depth'); }
  g.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry.attributes.aFloat) return;
    const m = mesh.material as THREE.Material;
    if (m.userData.owned) wear(m, time, 'sign'); // (a batch's own sign atlas: nobody else is using it)
    else {
      let w = worn.get(m);
      if (!w) { w = m.clone(); w.onBeforeCompile = m.onBeforeCompile; w.customProgramCacheKey = m.customProgramCacheKey; wear(w, time, 'm'); worn.set(m, w); }
      mesh.material = w;
    }
    mesh.customDepthMaterial = depth!;
    // (the bounds have a little room in them for the sway)
    if (mesh.geometry.boundingSphere) mesh.geometry.boundingSphere.radius += 1;
  });
  return g;
}
