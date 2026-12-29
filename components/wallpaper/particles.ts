import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial } from 'three';
import { SUN_COLOR } from './sky';

/** Pollen and mist drops drifting over the lake, catching the low sun. */
export const createParticles = (count: number) => {
  const geometry = new BufferGeometry();
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  geometry.setAttribute('position', new BufferAttribute(seeds, 3));

  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { time: { value: 0 }, travel: { value: 0 }, pixels: { value: 1 }, color: { value: SUN_COLOR } },
    vertexShader: /* glsl */ `
      uniform float time, travel, pixels;
      varying float vAlpha;
      void main() {
        vec3 p = position * vec3(56.0, 13.0, 60.0);
        p.x += sin(time * 0.21 + position.y * 40.0) * 1.8 - 28.0;
        p.y += sin(time * 0.33 + position.x * 60.0) * 0.8 + 0.6;
        p.z = mod(p.z + travel + time * 0.25, 60.0) - 50.0;
        vec4 view = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * view;
        float depth = -view.z;
        gl_PointSize = clamp(pixels * (0.03 + 0.06 * position.x) / depth, 1.0, 9.0);
        float twinkle = 0.55 + 0.45 * sin(time * (0.6 + position.z) + position.x * 90.0);
        vAlpha = twinkle * smoothstep(2.0, 8.0, depth) * smoothstep(52.0, 30.0, depth);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(color * 0.9, smoothstep(1.0, 0.0, d) * vAlpha);
      }`,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 2;
  return points;
};
