import * as THREE from 'three';

// What's on the screen already, for the water to look into (December 2026: "overhaul anything needed"). Just before the
// first piece of water in a frame is drawn, everything solid is on the screen; this copies that picture and its depth,
// once, straight on the graphics card. The water then reads it to show what stands behind its surface (bent by the
// ripples, dimmed by how much water it's seen through) and what stands over it (mirrored: quays, hulls, trees, the sky).
// No water in view, no copy. With the fine picture off there's nothing to copy from and the water shades itself simply.

export const SCREEN = {
  uScene: { value: null as THREE.Texture | null },
  uSceneDepth: { value: null as THREE.Texture | null },
  uScreen: { value: new THREE.Vector2(1, 1) },
  /** 1 while this frame's copy is good. */
  uHasScene: { value: 0 },
  uProj: { value: new THREE.Matrix4() },
  uNearFar: { value: new THREE.Vector2(0.1, 2500) },
};

export class ScreenCopy {
  private rt: THREE.WebGLRenderTarget | null = null;
  private armed = false;
  private failed = false;

  constructor(private renderer: THREE.WebGLRenderer) { current = this; }

  /** Before a frame through the fine picture: a target the size of it, and ready to copy when the water asks. */
  arm(width: number, height: number, camera: THREE.PerspectiveCamera): void {
    SCREEN.uHasScene.value = 0;
    if (this.failed) return;
    if (!this.rt || this.rt.width !== width || this.rt.height !== height) {
      this.rt?.dispose();
      const depth = new THREE.DepthTexture(width, height, THREE.UnsignedIntType);
      depth.minFilter = depth.magFilter = THREE.NearestFilter;
      this.rt = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, depthTexture: depth, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
      this.renderer.initRenderTarget(this.rt);
      SCREEN.uScene.value = this.rt.texture; SCREEN.uSceneDepth.value = depth;
      SCREEN.uScreen.value.set(width, height);
    }
    SCREEN.uProj.value = camera.projectionMatrix;
    SCREEN.uNearFar.value.set(camera.near, camera.far);
    this.armed = true;
  }

  disarm(): void { this.armed = false; SCREEN.uHasScene.value = 0; }

  /** Asked by each piece of water as it's about to be drawn: the first one in the frame takes the copy. */
  take(): void {
    if (!this.armed || !this.rt) return;
    this.armed = false;
    const from = this.renderer.getRenderTarget(), rt = this.rt;
    if (!from || from.width !== rt.width || from.height !== rt.height) return;
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const fb = (this.renderer.properties.get(rt) as { __webglFramebuffer?: WebGLFramebuffer }).__webglFramebuffer;
    if (!fb) return;
    // (three goes on drawing into the buffer that was bound, so it's put back exactly as it was)
    const bound = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, bound);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb);
    gl.blitFramebuffer(0, 0, rt.width, rt.height, 0, 0, rt.width, rt.height, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, bound);
    if (!this.checked) {
      this.checked = true;
      // A card that won't copy between these two buffers: say so once and let the water shade itself
      const err = gl.getError();
      if (err) { this.failed = true; console.warn('Everrealm: the water can\'t read the screen on this card (' + err + ')'); return; }
    }
    SCREEN.uHasScene.value = 1;
  }
  private checked = false;
}

let current: ScreenCopy | null = null;
/** For a water mesh's onBeforeRender. */
export const takeScreen = (): void => current?.take();
