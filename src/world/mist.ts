import * as THREE from 'three';
import { CLOUD_SHADE, HAZE, HAZE_TINT } from './light';
import { DEEP, DEEP_GLSL } from './deep';

// Mist that lies low (the graphics overhaul, owner 2026-11-06: "rain in a brown haze, ridges fading into fog layer
// by layer"): every material's fog gets a band of mist over it, thickest at the bottom, thinning to nothing at its
// top, so the valleys and the water fill with it and the ridges stand out of it one behind another. Sky.update sets
// how high it lies, how deep and how thick: heavy in the early morning and in rain, light by day.
//
// One set of numbers for every material: a plain {x, y, z, w} (not a Vector4, which each material would copy) is
// shared by reference when three clones a material's uniforms, so setting it here sets it everywhere.

/** x: the mist's top (world height), y: how deep its band is, z: how fast it thickens with distance, w: how much (0..1). */
export const MIST = { x: 24, y: 12, z: 0.012, w: 0 };

let installed = false;
/** The sun's shadows fade out over the last stretch of their reach instead of stopping at a line. */
function softenShadowEdge(): void {
  const C = THREE.ShaderChunk as unknown as Record<string, string>, src = C.shadowmap_pars_fragment;
  const at = src.indexOf('return mix( 1.0, shadow, shadowIntensity );');
  if (at < 0) return;
  C.shadowmap_pars_fragment = src.slice(0, at) + 'vec2 shEdge = abs( shadowCoord.xy * 2.0 - 1.0 );\n\t\t\tshadow = mix( shadow, 1.0, smoothstep( 0.84, 0.99, max( shEdge.x, shEdge.y ) ) );\n\t\t\t' + src.slice(at);
}
export function installMist(): void {
  if (installed) return;
  installed = true;
  softenShadowEdge();
  const C = THREE.ShaderChunk as unknown as Record<string, string>;
  C.fog_pars_vertex = `
#ifdef USE_FOG
  varying float vFogDepth;
  varying float vFogY;
  varying vec3 vFogDir;
#endif`;
  // (the world height from the view position: the camera's height plus the view offset turned back into the world)
  C.fog_vertex = `
#ifdef USE_FOG
  vFogDepth = - mvPosition.z;
  vFogDir = transpose(mat3(viewMatrix)) * mvPosition.xyz;
  vFogY = cameraPosition.y + vFogDir.y;
#endif`;
  C.fog_pars_fragment = `
#ifdef USE_FOG
  uniform vec3 fogColor;
  uniform vec4 uMist;
  uniform vec4 uHaze;
  uniform vec3 uHazeTint;
  uniform vec4 uUnderSea;
  uniform vec4 uCloudShade;
  varying float vFogDepth;
  varying float vFogY;
  varying vec3 vFogDir;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
  ${DEEP_GLSL}
  float csH( vec2 p ) { p = fract( p * vec2( 0.1031, 0.1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }
  float csN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( csH( i ), csH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( csH( i + vec2( 0.0, 1.0 ) ), csH( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
  // The sun let through at a point of the world, with the clouds going over
  float cloudSun( vec2 at ) {
    if ( uCloudShade.z < 0.01 ) return 1.0;
    vec2 p = ( at - uCloudShade.xy ) * 0.0085;
    float n = csN( p ) * 0.62 + csN( p * 2.3 + 7.0 ) * 0.26 + csN( p * 5.1 + 3.0 ) * 0.12;
    return 1.0 - uCloudShade.z * smoothstep( uCloudShade.w - 0.06, uCloudShade.w + 0.10, n );
  }
#endif`;
  // (every lit material: the direct light only, so the shade the clouds bring is the soft blue shade of the sky)
  C.lights_fragment_end += `
#ifdef USE_FOG
  reflectedLight.directDiffuse *= cloudSun( cameraPosition.xz + vFogDir.xz );
#endif`;
  C.fog_fragment = `
#ifdef USE_FOG
if ( uUnderSea.w > 0.5 ) {
  // Under the water: its own light, and what it leaves of a thing's colours (world/deep.ts)
  float seen = length( vFogDir );
  gl_FragColor.rgb = gl_FragColor.rgb * deepPass( seen, uUnderSea.x - vFogY, uUnderSea.y ) + deepGlow( fogColor, vFogDir / max( seen, 0.001 ), cameraPosition.y, uUnderSea.x, uHaze.xyz ) * ( 1.0 - deepPass( seen, 0.0, uUnderSea.y ) );
} else {
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  #else
    float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
  #endif
  if ( uMist.w > 0.001 ) {
    // how far down into the band this point lies, and how much mist lies between it and the eye
    float sunk = clamp( ( uMist.x - vFogY ) / max( uMist.y, 0.01 ), 0.0, 1.0 );
    float through = 1.0 - exp( - vFogDepth * uMist.z * ( 0.35 + sunk ) );
    fogFactor = max( fogFactor, sunk * sunk * through * uMist.w );
  }
  // toward a low sun the air carries its warmth, so hills stand in it one behind another
  float hazeK = uHaze.w > 0.001 ? pow( max( dot( normalize( vFogDir ), uHaze.xyz ), 0.0 ), 6.0 ) * uHaze.w : 0.0;
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor * mix( vec3( 1.0 ), uHazeTint, hazeK ), fogFactor );
}
#endif`;
  const mist = { value: MIST }, haze = { value: HAZE }, tint = { value: HAZE_TINT }, deep = { value: DEEP }, shade = { value: CLOUD_SHADE };
  Object.assign(THREE.UniformsLib.fog as Record<string, { value: unknown }>, { uMist: mist, uHaze: haze, uHazeTint: tint, uUnderSea: deep, uCloudShade: shade });
  for (const k of Object.keys(THREE.ShaderLib)) {
    const u = (THREE.ShaderLib as Record<string, { uniforms: Record<string, { value: unknown }> }>)[k].uniforms;
    if (u && u.fogColor) Object.assign(u, { uMist: mist, uHaze: haze, uHazeTint: tint, uUnderSea: deep, uCloudShade: shade });
  }
}
installMist();
