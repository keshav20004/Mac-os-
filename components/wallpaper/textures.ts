import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat } from 'three';
import { fbm } from './noise';

const makeTexture = (data: Uint8Array, size: number) => {
  const texture = new DataTexture(data, size, size, RGBAFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
};

/** Tiling detail maps made from noise, so there are no image files to download. */
export const createDetailMaps = (size: number, cells: number, octaves: number, strength: number) => {
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      heights[y * size + x] = fbm((x / size) * cells, (y / size) * cells, octaves, cells);
    }
  }
  const at = (x: number, y: number) => heights[((y + size) % size) * size + ((x + size) % size)];

  const normals = new Uint8Array(size * size * 4);
  const surface = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const h = at(x, y);
      const dx = (at(x - 1, y) - at(x + 1, y)) * strength;
      const dy = (at(x, y - 1) - at(x, y + 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      normals[i] = (dx / len * 0.5 + 0.5) * 255;
      normals[i + 1] = (dy / len * 0.5 + 0.5) * 255;
      normals[i + 2] = (1 / len * 0.5 + 0.5) * 255;
      normals[i + 3] = 255;

      // three.js reads occlusion from red and roughness from green
      const around = (at(x - 4, y) + at(x + 4, y) + at(x, y - 4) + at(x, y + 4)) / 4;
      surface[i] = 255 * Math.min(1, Math.max(0.35, 1 - (around - h) * 5));
      surface[i + 1] = 255 * Math.min(1, 0.7 + (1 - h) * 0.45);
      surface[i + 3] = 255;
    }
  }
  return { normalMap: makeTexture(normals, size), surfaceMap: makeTexture(surface, size) };
};
