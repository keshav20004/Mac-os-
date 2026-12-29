import {
  BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Group, InstancedMesh, Mesh,
  MeshStandardMaterial, PlaneGeometry, Vector2
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm, noise2, random2 } from './noise';
import { createDetailMaps } from './textures';
import { ROAD_Y, roadX } from './route';
import { addSubsurfaceScattering } from './scattering';

const CELL = 1.7;
const COLS = 120;
const ROWS = 112;
const NEAR_Z = 14;
const STRIDE = COLS + 1;
const MAX_TREES = 3200;
const UV_SCALE = 0.14;

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Ground height: mountains on the right, then the road, a lake (water is at 0), and more mountains. */
const heightAt = (x: number, z: number, octaves = 5) => {
  const d = x - roadX(z);
  const rolling = fbm(x * 0.09 + 40, z * 0.09, 3);
  const mountain = Math.max(smooth(clamp01((d - 8) / 50)), smooth(clamp01((-d - 55) / 34)));
  const shore = mix(ROAD_Y + 0.2 + rolling * 0.5, -3 + rolling * 2.6, smooth(clamp01((-d - 5.4) / 8)));
  let h = shore;
  if (mountain > 0) {
    const ridge = 1 - Math.abs(fbm(x * 0.034, z * 0.034, octaves) * 2 - 1);
    h += mountain * (ridge * ridge * 34 + rolling * 7);
  }
  // Level bed for the road, a little below its surface
  return mix(ROAD_Y - 0.14, h, smooth(clamp01((Math.abs(d) - 5) / 3.5)));
};

/** How much of the sky the surrounding ground hides: 1 is fully open */
const occlusionAt = (x: number, z: number, h: number) => {
  let hidden = 0;
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const r = i % 2 ? 7 : 3;
    hidden += Math.max(0, (heightAt(x + Math.cos(angle) * r, z + Math.sin(angle) * r, 3) - h) / r);
  }
  return 1 - Math.min(0.7, (hidden / 6) * 0.9);
};

const SAND = new Color('#6f6350');
const GRASS = new Color('#3f5230');
const DRY = new Color('#756a3c');
const ROCK = new Color('#66625b');

/** A pine about 2.3 units tall: a trunk and overlapping skirts of branches with ragged edges */
const pineGeometry = () => {
  const paint = (g: BufferGeometry, shade: (i: number) => number, hex: string) => {
    const base = new Color(hex);
    const colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length / 3; i++) base.clone().multiplyScalar(shade(i)).toArray(colors, i * 3);
    return g.setAttribute('color', new BufferAttribute(colors, 3));
  };
  const parts = [paint(new CylinderGeometry(0.03, 0.06, 0.6, 5, 1, true).translate(0, 0.2, 0), () => 1, '#3d3025')];
  const TIERS = 6;
  for (let tier = 0; tier < TIERS; tier++) {
    const up = tier / (TIERS - 1);
    const radius = 0.52 * (1 - up * 0.78);
    const skirt = new ConeGeometry(radius, 0.72 - up * 0.12, 10, 1, true).rotateY(tier * 1.3);
    const p = skirt.attributes.position;
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > 0) continue;
      // Every other branch tip is shorter and lifted; the wrap-around vertex matches the first
      const reach = (i % 11) % 2 ? 0.58 : 1.05;
      p.setXYZ(i, p.getX(i) * reach, p.getY(i) + (reach < 1 ? 0.13 : -0.03), p.getZ(i) * reach);
    }
    skirt.translate(0, 0.62 + up * 1.42, 0);
    // Dark near the trunk, lighter at the tips: occlusion inside the branches
    parts.push(paint(skirt, (i) => (i < 11 ? 0.35 : 1), tier % 2 ? '#2b3d27' : '#243622'));
  }
  return mergeGeometries(parts)!;
};

/**
 * Endless ground and forest. The group slides toward the camera by up to one
 * cell, then snaps back while every row moves down one place, so only the new
 * farthest row is ever calculated.
 */
