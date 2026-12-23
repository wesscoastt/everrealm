import * as THREE from 'three';

// Working out where everything is, each frame, without the things nobody can see. Every person in the world stands in
// the scene all the time (twelve hundred of them, sixty thousand pieces), hidden until you're near, and three.js places
// hidden things as carefully as shown ones: that was nearly half of every frame, wherever you stood. A hidden thing is
// left alone here, with all that hangs from it, and placed afresh in the frame it's shown again.

const plain = THREE.Object3D.prototype.updateMatrixWorld;

function place(o: THREE.Object3D, force: boolean): void {
  if (o.matrixAutoUpdate) o.updateMatrix();
  if (o.matrixWorldNeedsUpdate || force) {
    if (o.matrixWorldAutoUpdate) {
      if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix);
      else o.matrixWorld.copy(o.matrix);
    }
    o.matrixWorldNeedsUpdate = false;
    force = true;
  }
  const kids = o.children;
  for (let i = 0; i < kids.length; i++) {
    const c = kids[i];
    if (!c.visible) c.matrixWorldNeedsUpdate = true; // (placed afresh when it's next shown, even if nothing else moves it)
    else if (c.updateMatrixWorld === plain) place(c, force);
    else c.updateMatrixWorld(force); // cameras, skinned bodies: these have more to do
  }
}

/** Only the scene's own round each frame skips what's hidden: asking any one object for its place still answers in full. */
export function placeOnlyShown(scene: THREE.Scene): void {
  scene.updateMatrixWorld = (force?: boolean) => place(scene, !!force);
}
