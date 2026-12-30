"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createCloudGeometry,
  createFlowerGeometry,
  createPineGeometry,
  createRockGeometry,
  createRoundTreeGeometry,
} from "./props";
import {
  PATH_HEIGHT,
  PLANET_RADIUS,
  createCloudMatrices,
  createPlanetGeometry,
  scatterOnPlanet,
} from "./terrain";

const SPIN_SPEED = 0.07; // Radians per second.
const CLOUD_SPEED = 0.025;

function createScenery() {
  return [
    {
      name: "pines",
      geometry: createPineGeometry(),
      matrices: scatterOnPlanet({ count: 75, seed: 1, elevation: [0.18, 0.6], spacing: 0.5, scale: [0.75, 1.25] }),
    },
    {
      name: "green trees",
      geometry: createRoundTreeGeometry("#3fb950", "#6fd66b"),
      matrices: scatterOnPlanet({ count: 40, seed: 2, elevation: [0.09, 0.4], spacing: 0.75, scale: [0.75, 1.2] }),
    },
    {
      name: "blossom trees",
      geometry: createRoundTreeGeometry("#ff8fb8", "#ffb8d2"),
      matrices: scatterOnPlanet({ count: 22, seed: 3, elevation: [0.09, 0.4], spacing: 1, scale: [0.75, 1.15] }),
    },
    {
      name: "rocks",
      geometry: createRockGeometry(),
      matrices: scatterOnPlanet({ count: 35, seed: 4, elevation: [0.02, 0.7], spacing: 0.7, scale: [0.6, 1.3] }),
    },
    {
      name: "red flowers",
      geometry: createFlowerGeometry("#ff5d5d"),
      matrices: scatterOnPlanet({ count: 60, seed: 5, elevation: [0.08, 0.3], spacing: 0.25, scale: [0.8, 1.3] }),
    },
    {
      name: "purple flowers",
      geometry: createFlowerGeometry("#a77bff"),
      matrices: scatterOnPlanet({ count: 60, seed: 6, elevation: [0.08, 0.3], spacing: 0.25, scale: [0.8, 1.3] }),
    },
  ];
}

function Instances({
  geometry,
  matrices,
  castShadow = true,
}: {
  geometry: THREE.BufferGeometry;
  matrices: THREE.Matrix4[];
  castShadow?: boolean;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const instances = mesh.current;
    if (!instances) return;
    matrices.forEach((matrix, index) => instances.setMatrixAt(index, matrix));
    instances.instanceMatrix.needsUpdate = true;
    instances.computeBoundingSphere();
  }, [matrices]);

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, undefined, matrices.length]}
      castShadow={castShadow}
      receiveShadow
    >
      <meshStandardMaterial vertexColors flatShading roughness={0.9} />
    </instancedMesh>
  );
}

export function Planet({ animate }: { animate: boolean }) {
  const planet = useRef<THREE.Group>(null);
  const clouds = useRef<THREE.Group>(null);

  const ground = useMemo(() => createPlanetGeometry(), []);
  const scenery = useMemo(() => createScenery(), []);
  const cloudGeometry = useMemo(() => createCloudGeometry(), []);
  const cloudMatrices = useMemo(() => createCloudMatrices(13, 7), []);

  useFrame((_, delta) => {
    if (!animate) return;
    // After a background tab wakes up, delta can be huge. Cap it to avoid a jump.
    const step = Math.min(delta, 0.1);
    if (planet.current) planet.current.rotation.z += step * SPIN_SPEED;
    if (clouds.current) clouds.current.rotation.z -= step * CLOUD_SPEED;
  });

  return (
    <>
      <group ref={planet}>
        <mesh geometry={ground} receiveShadow castShadow>
          <meshStandardMaterial vertexColors flatShading roughness={0.95} />
        </mesh>

        <mesh receiveShadow>
          <icosahedronGeometry args={[PLANET_RADIUS, 16]} />
          <meshStandardMaterial color="#38c6f4" flatShading roughness={0.35} transparent opacity={0.85} />
        </mesh>

        {/* The walking path: a thin band around the planet, just above the grass. */}
        <mesh rotation={[Math.PI / 2, 0, 0]} receiveShadow>
          <cylinderGeometry
            args={[PLANET_RADIUS + PATH_HEIGHT + 0.02, PLANET_RADIUS + PATH_HEIGHT + 0.02, 0.6, 160, 1, true]}
          />
          <meshStandardMaterial color="#ffd9a0" roughness={1} />
        </mesh>

        {scenery.map(({ name, geometry, matrices }) => (
          <Instances key={name} geometry={geometry} matrices={matrices} />
        ))}
      </group>

      <group ref={clouds}>
        <Instances geometry={cloudGeometry} matrices={cloudMatrices} />
      </group>
    </>
  );
}
