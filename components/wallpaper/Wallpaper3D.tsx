import React, { useEffect, useRef } from 'react';
import {
  DirectionalLight, Fog, MathUtils, PCFSoftShadowMap, PerspectiveCamera, PMREMGenerator, Scene, Vector2, Vector3, WebGLRenderer
} from 'three';
import { dockSpace, isCompact } from '../../layout';
import { createCar } from './car';
import { createLake } from './lake';
import { createParticles } from './particles';
import { createPost } from './post';
import { createQuality } from './quality';
import { createRoad } from './road';
import { ROAD_Y, roadHeading, roadX } from './route';
import { createSky, HAZE, SUN_COLOR } from './sky';
import { createTerrain } from './terrain';

const SPEED = 13; // metres per second
const EYE_HEIGHT = ROAD_Y + 2.2;
const CAR_Z = -10.2;
const CAR_LANE = -1.75; // left-hand traffic

interface Props {
  /** Stop drawing while a window covers the wallpaper */
  paused: boolean;
  /** Draw one still frame, for visitors who prefer reduced motion */
  still: boolean;
  onReady: () => void;
}

const start = (host: HTMLElement, still: boolean, isPaused: () => boolean, onReady: () => void) => {
  const lite = isCompact(window.innerWidth, window.innerHeight);
  const renderer = new WebGLRenderer({ powerPreference: 'low-power' });
  renderer.debug.checkShaderErrors = false; // the check blocks until every shader has compiled
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  scene.fog = new Fog(HAZE, 45, 185);
  const camera = new PerspectiveCamera(50, 1, 0.5, 600);
  // On phones the sun sits left, clear of the desktop icons
  const sun = new Vector3(lite ? -0.08 : 0.2, 0.2, -1).normalize();

  const sky = createSky(sun);
  const terrain = createTerrain();
  const lake = createLake(sun, lite ? 256 : 512);
  const road = createRoad(lake.mirror);
  lake.hideFromMirror(road.surface);
  const car = createCar();
  const particles = createParticles(lite ? 90 : 260);

  const sunLight = new DirectionalLight(SUN_COLOR, 5);
  sunLight.target.position.set(0, 0, -45);
  sunLight.position.copy(sunLight.target.position).addScaledVector(sun, 130);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.setScalar(lite ? 1024 : 1536);
  sunLight.shadow.radius = 3;
  sunLight.shadow.bias = -0.0006;
  sunLight.shadow.normalBias = 0.25;
  Object.assign(sunLight.shadow.camera, { left: -75, right: 75, top: 45, bottom: -25, near: 5, far: 230 });

  // Light everything from the HDR sky itself
  const pmrem = new PMREMGenerator(renderer);
  const skyScene = new Scene().add(sky);
  const environment = pmrem.fromScene(skyScene, 0, 1, 500);
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.9;
  scene.add(sky, terrain.group, road.group, car.group, lake.mesh, particles, sunLight, sunLight.target);

  const post = createPost(renderer, sun, lite ? 0 : 2);
  const pointer = { x: 0, y: 0 };
  const eye = { x: 0, y: EYE_HEIGHT };
  let distance = 0;
  let time = 0;
  let tilt = 0.7;

  const draw = (dt: number) => {
    const moved = still ? 0 : dt * SPEED;
    distance += moved;
    time += dt;
    const ease = 1 - Math.exp(-dt * 2.5);
    eye.x += (pointer.x * 1.6 - eye.x) * ease;
    eye.y += (EYE_HEIGHT - pointer.y * 1 - eye.y) * ease;

    terrain.travelTo(distance);
    lake.update(time, distance);
    sky.material.uniforms.time.value = time;
    particles.material.uniforms.time.value = time;
    particles.material.uniforms.travel.value = distance;

    const carAt = CAR_Z - distance;
    car.group.position.set(roadX(carAt) + CAR_LANE + Math.sin(time * 0.4) * 0.12, ROAD_Y, CAR_Z);
    car.group.rotation.y = roadHeading(carAt);
    car.update(time, distance, roadHeading(carAt - 6) - roadHeading(carAt));
    road.travelTo(distance, car.group.position);

    // Chase the car from behind and to the right, moving straight behind it as the screen gets narrower
    const side = MathUtils.lerp(CAR_LANE + 0.5, 0.9, MathUtils.smoothstep(camera.aspect, 0.5, 1.5));
    camera.position.set(roadX(-distance) + side + eye.x, eye.y, 0);
    camera.lookAt(roadX(-30 - distance) + side + eye.x * 0.4, EYE_HEIGHT + tilt, -30);
    camera.updateMatrixWorld();
    post.render(scene, camera, car.group.position, moved, dt, time);
  };

  const quality = createQuality(() => resize());
  const buffer = new Vector2();
  const resize = () => {
    const { clientWidth, clientHeight } = host;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1 : 1.25) * quality.scale);
    renderer.setSize(clientWidth, clientHeight);
    renderer.getDrawingBufferSize(buffer);
    post.setSize(buffer.x, buffer.y);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    // Look lower when the dock takes up more of the screen, so it never hides the car
    tilt = 0.7 - (dockSpace(clientHeight) / clientHeight - 0.1) * 26;
    particles.material.uniforms.pixels.value = buffer.y;
    draw(0);
  };

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  };

  let frame = 0;
  let last = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const gap = (now - last) / 1000;
    last = now;
    if (isPaused()) return;
    draw(Math.min(0.05, gap)); // no jump after a hidden tab
    quality.sample(gap);
  };

  const observer = new ResizeObserver(resize);
  let stopped = false;
  // Compile shaders in the background so the page doesn't freeze
  terrain.travelTo(0);
  const compiled = renderer.compileAsync(scene, camera);
  compiled.then(() => {
    if (stopped) return;
    observer.observe(host);
    resize();
    onReady();
    if (still) return;
    window.addEventListener('pointermove', onPointer);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  });

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    window.removeEventListener('pointermove', onPointer);
    observer.disconnect();
    renderer.domElement.remove();
    // Materials must outlive the background compile that is still using them
    compiled.finally(() => {
      terrain.dispose();
      road.dispose();
      car.dispose();
      lake.dispose();
      post.dispose();
      environment.dispose();
      sunLight.dispose();
      [sky, particles].forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
      renderer.dispose();
      renderer.forceContextLoss();
    });
  };
};

const Wallpaper3D: React.FC<Props> = ({ paused, still, onReady }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    try {
      return start(hostRef.current!, still, () => pausedRef.current, onReady);
    } catch (error) {
      console.warn('3D wallpaper unavailable, keeping the flat one.', error);
    }
  }, [still, onReady]);

  return <div ref={hostRef} className="absolute inset-0" />;
};

export default Wallpaper3D;
