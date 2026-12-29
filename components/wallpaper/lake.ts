import { Color, HalfFloatType, Matrix4, Object3D, PlaneGeometry, Texture, Vector3 } from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { createDetailMaps } from './textures';
import { SUN_COLOR } from './sky';

/** Lake with a true planar reflection (the scene drawn again from below), broken up by ripples. */
export const createLake = (sun: Vector3, resolution: number) => {
  const ripples = createDetailMaps(256, 10, 4, 5);
  ripples.surfaceMap.dispose();

  const lake = new Water(new PlaneGeometry(260, 260), {
    textureWidth: resolution,
    textureHeight: resolution,
    waterNormals: ripples.normalMap,
    sunDirection: sun,
    sunColor: SUN_COLOR,
    waterColor: new Color('#1d3a3d'),
    distortionScale: 1.6,
    clipBias: 0.002,
    fog: true,
  });
  lake.rotation.x = -Math.PI / 2;
  lake.position.z = -100;
  lake.renderOrder = -1; // first, so the road can reuse this frame's reflection

  const { uniforms } = lake.material;
  uniforms.mirrorSampler.value.type = HalfFloatType; // keep the reflected sun bright
  uniforms.size.value = 9;
  uniforms.travel = { value: 0 };
  const edit = (from: string, to: string) => {
    if (!lake.material.fragmentShader.includes(from)) throw new Error(`Water shader changed: ${from}`);
    lake.material.fragmentShader = lake.material.fragmentShader.replace(from, to);
  };
  edit('uniform float size;', 'uniform float size;\nuniform float travel;');
  // Ripples travel with the ground instead of sticking to the camera
  edit('getNoise( worldPosition.xz * size )', 'getNoise( ( worldPosition.xz - vec2( 0.0, travel ) ) * size )');
  edit('noise.xzy * vec3( 1.5, 1.0, 1.5 )', 'noise.xzy * vec3( 0.55, 1.0, 0.55 )');
  edit('float rf0 = 0.3;', 'float rf0 = 0.12;');
  edit('vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight', 'reflectionSample * 0.92 + sunColor * specularLight * 0.12');

  /** Keep an object that samples the mirror image out of the mirror pass */
  const hideFromMirror = (object: Object3D) => {
    const drawMirror = lake.onBeforeRender;
    lake.onBeforeRender = (...args) => {
      object.visible = false;
      drawMirror.apply(lake, args);
      object.visible = true;
    };
  };
  const update = (time: number, travel: number) => {
    uniforms.time.value = time * 0.35;
    uniforms.travel.value = travel;
  };
  const dispose = () => {
    lake.geometry.dispose();
    lake.material.dispose();
    uniforms.mirrorSampler.value.renderTarget?.dispose();
    ripples.normalMap.dispose();
  };
  const mirror = { texture: uniforms.mirrorSampler.value as Texture, matrix: uniforms.textureMatrix.value as Matrix4 };
  return { mesh: lake, mirror, hideFromMirror, update, dispose };
};