export const createTerrain = () => {
  const maps = createDetailMaps(256, 8, 5, 5);
  maps.normalMap.repeat.set(1, 1);

  const geometry = new PlaneGeometry(COLS * CELL, ROWS * CELL, COLS, ROWS)
    .rotateX(-Math.PI / 2)
    .translate(0, 0, NEAR_Z - (ROWS * CELL) / 2);
  const position = geometry.attributes.position as BufferAttribute;
  const normal = geometry.attributes.normal as BufferAttribute;
  const uv = geometry.attributes.uv as BufferAttribute;
  const color = new BufferAttribute(new Float32Array(position.count * 3), 3);
  geometry.setAttribute('color', color);
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) * UV_SCALE, -position.getZ(i) * UV_SCALE);

  const groundMaterial = new MeshStandardMaterial({
    vertexColors: true,
    normalMap: maps.normalMap,
    normalScale: new Vector2(0.8, 0.8),
    roughnessMap: maps.surfaceMap,
    aoMap: maps.surfaceMap,
    metalness: 0,
  });
  addSubsurfaceScattering(groundMaterial, 0.2);
  const ground = new Mesh(geometry, groundMaterial);

  const treeMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  addSubsurfaceScattering(treeMaterial, 0.8);
  const trees = new InstancedMesh(pineGeometry(), treeMaterial, MAX_TREES);

  for (const mesh of [ground, trees]) {
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
  }
  const group = new Group().add(ground, trees);

  type Tree = [x: number, y: number, worldRow: number, size: number, turn: number];
  let treeRows: Tree[][] = [];
  const tint = new Color();

  const buildRow = (row: number, worldRow: number): Tree[] => {
    const z = worldRow * CELL + NEAR_Z;
    const found: Tree[] = [];
    for (let col = 0; col < STRIDE; col++) {
      const i = row * STRIDE + col;
      const x = position.getX(i);
      const h = heightAt(x, z);
      const e = 0.8;
      let nx = heightAt(x - e, z) - heightAt(x + e, z);
      let nz = heightAt(x, z - e) - heightAt(x, z + e);
      const len = Math.hypot(nx, 2 * e, nz);
      nx /= len; nz /= len;
      const ny = (2 * e) / len;
      position.setY(i, h);
      normal.setXYZ(i, nx, ny, nz);

      const patch = noise2(x * 0.11, z * 0.11);
      tint.copy(GRASS).lerp(DRY, smooth(patch) * 0.8);
      tint.lerp(ROCK, smooth(clamp01((0.86 - ny) / 0.2 + (h - 20) / 14)));
      tint.lerp(SAND, smooth(clamp01((0.9 - h) / 0.8)));
      tint.multiplyScalar(occlusionAt(x, z, h));
      color.setXYZ(i, tint.r, tint.g, tint.b);

      const forest = noise2(x * 0.07 + 90, z * 0.07);
      if (Math.abs(x - roadX(z)) > 9 && h > 0.7 && h < 17 && ny > 0.68 && random2(col, worldRow) < (forest - 0.36) * 1.3) {
        const size = 0.75 + random2(col + 500, worldRow) * 0.95;
        const jitter = (random2(col + 900, worldRow) - 0.5) * CELL;
        found.push([x + jitter, h - 0.15, worldRow, size, random2(col, worldRow + 700) * 6.28]);
      }
    }
    return found;
  };

  const placeTrees = (built: number) => {
    const m = trees.instanceMatrix.array;
    let n = 0;
    // Nearest rows first, so any trees over the limit are lost in the distance
    for (let row = treeRows.length - 1; row >= 0; row--) {
      for (const [x, y, worldRow, size, turn] of treeRows[row]) {
        if (n === MAX_TREES) break;
        const o = n++ * 16;
        const c = Math.cos(turn) * size, s = Math.sin(turn) * size;
        m[o] = c; m[o + 2] = -s; m[o + 5] = size * 1.25; m[o + 8] = s; m[o + 10] = c;
        m[o + 12] = x; m[o + 13] = y; m[o + 14] = (worldRow + built) * CELL + NEAR_Z; m[o + 15] = 1;
      }
    }
    trees.count = n;
    trees.instanceMatrix.needsUpdate = true;
  };

  let built = -1;
  const travelTo = (distance: number) => {
    const target = Math.floor(distance / CELL);
    if (target !== built) {
      if (built < 0) {
        for (let row = 0; row <= ROWS; row++) treeRows[row] = buildRow(row, row - ROWS - target);
      } else {
        for (let step = built + 1; step <= target; step++) {
          const p = position.array;
          for (let i = p.length - 2; i >= STRIDE * 3; i -= 3) p[i] = p[i - STRIDE * 3];
          normal.array.copyWithin(STRIDE * 3, 0, normal.array.length - STRIDE * 3);
          color.array.copyWithin(STRIDE * 3, 0, color.array.length - STRIDE * 3);
          treeRows = [buildRow(0, -ROWS - step), ...treeRows.slice(0, ROWS)];
        }
      }
      built = target;
      position.needsUpdate = normal.needsUpdate = color.needsUpdate = true;
      placeTrees(built);
      const shift = (built * CELL * UV_SCALE) % 1;
      maps.normalMap.offset.y = maps.surfaceMap.offset.y = shift;
    }
    group.position.z = distance - built * CELL;
  };

  const dispose = () => {
    geometry.dispose(); groundMaterial.dispose();
    trees.geometry.dispose(); treeMaterial.dispose(); trees.dispose();
    maps.normalMap.dispose(); maps.surfaceMap.dispose();
  };
  return { group, travelTo, dispose };
};
