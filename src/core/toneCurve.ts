import * as THREE from 'three';

// How bright light becomes a picture (the look, Christmas 2026). The curve the game used before (ACES) is made for film:
// it takes the dark end down to a third of itself, so oak beams, tree trunks and anything in the shade went to solid
// black, and it pushes strong greens to neon. This one leaves the shade as the light made it, runs straight through the
// middle, and rolls the bright end off gently (Uchimura's curve, with its toe left straight).
//
// three has a slot for a curve of your own; this fills it, before anything's compiled (core/Renderer.ts imports it).
const C = THREE.ShaderChunk as unknown as Record<string, string>;
C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `
vec3 CustomToneMapping( vec3 color ) {
  vec3 x = max( color * toneMappingExposure, vec3( 0.0 ) );
  const float m = 0.20, l0 = 0.34, S = 0.54; // straight up to S, then easing over to white
  // very bright colours lose a little of their colour on the way, as they do to the eye
  float peak = max( x.r, max( x.g, x.b ) );
  x = mix( x, vec3( dot( x, vec3( 0.2126, 0.7152, 0.0722 ) ) ), 0.35 * smoothstep( 0.9, 4.0, peak ) );
  vec3 toe = m * pow( x / m, vec3( 1.10 ) );
  vec3 top = 1.0 - ( 1.0 - S ) * exp( -( x - S ) / ( 1.0 - S ) );
  return mix( mix( toe, x, smoothstep( 0.0, m, x ) ), top, step( vec3( S ), x ) );
}`);
