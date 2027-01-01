import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ZONE_GRADE } from '../world/zones';
import { ScreenCopy } from './ScreenCopy';

// The picture after it's drawn (owner 2026-11-05: "feel more like it was built in an engine like Unity"; the
// reference shots in docs/graphics-ref): the frame is drawn in high range, then
//   light shafts: where the sun shows through the leaves or past a wall, its light streams toward you;
//   bloom: what's brighter than white (the sun, lamps, fire, glowing things) spills a soft light round it;
//   the grade: warm lights and cooler shadows, a touch more colour and depth, the edges of the frame darkened.
// The time of day and the weather set how much of each (setLight). It can be turned off in the options.

const SHAFTS = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uSun: { value: new THREE.Vector2(0.5, 0.5) },
    uStrength: { value: 0 },
    uColor: { value: new THREE.Color(1, 0.85, 0.6) },
    uThreshold: { value: 0.72 },
    uAspect: { value: 1.78 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uStrength; uniform vec3 uColor; uniform float uThreshold; uniform float uAspect;
    varying vec2 vUv;
    void main(){
      vec4 base = texture2D(tDiffuse, vUv);
      if (uStrength <= 0.001) { gl_FragColor = base; return; }
      // March from this pixel toward the sun, gathering the sky's bright light where nothing stands in front of it
      // (from round the sun itself: taking the whole bright sky for it gave an even haze, and no beams)
      const int N = 32;
      vec2 stepv = (vUv - uSun) * (0.92 / float(N));
      // (each pixel starts a little further along than the next, so the steps don't show as rings)
      vec2 uv = vUv - stepv * (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5);
      float decay = 1.0;
      vec3 acc = vec3(0.0);
      for (int i = 0; i < N; i++) {
        uv -= stepv;
        vec3 s = texture2D(tDiffuse, clamp(uv, 0.0, 1.0)).rgb;
        float l = max(max(s.r, s.g), s.b);
        vec2 q = (uv - uSun) * vec2(uAspect, 1.0);
        acc += min(s, vec3(1.6)) * smoothstep(uThreshold, uThreshold + 0.25, l) * exp(-dot(q, q) * 26.0) * decay;
        decay *= 0.975;
      }
      acc /= float(N);
      // fading out toward the frame's edges away from the sun, so the shafts never pop
      float far = length((vUv - uSun) * vec2(uAspect, 1.0));
      gl_FragColor = vec4(base.rgb + acc * uColor * uStrength * (1.0 - smoothstep(0.5, 1.7, far)), base.a);
    }`,
};

const GRADE = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uWarm: { value: new THREE.Color(1.04, 1.0, 0.94) },
    uCool: { value: new THREE.Color(0.94, 0.98, 1.06) },
    uSat: { value: 1.1 },
    uContrast: { value: 1.08 },
    uVignette: { value: 0.32 },
    uTime: { value: 0 },
    uUnder: { value: 0 },
    uDrip: { value: 0 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec3 uWarm; uniform vec3 uCool; uniform float uSat; uniform float uContrast; uniform float uVignette; uniform float uTime; uniform float uUnder; uniform float uDrip;
    varying vec2 vUv;
    void main(){
      vec2 uv = vUv;
      // Under the water the picture breathes a little toward its edges; just out of it, water runs down off your eyes
      if (uUnder > 0.5) uv += vec2(sin(vUv.y * 13.0 + uTime * 1.5), cos(vUv.x * 10.0 + uTime * 1.2)) * 0.0022 * smoothstep(0.1, 0.6, length(vUv - 0.5));
      if (uDrip > 0.001) { float s = sin(vUv.x * 34.0 + sin(vUv.y * 5.0 + uTime * 5.0) * 1.7) * sin(vUv.x * 13.0 + 1.0); uv += vec2(s * 0.010, abs(s) * 0.022) * uDrip * (0.4 + 0.6 * sin(vUv.y * 9.0 + uTime * 9.0)); }
      vec3 c = texture2D(tDiffuse, clamp(uv, 0.001, 0.999)).rgb;
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      // warm in the light, cool in the shade
      // (what's nearly white already stays white: snow and limewash went the colour of sand)
      float grey = 1.0 - smoothstep(0.04, 0.3, max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)));
      c *= mix(mix(uCool, uWarm, smoothstep(0.1, 0.75, l)), vec3(0.99, 1.0, 1.015), smoothstep(0.5, 0.85, l) * grey * 0.85);
      // a little more colour, and depth about the middle grey
      c = mix(vec3(l), c, uSat);
      // (a curve that keeps what's in the shade: taking a fixed amount off everything left dark timber and trees solid black)
      c = clamp(c, 0.0, 1.0);
      c = pow(c, vec3(mix(0.94, 1.0, smoothstep(0.0, 0.42, l))));
      c = mix(c, c * c * (3.0 - 2.0 * c), clamp((uContrast - 1.0) * 2.4, 0.0, 0.6));
      // the frame's edges a shade darker, as a lens sees it
      vec2 d = (vUv - 0.5) * vec2(1.25, 1.0);
      c *= 1.0 - uVignette * smoothstep(0.35, 0.95, length(d));
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`,
};

export class PostFX {
  readonly composer: EffectComposer;
  private shafts: ShaderPass;
  private bloom: UnrealBloomPass;
  private grade: ShaderPass;
  private readonly tmp = new THREE.Vector3();
  private readonly tmpC = new THREE.Color();
  enabled = true;
  private copy: ScreenCopy;

