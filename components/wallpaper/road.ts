import {
  BoxGeometry, BufferAttribute, CanvasTexture, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial,
  PlaneGeometry, RepeatWrapping, SRGBColorSpace, Texture, Vector2, Vector3
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ROAD_HALF_WIDTH, ROAD_Y, roadHeading, roadX } from './route';
import { createDetailMaps } from './textures';

const NEAR_Z = 10;
const LENGTH = 180;
const SEGMENTS = 120;
const TILE = 12; // units of road covered by one repeat of the markings
const POST_GAP = 3;
const POSTS = 56;
const LAMP_GAP = 34;
const LAMPS = 5;
const RAIL_OFFSET = -ROAD_HALF_WIDTH - 0.9;
const LAMP_OFFSET = ROAD_HALF_WIDTH + 1.3;

const createMarkings = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#2b2c2e';
  c.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 26000; i++) {
    const v = 25 + Math.random() * 55;
    c.fillStyle = `rgba(${v},${v},${v},0.45)`;
    c.fillRect(Math.random() * 512, Math.random() * 1024, 2, 2);
  }
  // Worn darker bands where tyres run
  c.fillStyle = 'rgba(12,12,13,0.22)';
  for (const x of [82, 182, 300, 400]) c.fillRect(x, 0, 36, 1024);
  c.fillStyle = '#d9d3c3';
  c.fillRect(251, 0, 10, 470);
  c.fillRect(20, 0, 8, 1024);
  c.fillRect(484, 0, 8, 1024);
  // Wear: flecks of asphalt showing through the paint
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = 'rgba(43,44,46,0.7)';
    const x = [251, 20, 484][i % 3];
    c.fillRect(x + Math.random() * 10, Math.random() * 1024, 2, 3);
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

/**
 * Damp road with a guardrail and street lamps. It borrows the lake's mirror
 * image for its own reflections, so the scene is only drawn upside down once.
 */
