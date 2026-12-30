import * as THREE from "three";
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";

export const PLANET_RADIUS = 5;

/** Height of the flat walking path above sea level. It circles the planet at z = 0. */
export const PATH_HEIGHT = 0.14;

const PALETTE = {
  seabed: new THREE.Color("#2aa9c9"),
  sand: new THREE.Color("#ffe29a"),
  grass: new THREE.Color("#7ed957"),
  meadow: new THREE.Color("#55c456"),
  rock: new THREE.Color("#b69c86"),
  snow: new THREE.Color("#ffffff"),
};

/** Seeded random numbers, so the planet looks the same on every visit. */
export function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const noise = new SimplexNoise({ random: createRandom(18) });

/** Terrain height relative to sea level, for a unit direction from the planet's center. */
export function getElevation(direction: THREE.Vector3) {
  const { x, y, z } = direction;
  const continents = noise.noise3d(x * 1.5, y * 1.5, z * 1.5);
  const detail = noise.noise3d(x * 4, y * 4, z * 4);
  const land = continents * 0.32 + detail * 0.08 + 0.08;
  const mountains = Math.max(0, continents - 0.45) * 1.9;

  // Flatten the ground beside the path so the character never walks into a hill or the sea.
  const distanceFromPath = THREE.MathUtils.smoothstep(Math.abs(z), 0.1, 0.32);
  return THREE.MathUtils.lerp(PATH_HEIGHT, land + mountains, distanceFromPath);
}

function getGroundColor(elevation: number) {
  if (elevation < -0.02) return PALETTE.seabed;
  if (elevation < 0.06) return PALETTE.sand;
  if (elevation < 0.24) return PALETTE.grass;
  if (elevation < 0.55) return PALETTE.meadow;
  if (elevation < 0.8) return PALETTE.rock;
  return PALETTE.snow;
}

export function createPlanetGeometry() {
  const geometry = new THREE.IcosahedronGeometry(1, 28);
  const position = geometry.getAttribute("position");
  const colors = new Float32Array(position.count * 3);
  const vertex = new THREE.Vector3();

  // Every three vertices form one face, and each face gets a single flat color.
  for (let face = 0; face < position.count; face += 3) {
    let elevationSum = 0;
    for (let i = face; i < face + 3; i++) {
      vertex.fromBufferAttribute(position, i).normalize();
      const elevation = getElevation(vertex);
      elevationSum += elevation;
      vertex.multiplyScalar(PLANET_RADIUS + elevation);
      position.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    const color = getGroundColor(elevationSum / 3);
    for (let i = face; i < face + 3; i++) color.toArray(colors, i * 3);
  }

  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

type ScatterOptions = {
  count: number;
  seed: number;
  /** Allowed ground height range, relative to sea level. */
  elevation: [min: number, max: number];
  /** Smallest distance between two items, in world units. */
  spacing: number;
  scale: [min: number, max: number];
};

const UP = new THREE.Vector3(0, 1, 0);

/** Picks random spots on the ground and returns transforms that stand upright there. */
export function scatterOnPlanet({
  count,
  seed,
  elevation: [minElevation, maxElevation],
  spacing,
  scale: [minScale, maxScale],
}: ScatterOptions) {
  const random = createRandom(seed);
  const directions: THREE.Vector3[] = [];
  const matrices: THREE.Matrix4[] = [];

  for (let attempt = 0; attempt < count * 40 && matrices.length < count; attempt++) {
    const z = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const ring = Math.sqrt(1 - z * z);
    const direction = new THREE.Vector3(ring * Math.cos(angle), ring * Math.sin(angle), z);

    if (Math.abs(z) < 0.13) continue; // Keep the path clear.
    const elevation = getElevation(direction);
    if (elevation < minElevation || elevation > maxElevation) continue;
    if (directions.some((other) => other.distanceTo(direction) * PLANET_RADIUS < spacing)) continue;

    const rotation = new THREE.Quaternion()
      .setFromUnitVectors(UP, direction)
      .multiply(new THREE.Quaternion().setFromAxisAngle(UP, random() * Math.PI * 2));
    const size = THREE.MathUtils.lerp(minScale, maxScale, random());

    directions.push(direction);
    matrices.push(
      new THREE.Matrix4().compose(
        direction.clone().multiplyScalar(PLANET_RADIUS + elevation - 0.03),
        rotation,
        new THREE.Vector3(size, size, size)
      )
    );
  }

  return matrices;
}

export function createCloudMatrices(count: number, seed: number) {
  const random = createRandom(seed);
  return Array.from({ length: count }, (_, index) => {
    // Spread clouds evenly around the planet, then nudge each one.
    const angle = ((index + random() * 0.5) / count) * Math.PI * 2;
    const z = random() * 1.3 - 0.65;
    const ring = Math.sqrt(1 - z * z);
    const direction = new THREE.Vector3(ring * Math.cos(angle), ring * Math.sin(angle), z);
    const size = 0.7 + random() * 0.6;
    return new THREE.Matrix4().compose(
      direction.clone().multiplyScalar(PLANET_RADIUS + 1.35 + random() * 0.4),
      new THREE.Quaternion().setFromUnitVectors(UP, direction),
      new THREE.Vector3(size, size, size)
    );
  });
}