  constructor(private renderer: THREE.WebGLRenderer, scene: THREE.Scene, private camera: THREE.PerspectiveCamera) {
    this.copy = new ScreenCopy(renderer);
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    // High range, and smoothed edges (the canvas's own antialiasing doesn't reach a render target)
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 2 });
    this.composer = new EffectComposer(renderer, rt);
    this.composer.addPass(new RenderPass(scene, camera));
    this.shafts = new ShaderPass(SHAFTS);
    this.composer.addPass(this.shafts);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.2, 0.42, 1.8);
    // (one bad pixel, blurred, blacks out the whole picture: nothing but real colours goes into the glow)
    { const m = this.bloom.materialHighPassFilter; m.fragmentShader = m.fragmentShader.replace('float v = luminance( texel.xyz );', 'texel.rgb = vec3( texel.r >= 0.0 && texel.r < 1000.0 ? texel.r : 0.0, texel.g >= 0.0 && texel.g < 1000.0 ? texel.g : 0.0, texel.b >= 0.0 && texel.b < 1000.0 ? texel.b : 0.0 );\n\t\t\tfloat v = luminance( texel.xyz );'); }
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GRADE);
    this.composer.addPass(this.grade);
  }

  /** The canvas changed size, or its pixel ratio did. */
  resize(w: number, h: number, dpr: number): void {
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(w, h);
  }

  /**
   * The light this frame: the sun's direction and colour, how far into night it is, the cloud, and whether
   * you're under water (no shafts there, a cooler, flatter grade).
   */
  setLight(sunDir: THREE.Vector3, sunColor: THREE.Color, night: number, cloud: number, under: boolean, cave: boolean, wet = 0, snowing = false): void {
    const rain = snowing ? 0 : wet;
    // Where the sun is on the screen, and how squarely you face it
    const cam = this.camera;
    const look = cam.getWorldDirection(this.tmp.set(0, 0, 0)).clone();
    const facing = look.dot(sunDir);
    const p = this.tmp.copy(cam.position).addScaledVector(sunDir, 1000).project(cam);
    const u = this.shafts.uniforms;
    u.uSun.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5);
    const day = 1 - night, low = 1 - Math.min(1, Math.max(0, sunDir.y - 0.1) / 0.7); // strongest with the sun low
    u.uAspect.value = cam.aspect;
    u.uStrength.value = under || cave ? 0 : Math.max(0, facing) ** 2 * day * (1 - cloud * 0.85) * (0.35 + low * 1.2);
    // (performance: the shafts' full-screen pass only runs when there's a sun in front of you to stream; owner 2026-11-12)
    this.shafts.enabled = u.uStrength.value > 0.02 && Math.abs(p.x) < 1.6 && Math.abs(p.y) < 1.6 && p.z < 1;
    u.uColor.value.copy(sunColor).lerp(this.tmpC.setRGB(1, 0.72, 0.36), 0.25 + low * 0.4);
    // Bloom a little stronger at night, when lamps and fires are the light; less under grey skies
    this.bloom.strength = under ? 0.16 + night * 0.12 : 0.17 + night * 0.16 - cloud * 0.05;
    this.bloom.threshold = 1.8 - night * (cave ? 0 : 0.85); // (after dark a lit window or a lamp has a glow round it)
    const g = this.grade.uniforms;
    // Golden hour warmer, night bluer, the deep a cold green
    const gold = day * low;
    g.uWarm.value.setRGB(1.02 + gold * 0.05, 1.0 + gold * 0.01, 0.97 - gold * 0.06);
    g.uCool.value.setRGB(0.94 - night * 0.06, 0.98 - night * 0.02, 1.05 + night * 0.08);
    // Rain: the light goes to a muted brown haze (the reference shot 6-rain-haze), the colour drained out of it
    if (rain > 0.01 && !under) { const k = Math.min(1, rain * 1.3); g.uWarm.value.lerp(new THREE.Color(1.03, 0.97, 0.86), k); g.uCool.value.lerp(new THREE.Color(0.97, 0.94, 0.88), k); }
    // Snow: the light goes flat and blue-white
    if (snowing && wet > 0.01 && !under) { const k = Math.min(1, wet * 1.3); g.uWarm.value.lerp(new THREE.Color(0.99, 1.0, 1.02), k); g.uCool.value.lerp(new THREE.Color(0.93, 0.98, 1.07), k); }
    if (this.wasUnder && !under) this.drip = 1;
    this.wasUnder = under; g.uUnder.value = under ? 1 : 0;
    if (under) { g.uWarm.value.setRGB(1.0, 1.01, 1.0); g.uCool.value.setRGB(0.95, 1.0, 1.04); }
    // Under the ground, the room's own grade over it (world/zones.ts: a crystal pit cold, a forge warm)
    else if (cave && ZONE_GRADE.on > 0.01) {
      const k = ZONE_GRADE.on, w = ZONE_GRADE.warm, c = ZONE_GRADE.cool;
      g.uWarm.value.multiply(this.tmpC.setRGB(1 + (w.r - 1) * k, 1 + (w.g - 1) * k, 1 + (w.b - 1) * k));
      g.uCool.value.multiply(this.tmpC.setRGB(1 + (c.r - 1) * k, 1 + (c.g - 1) * k, 1 + (c.b - 1) * k));
    }
    g.uSat.value = under ? 1.12 : 1.06 + day * 0.02 - cloud * 0.1 - Math.min(1, rain * 1.3) * 0.22;
    g.uContrast.value = under ? 1.06 : 1.05 + day * 0.02;
    g.uVignette.value = cave ? 0.40 : 0.2;
  }

  private wasUnder = false;
  private drip = 0;
  render(dt: number): void {
    this.drip = Math.max(0, this.drip - dt * 0.9);
    const g = this.grade.uniforms; g.uTime.value = (g.uTime.value + dt) % 1000; g.uDrip.value = this.drip * this.drip;
    const t = this.composer.readBuffer;
    this.copy.arm(t.width, t.height, this.camera);
    this.composer.render(dt);
    this.copy.disarm();
  }
}
