import {
  DepthTexture, HalfFloatType, LinearFilter, Matrix4, PerspectiveCamera, Scene, ShaderMaterial, Vector2, Vector3,
  WebGLRenderer, WebGLRenderTarget
} from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { SUN_COLOR } from './sky';

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }`;

/** Draws the scene in HDR, then adds light shafts, mist, motion blur and the colour grade. */
export const createPost = (renderer: WebGLRenderer, sun: Vector3, samples: number) => {
  const sceneTarget = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples, depthTexture: new DepthTexture(1, 1) });
  const shaftTarget = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false, minFilter: LinearFilter });

  // Volumetric light: smear the visible sky away from the sun, so ridges and trees cut shafts into it
  const shafts = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tColor: { value: sceneTarget.texture },
      tDepth: { value: sceneTarget.depthTexture },
      sunUv: { value: new Vector2() },
      aspect: { value: 1 },
    },
    vertexShader,
    fragmentShader: /* glsl */ `
      uniform sampler2D tColor, tDepth;
      uniform vec2 sunUv;
      uniform float aspect;
      varying vec2 vUv;
      void main() {
        const int STEPS = 28;
        vec2 stepUv = (sunUv - vUv) * 0.85 / float(STEPS);
        float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        vec2 p = vUv + stepUv * jitter;
        float light = 0.0, weight = 1.0;
        for (int i = 0; i < STEPS; i++) {
          float sky = step(0.99999, texture2D(tDepth, p).r);
          float glow = smoothstep(0.42, 0.0, length((p - sunUv) * vec2(aspect, 1.0)));
          light += sky * glow * min(texture2D(tColor, p).r, 3.0) * weight;
          weight *= 0.965;
          p += stepUv;
        }
        gl_FragColor = vec4(vec3(light / float(STEPS)), 1.0);
      }`,
  });

  const composite = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tColor: { value: sceneTarget.texture },
      tDepth: { value: sceneTarget.depthTexture },
      tShafts: { value: shaftTarget.texture },
      toWorld: { value: new Matrix4() },
      previous: { value: new Matrix4() },
      eye: { value: new Vector3() },
      sun: { value: sun },
      sunColor: { value: SUN_COLOR },
      car: { value: new Vector3() },
      moved: { value: 0 },
      shutter: { value: 0 },
      time: { value: 0 },
    },
    vertexShader,
    fragmentShader: /* glsl */ `
      uniform sampler2D tColor, tDepth, tShafts;
      uniform mat4 toWorld, previous;
      uniform vec3 eye, sun, sunColor, car;
      uniform float moved, shutter, time;
      varying vec2 vUv;

      vec3 filmic(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

      void main() {
        float depth = texture2D(tDepth, vUv).r;
        float isSky = step(0.99999, depth);
        vec4 world = toWorld * vec4(vec3(vUv, depth) * 2.0 - 1.0, 1.0);
        world /= world.w;

        // Motion blur: where was this point one frame ago?
        // The ground slides past; the sky and the car keep pace with the camera
        vec3 fromCar = abs(world.xyz - car - vec3(0.0, 0.75, 0.0));
        float isCar = step(fromCar.x, 1.15) * step(fromCar.y, 0.72) * step(fromCar.z, 2.35);
        float slide = moved * (1.0 - isSky) * (1.0 - isCar);
        vec4 before = previous * vec4(world.xyz - vec3(0.0, 0.0, slide), 1.0);
        vec2 velocity = clamp((vUv - (before.xy / before.w * 0.5 + 0.5)) * shutter * (1.0 - isCar), -0.03, 0.03);
        vec3 color = vec3(0.0);
        for (int i = 0; i < 8; i++) color += texture2D(tColor, vUv + velocity * (float(i) / 7.0 - 0.5)).rgb;
        color /= 8.0;

        // Sunlit air, and mist lying on the water
        vec3 ray = world.xyz - eye;
        float far = length(ray);
        float toSun = pow(max(dot(ray / far, sun), 0.0), 6.0);
        color += sunColor * toSun * (1.0 - exp(-far * 0.007)) * 0.3 * (1.0 - isSky);
        float mist = (1.0 - exp(-max(far - 25.0, 0.0) * 0.016)) * exp(-max(world.y, 0.0) * 0.32) * (1.0 - isSky);
        color = mix(color, mix(vec3(0.24, 0.32, 0.32), sunColor * 0.75, toSun * 0.7), mist * 0.55);
        color += sunColor * texture2D(tShafts, vUv).r * 0.5;

        // Colour grade: filmic curve, teal shadows, warm highlights, vignette, fine grain
        color = filmic(color * 0.62);
        float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
        color *= mix(vec3(0.86, 1.03, 1.08), vec3(1.05, 1.0, 0.93), smoothstep(0.0, 0.55, luma));
        color = mix(vec3(luma), color, 1.08);
        color *= 1.0 - 0.38 * smoothstep(0.35, 0.95, length(vUv - 0.5) * 1.25);
        color = pow(max(color, 0.0), vec3(1.0 / 2.2));
        color += (fract(sin(dot(gl_FragCoord.xy + fract(time) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.018;
        gl_FragColor = vec4(color, 1.0);
      }`,
  });

  const shaftQuad = new FullScreenQuad(shafts);
  const compositeQuad = new FullScreenQuad(composite);
  const viewProjection = new Matrix4();
  const sunPoint = new Vector3();
  let first = true;

  const setSize = (width: number, height: number) => {
    sceneTarget.setSize(width, height);
    shaftTarget.setSize(Math.ceil(width / 4), Math.ceil(height / 4));
    shafts.uniforms.aspect.value = width / height;
    first = true;
  };

  /** `moved` is how far the ground slid this frame; `dt` is in seconds */
  const render = (scene: Scene, camera: PerspectiveCamera, car: Vector3, moved: number, dt: number, time: number) => {
    renderer.setRenderTarget(sceneTarget);
    renderer.render(scene, camera);

    sunPoint.copy(camera.position).addScaledVector(sun, 300).project(camera);
    shafts.uniforms.sunUv.value.set(sunPoint.x * 0.5 + 0.5, sunPoint.y * 0.5 + 0.5);
    renderer.setRenderTarget(shaftTarget);
    shaftQuad.render(renderer);

    viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const u = composite.uniforms;
    if (first) u.previous.value.copy(viewProjection);
    first = false;
    u.toWorld.value.copy(viewProjection).invert();
    u.eye.value.copy(camera.position);
    u.car.value.copy(car);
    u.moved.value = moved;
    u.shutter.value = dt > 0 ? Math.min(2, (1.1 / 60) / dt) : 0; // same blur at any frame rate
    u.time.value = time;
    renderer.setRenderTarget(null);
    compositeQuad.render(renderer);
    u.previous.value.copy(viewProjection);
  };

  const dispose = () => {
    sceneTarget.depthTexture?.dispose();
    [sceneTarget, shaftTarget, shafts, composite, shaftQuad, compositeQuad].forEach((x) => x.dispose());
  };
  return { setSize, render, dispose };
};