export const createRoad = (mirror: { texture: Texture; matrix: Matrix4 }) => {
  const group = new Group();
  const markings = createMarkings();
  const grain = createDetailMaps(256, 48, 2, 4);
  grain.normalMap.repeat.set(2, 3);
  grain.surfaceMap.repeat.set(2, 3);
  const carPosition = new Vector3();

  const material = new MeshStandardMaterial({
    map: markings, normalMap: grain.normalMap, normalScale: new Vector2(0.22, 0.22), roughnessMap: grain.surfaceMap, roughness: 1,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      mirror: { value: mirror.texture },
      mirrorMatrix: { value: mirror.matrix },
      car: { value: carPosition },
      travel: travel,
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRoad;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvRoad = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vRoad;
        uniform sampler2D mirror;
        uniform mat4 mirrorMatrix;
        uniform vec3 car;
        uniform float travel;`)
      .replace('#include <opaque_fragment>', `
        vec3 rel = vRoad - car;

        // Occlusion under the car
        vec2 under = smoothstep(vec2(1.25, 2.75), vec2(0.55, 1.7), abs(rel.xz));
        outgoingLight *= 1.0 - 0.88 * under.x * under.y;

        // Headlights ahead, tail lights behind
        float ahead = max(-rel.z - 2.0, 0.0);
        float beam = smoothstep(0.0, 4.0, ahead) * exp(-ahead * 0.075) * exp(-pow(rel.x / (1.1 + ahead * 0.12), 2.0));
        float behind = max(rel.z - 1.9, 0.0);
        float red = step(1.9, rel.z) * exp(-behind * 0.8) * exp(-rel.x * rel.x * 0.7);
        outgoingLight += diffuseColor.rgb * vec3(1.0, 0.8, 0.52) * beam * 5.0;
        outgoingLight += vec3(1.0, 0.07, 0.03) * red * 0.07;

        // Wet reflection. The mirror image belongs to the lake just below the road, so aim
        // slightly along the reflected ray to line it up, and smear it as rough asphalt would.
        vec3 look = normalize(vRoad - cameraPosition);
        vec4 hit = mirrorMatrix * vec4(vRoad + reflect(look, vec3(0.0, 1.0, 0.0)) * 1.6, 1.0);
        vec2 spot = hit.xy / hit.w + normal.xz * 0.006;
        vec3 wetImage = vec3(0.0);
        for (int i = 0; i < 6; i++) wetImage += min(texture2D(mirror, spot + vec2(0.0, (float(i) - 2.5) * 0.005)).rgb, vec3(2.0));
        wetImage /= 6.0;
        float wet = smoothstep(0.62, 0.86, texture2D(roughnessMap, vec2(vRoad.x, vRoad.z - travel) * 0.011).g);
        float fresnel = 0.1 + 0.9 * pow(1.0 - max(-look.y, 0.0), 2.6);
        outgoingLight = mix(outgoingLight, wetImage, fresnel * mix(1.0, 0.45, wet));
        #include <opaque_fragment>`);
  };
  const travel = { value: 0 };

  const surfaceGeometry = new PlaneGeometry(1, LENGTH, 4, SEGMENTS).rotateX(-Math.PI / 2).translate(0, 0, NEAR_Z - LENGTH / 2);
  const surface = new Mesh(surfaceGeometry, material);
  surface.receiveShadow = true;
  surface.frustumCulled = false;
  const surfacePosition = surfaceGeometry.attributes.position as BufferAttribute;
  const surfaceUv = surfaceGeometry.attributes.uv as BufferAttribute;
  const across = Array.from({ length: surfacePosition.count }, (_, i) => surfacePosition.getX(i) * 2 * ROAD_HALF_WIDTH);
  for (let i = 0; i < surfacePosition.count; i++) {
    surfacePosition.setY(i, ROAD_Y);
    surfaceUv.setY(i, -surfacePosition.getZ(i) / TILE);
  }

  // Guardrail: one long bar bent along the road, plus its posts
  const steel = new MeshStandardMaterial({ color: '#8d9092', roughness: 0.42, metalness: 0.75 });
  const railGeometry = new BoxGeometry(0.06, 0.26, LENGTH, 1, 1, SEGMENTS).translate(0, ROAD_Y + 0.62, NEAR_Z - LENGTH / 2);
  const railPosition = railGeometry.attributes.position as BufferAttribute;
  const railAcross = Array.from({ length: railPosition.count }, (_, i) => railPosition.getX(i) + RAIL_OFFSET);
  const rail = new Mesh(railGeometry, steel);
  const posts = new InstancedMesh(new BoxGeometry(0.09, 0.95, 0.12).translate(-0.08, 0.3, 0), steel, POSTS);

  const lampMetal = new MeshStandardMaterial({ color: '#23282a', roughness: 0.6, metalness: 0.4 });
  const lampLight = new MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffc06a', emissiveIntensity: 9 });
  const lampPosts = new InstancedMesh(mergeGeometries([
    new CylinderGeometry(0.05, 0.09, 6.4, 8).translate(0, 3.1, 0),
    new CylinderGeometry(0.035, 0.05, 1.9, 6).rotateZ(Math.PI / 2 - 0.12).translate(-0.9, 6.38, 0),
    new BoxGeometry(0.62, 0.09, 0.24).translate(-1.85, 6.5, 0),
  ])!, lampMetal, LAMPS);
  const lampHeads = new InstancedMesh(new BoxGeometry(0.5, 0.04, 0.18).translate(-1.85, 6.44, 0), lampLight, LAMPS);

  for (const mesh of [rail, posts, lampPosts]) mesh.castShadow = mesh.receiveShadow = true;
  for (const mesh of [rail, posts, lampPosts, lampHeads]) mesh.frustumCulled = false;
  group.add(surface, rail, posts, lampPosts, lampHeads);

  const matrix = new Matrix4();
  const placeAlongRoad = (meshes: InstancedMesh[], gap: number, offset: number, distance: number) => {
    for (let i = 0; i < meshes[0].count; i++) {
      const z = NEAR_Z - i * gap + (distance % gap);
      matrix.makeRotationY(roadHeading(z - distance)).setPosition(roadX(z - distance) + offset, ROAD_Y - 0.1, z);
      for (const mesh of meshes) mesh.setMatrixAt(i, matrix);
    }
    for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
  };
  const bend = (position: BufferAttribute, offsets: number[], distance: number) => {
    for (let i = 0; i < position.count; i++) position.setX(i, roadX(position.getZ(i) - distance) + offsets[i]);
    position.needsUpdate = true;
  };

  const travelTo = (distance: number, car: Vector3) => {
    carPosition.copy(car);
    travel.value = distance;
    bend(surfacePosition, across, distance);
    bend(railPosition, railAcross, distance);
    placeAlongRoad([posts], POST_GAP, RAIL_OFFSET, distance);
    placeAlongRoad([lampPosts, lampHeads], LAMP_GAP, LAMP_OFFSET, distance);
    markings.offset.y = (distance / TILE) % 1;
    grain.normalMap.offset.y = grain.surfaceMap.offset.y = ((distance / TILE) * 3) % 1;
  };

  const dispose = () => {
    [surfaceGeometry, railGeometry, posts.geometry, lampPosts.geometry, lampHeads.geometry].forEach((g) => g.dispose());
    [material, steel, lampMetal, lampLight, markings, grain.normalMap, grain.surfaceMap].forEach((m) => m.dispose());
    [posts, lampPosts, lampHeads].forEach((m) => m.dispose());
  };
  return { group, surface, travelTo, dispose };
};
