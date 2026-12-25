import * as THREE from 'three';

// The light every material reads, in one place (the look, December 2026): where the sun or the moon is, the sky's two
// colours, how wet the ground is and how hard it's raining. Sky.update sets it once a frame; the ground, the grass, the
// water and the haze all share these same objects by reference, so nothing has to be handed round.

export const LIGHT = {
  /** Toward the sun by day and the moon by night. */
  uKeyDir: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() },
  uKeyColor: { value: new THREE.Color('#fff1d6') },
  uZenith: { value: new THREE.Color('#3b80da') },
  uHorizon: { value: new THREE.Color('#c4e2f4') },
  /** 1 under a clear midday sun, 0 at night, under thick cloud or underground. */
  uClear: { value: 1 },
  /** How wet the open ground is (0..1): it soaks in a shower and dries over a minute or two after. */
  uWet: { value: 0 },
  /** How hard it's raining (0..1), for the rings on the water. */
  uRain: { value: 0 },
  /** What stands over each block round the camera (world/precip.ts), so the ground under a roof stays dry. */
  uCover: { value: null as THREE.Texture | null },
  uCoverAt: { value: new THREE.Vector2(1e9, 1e9) },
  /** The fine picture is on: relief on the blocks, and the water reading the screen (core/ScreenCopy.ts). */
  uFine: { value: 1 },
  /** Snow lying (world/snow.ts): how much this season, which country it falls on, what's roofed over round the camera. */
  uSnow: { value: 0 },
  uSnowMap: { value: null as THREE.Texture | null },
  uSnowCover: { value: null as THREE.Texture | null },
  uSnowAt: { value: new THREE.Vector2(1e9, 1e9) },
};

/**
 * The haze's own light (world/mist.ts): toward a low sun the air between you and the hills takes the sun's warmth, and
 * away from it goes cooler. x, y, z: toward the sun; w: how strongly. A plain object, shared by reference (see MIST).
 */
export const HAZE = { x: 0, y: 1, z: 0, w: 0 };
/** The haze's tint toward the sun, as a multiple of the fog's own colour. */
export const HAZE_TINT = { x: 1, y: 1, z: 1 };
/** The shadows of drifting clouds over the land (world/mist.ts lays them on every lit thing): x, y: how far the wind's carried them; z: how dark; w: how much of the sky is clear between them. */
export const CLOUD_SHADE = { x: 0, y: 0, z: 0, w: 0.6 };
