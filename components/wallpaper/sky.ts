import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry, Vector3 } from 'three';

export const HAZE = new Color('#7d8a88');
export const SUN_COLOR = new Color('#ffb877');

/**
 * High-dynamic-range dusk sky with drifting clouds. The sun is about 30 times
 * brighter than the sky, so the scene can be lit from it like an HDRI photo.
 */
export const createSky = (sun: Vector3) => {
  const material = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    uniforms: {
      time: { value: 0 },
      sun: { value: sun },
      sunColor: { value: SUN_COLOR },
      haze: { value: HAZE },
      warm: { value: new Color('#d08c5c') },
      zenith: { value: new Color('#27485a') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      uniform float time;
      uniform vec3 sun, sunColor, haze, warm, zenith;
      varying vec3 vWorld;

      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float s = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
        return s;
      }

      void main() {
        vec3 dir = normalize(vWorld - cameraPosition);
        float up = max(dir.y, 0.0);
        float toSun = max(dot(dir, sun), 0.0);

        vec3 horizon = mix(haze, warm, pow(toSun, 6.0) * 0.7);
        vec3 color = mix(horizon, zenith, smoothstep(0.0, 0.5, up));

        // Clouds on a flat layer overhead, lit from the side that faces the sun
        vec2 p = dir.xz / (up + 0.16) * vec2(0.9, 1.7) + vec2(time * 0.006, 0.0);
        float density = fbm(p);
        float shade = clamp((density - fbm(p + vec2(0.05, -0.16))) * 3.0 + 0.5, 0.0, 1.0);
        vec3 cloud = mix(zenith * 1.1, mix(haze * 1.25, sunColor * 1.5, pow(toSun, 3.0)), shade);
        color = mix(color, cloud, smoothstep(0.42, 0.72, density) * smoothstep(0.03, 0.2, up) * 0.75);

        color += sunColor * (pow(toSun, 32.0) * 0.16 + pow(toSun, 700.0) * 1.2);
        color += sunColor * smoothstep(0.9997, 0.99984, toSun) * 28.0;
        gl_FragColor = vec4(color, 1.0);
      }`,
  });
  const mesh = new Mesh(new SphereGeometry(400, 32, 20), material);
  mesh.renderOrder = 1; // after the ground, so hidden sky is never shaded
  mesh.frustumCulled = false;
  return mesh;
};
