import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group,
  Material, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Shape, Sprite, SpriteMaterial, SRGBColorSpace
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

type Point = [z: number, y: number];

const WHEEL_RADIUS = 0.32;
const FRONT_AXLE = -1.3;
const REAR_AXLE = 1.24;
const BELT = 0.92; // height where the windows start

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Half width of the bodywork: narrower toward the roof, nose and tail */
const halfWidth = (y: number, z: number) => {
  const cabin = clamp01((y - BELT) / 0.42) * 0.2;
  const ends = clamp01((Math.abs(z) - 1.4) / 0.75) ** 2 * 0.07;
  return 0.84 - cabin - ends;
};

/** Turns a side profile into a solid as wide as the car, with rounded edges */
const profileSolid = (shape: Shape, bevel: number) => {
  const geometry = new ExtrudeGeometry(shape, {
    depth: 2 - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 14,
  });
  geometry.translate(0, 0, bevel - 1).rotateY(-Math.PI / 2);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * halfWidth(p.getY(i), p.getZ(i)));
  return toCreasedNormals(geometry, 0.55);
};

const canvasTexture = (w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d')!);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
};

/** A boxy 1980s-style coupe, about 4.2 units long, facing -z with its wheels at y = 0. */
export const createCar = () => {
  const paint = new MeshPhysicalMaterial({ color: '#e9dfca', roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.08 });
  const trim = new MeshStandardMaterial({ color: '#141516', roughness: 0.55 });
  const glass = new MeshPhysicalMaterial({ color: '#0b1012', roughness: 0.06, clearcoat: 1, envMapIntensity: 1.4 });
  const rubber = new MeshStandardMaterial({ color: '#0e0e0f', roughness: 0.92 });
  const metal = new MeshStandardMaterial({ color: '#b9bcc0', roughness: 0.28, metalness: 0.9 });
  const tail = new MeshStandardMaterial({ color: '#5a0a06', emissive: '#ff0a04', emissiveIntensity: 1.7, roughness: 0.3 });
  const amber = new MeshStandardMaterial({ color: '#6b3208', emissive: '#ff8a1f', emissiveIntensity: 0.25, roughness: 0.3 });

  const car = new Group();
  const body = new Group(); // everything that leans and bounces on the suspension
  car.add(body);
  const add = (geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0, parent = body) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const block = (w: number, h: number, d: number, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, r);

  // Lower body, with the wheel arches cut out of the profile
  const arch = (shape: Shape, z: number) => {
    const r = 0.395;
    const dip = Math.asin((WHEEL_RADIUS - 0.25) / r);
    shape.absarc(z, WHEEL_RADIUS, r, Math.PI + dip, -dip, true);
  };
  const lower = new Shape();
  lower.moveTo(2.0, 0.25);
  ([[2.07, 0.34], [2.07, 0.6], [2.05, 0.9], [1.96, 0.98], [1.5, 0.98], [-0.72, 0.95], [-1.3, 0.87], [-1.95, 0.74], [-2.1, 0.64], [-2.12, 0.36], [-2.02, 0.25]] as Point[])
    .forEach(([z, y]) => lower.lineTo(z, y));
  arch(lower, FRONT_AXLE);
  arch(lower, REAR_AXLE);
  lower.closePath();
  add(profileSolid(lower, 0.055), paint);

  // Cabin: solid bodywork, with the glass laid just proud of it
  const cabin = new Shape();
  cabin.moveTo(1.78, 0.93);
  cabin.lineTo(0.92, 1.35);
  cabin.quadraticCurveTo(0.4, 1.4, -0.08, 1.355);
  cabin.lineTo(-0.82, 0.93);
  cabin.closePath();
  add(profileSolid(cabin, 0.05), paint);

  const panel = (corners: [number, number, number][], material: Material) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(corners.flat()), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.computeVertexNormals();
    return add(geometry, material);
  };
  const rearGlass = (y: number) => 1.78 - ((y - 0.93) / 0.42) * 0.86 + 0.012;
  const pane = (y: number, inset: number) => halfWidth(y, 0) - inset;
  panel([
    [-pane(0.99, 0.09), 1.0, rearGlass(0.99)], [pane(0.99, 0.09), 1.0, rearGlass(0.99)],
    [pane(1.3, 0.08), 1.31, rearGlass(1.3)], [-pane(1.3, 0.08), 1.31, rearGlass(1.3)],
  ], glass);
  const frontGlass = (y: number) => -0.82 + ((y - 0.93) / 0.425) * 0.74 - 0.012;
  panel([
    [pane(0.98, 0.08), 0.99, frontGlass(0.98)], [-pane(0.98, 0.08), 0.99, frontGlass(0.98)],
    [-pane(1.3, 0.08), 1.31, frontGlass(1.3)], [pane(1.3, 0.08), 1.31, frontGlass(1.3)],
  ], glass);
  for (const side of [1, -1]) {
    const sideWindow = (points: Point[]) => {
      const corners = points.map(([z, y]): [number, number, number] => [side * (halfWidth(y, 0) + 0.006), y, z]);
      panel(side > 0 ? corners : corners.reverse(), glass);
    };
    sideWindow([[0.42, 0.985], [-0.62, 0.985], [-0.07, 1.29], [0.42, 1.31]]);
    sideWindow([[1.36, 0.985], [0.5, 0.985], [0.5, 1.31], [0.84, 1.295]]);

    add(block(0.03, 0.15, 1.86), trim, side * 0.835, 0.33, -0.03); // sill
    add(block(0.02, 0.03, 3.2, 0.008), trim, side * 0.838, 0.7, 0); // rubbing strip
    add(block(0.16, 0.1, 0.1, 0.03), trim, side * 0.9, 1.02, -0.52); // mirror
    add(block(0.03, 0.025, 0.14, 0.01), metal, side * 0.842, 0.82, 0.3); // door handle

    // Tail lights
    add(block(0.32, 0.17, 0.05), tail, side * 0.56, 0.765, 2.07);
    add(block(0.11, 0.17, 0.05), amber, side * 0.335, 0.765, 2.07);
    add(block(0.4, 0.1, 0.05), new MeshStandardMaterial({ color: '#fff2d8', emissive: '#ffe2b0', emissiveIntensity: 4 }), side * 0.5, 0.64, -2.1);
  }

  // Rear end
  add(block(1.5, 0.25, 0.04), trim, 0, 0.765, 2.055);
  add(block(1.62, 0.3, 0.2, 0.05), trim, 0, 0.37, 2.06);
  add(block(1.34, 0.035, 0.24, 0.015), trim, 0, 1.075, 1.93).rotation.x = -0.12;
  for (const x of [-0.5, 0.5]) add(block(0.05, 0.1, 0.12, 0.01), trim, x, 1.02, 1.93);
  add(new CylinderGeometry(0.028, 0.028, 0.1, 12).rotateX(Math.PI / 2), trim, 0.52, 0.29, 2.08);
  add(block(1.6, 0.18, 0.18, 0.05), trim, 0, 0.42, -2.06);
  add(new BoxGeometry(1.1, 0.42, 3.7), trim, 0, 0.42, 0); // hides daylight through the arches

  const plateTexture = canvasTexture(256, 72, (c) => {
    c.fillStyle = '#f4f1e6';
    c.fillRect(0, 0, 256, 72);
    c.strokeStyle = '#1b1b1b';
    c.lineWidth = 4;
    c.strokeRect(5, 5, 246, 62);
    c.fillStyle = '#1b1b1b';
    c.font = '700 48px system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('KB 2026', 128, 39);
  });
  plateTexture.anisotropy = 8;
  const plate = new MeshStandardMaterial({ map: plateTexture, emissive: '#ffffff', emissiveMap: plateTexture, emissiveIntensity: 0.25, roughness: 0.5 });
  add(new PlaneGeometry(0.46, 0.13), plate, 0, 0.765, 2.079);

  // Wheels: tyre, rim and five spokes
  const wheels: Group[] = [];
  const steering: Group[] = [];
  for (const z of [FRONT_AXLE, REAR_AXLE]) {
    for (const side of [1, -1]) {
      const hub = new Group();
      hub.position.set(side * 0.72, WHEEL_RADIUS, z);
      const wheel = new Group();
      hub.add(wheel);
      car.add(hub);
      add(new CylinderGeometry(WHEEL_RADIUS, WHEEL_RADIUS, 0.2, 32).rotateZ(Math.PI / 2), rubber, 0, 0, 0, wheel);
      add(new CylinderGeometry(0.215, 0.215, 0.206, 28, 1, true).rotateZ(Math.PI / 2), metal, 0, 0, 0, wheel);
      add(new CylinderGeometry(0.2, 0.2, 0.17, 24).rotateZ(Math.PI / 2), trim, 0, 0, 0, wheel);
      add(new CylinderGeometry(0.05, 0.05, 0.215, 12).rotateZ(Math.PI / 2), metal, 0, 0, 0, wheel);
      for (let i = 0; i < 5; i++) {
        const spoke = add(new BoxGeometry(0.02, 0.2, 0.05).translate(side * 0.092, 0.11, 0), metal, 0, 0, 0, wheel);
        spoke.rotation.x = (i / 5) * Math.PI * 2;
      }
      wheels.push(wheel);
      if (z === FRONT_AXLE) steering.push(hub);
    }
  }

  // Soft red halo around each tail light
  const glowTexture = canvasTexture(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.28)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  const glow = new SpriteMaterial({ map: glowTexture, color: '#ff2a14', blending: AdditiveBlending, depthWrite: false, fog: false, opacity: 0.3 });
  for (const x of [-0.56, 0.56]) {
    const halo = new Sprite(glow);
    halo.position.set(x, 0.765, 2.16);
    halo.scale.set(1.0, 0.8, 1);
    halo.renderOrder = 3;
    body.add(halo);
  }

  /** `bend` is how fast the car is turning, which makes it lean and steer */
  const update = (time: number, distance: number, bend: number) => {
    body.position.y = Math.sin(time * 7.3) * 0.006 + Math.sin(time * 2.1) * 0.01;
    body.rotation.x = Math.sin(time * 1.7) * 0.004;
    body.rotation.z = -bend * 0.6;
    for (const wheel of wheels) wheel.rotation.x = -distance / WHEEL_RADIUS;
    for (const hub of steering) hub.rotation.y = bend * 2.5;
  };

  const dispose = () => {
    car.traverse((o) => {
      if (o instanceof Mesh || o instanceof Sprite) {
        o.geometry.dispose();
        (o.material as Material).dispose();
      }
    });
    plateTexture.dispose();
    glowTexture.dispose();
  };
  return { group: car, update, dispose };
};
