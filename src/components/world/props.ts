import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Part = {
  geometry: THREE.BufferGeometry;
  color: string;
  position?: [x: number, y: number, z: number];
  scale?: [x: number, y: number, z: number];
};

/** Joins colored shapes into one geometry, so each kind of prop costs a single draw call. */
function buildProp(parts: Part[]) {
  const pieces = parts.map(({ geometry, color, position = [0, 0, 0], scale = [1, 1, 1] }) => {
    const piece = geometry.index ? geometry.toNonIndexed() : geometry;
    piece.scale(...scale).translate(...position);
    const { r, g, b } = new THREE.Color(color);
    const colors = new Float32Array(piece.getAttribute("position").count * 3);
    for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i);
    piece.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return piece;
  });
  const merged = mergeGeometries(pieces);
  if (!merged) throw new Error("World prop parts have mismatched attributes");
  return merged;
}

const blob = (radius: number, detail = 1) => new THREE.IcosahedronGeometry(radius, detail);

export function createPineGeometry() {
  return buildProp([
    { geometry: new THREE.CylinderGeometry(0.05, 0.07, 0.25, 6), color: "#9a6240", position: [0, 0.12, 0] },
    { geometry: new THREE.ConeGeometry(0.3, 0.42, 7), color: "#1f9d6b", position: [0, 0.4, 0] },
    { geometry: new THREE.ConeGeometry(0.23, 0.36, 7), color: "#2bb57a", position: [0, 0.63, 0] },
    { geometry: new THREE.ConeGeometry(0.15, 0.3, 7), color: "#46cc8c", position: [0, 0.84, 0] },
  ]);
}

export function createRoundTreeGeometry(leaves: string, highlight: string) {
  return buildProp([
    { geometry: new THREE.CylinderGeometry(0.045, 0.07, 0.42, 6), color: "#a56b46", position: [0, 0.2, 0] },
    { geometry: blob(0.27), color: leaves, position: [0, 0.56, 0] },
    { geometry: blob(0.18), color: highlight, position: [0.17, 0.68, 0.06] },
    { geometry: blob(0.17), color: highlight, position: [-0.15, 0.7, -0.05] },
  ]);
}

export function createRockGeometry() {
  return buildProp([
    { geometry: blob(0.16, 0), color: "#b9b4c4", position: [0, 0.07, 0], scale: [1.2, 0.8, 1] },
    { geometry: blob(0.09, 0), color: "#d3cfdb", position: [0.17, 0.04, 0.06] },
  ]);
}

export function createFlowerGeometry(petals: string) {
  return buildProp([
    { geometry: new THREE.CylinderGeometry(0.012, 0.012, 0.16, 4), color: "#3aa655", position: [0, 0.08, 0] },
    { geometry: blob(0.07, 0), color: petals, position: [0, 0.18, 0], scale: [1, 0.55, 1] },
    { geometry: blob(0.03, 0), color: "#ffd84d", position: [0, 0.22, 0] },
  ]);
}

export function createCloudGeometry() {
  return buildProp([
    { geometry: blob(0.36), color: "#ffffff", scale: [1.1, 0.8, 1] },
    { geometry: blob(0.27), color: "#ffffff", position: [0.38, -0.05, 0.04], scale: [1.1, 0.8, 1] },
    { geometry: blob(0.25), color: "#ffffff", position: [-0.37, -0.06, 0], scale: [1.1, 0.8, 1] },
    { geometry: blob(0.22), color: "#ffffff", position: [0.1, 0.02, 0.27], scale: [1.1, 0.8, 1] },
  ]);
}
