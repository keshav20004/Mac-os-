import type { MeshStandardMaterial } from 'three';

/**
 * Fast subsurface scattering: light entering the far side of thin material
 * leaks out toward the viewer, so leaves and grass glow when backlit.
 */
export const addSubsurfaceScattering = (material: MeshStandardMaterial, strength: number) => {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.sssStrength = { value: strength };
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float sssStrength;')
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          vec3 sssExit = -normalize(directionalLights[0].direction + normal * 0.45);
          float sss = pow(saturate(dot(normalize(vViewPosition), sssExit)), 3.0) * sssStrength;
          reflectedLight.directDiffuse += sss * directionalLights[0].color * diffuseColor.rgb * vec3(1.0, 0.95, 0.45);
        #endif`
      );
  };
};
