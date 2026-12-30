"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { Planet } from "./planet";

function World({ animate }: { animate: boolean }) {
  // On narrow screens, shrink the planet so its sides stay in view.
  const aspect = useThree((state) => state.size.width / state.size.height);
  const scale = Math.min(1, aspect * 1.1);

  return (
    <group scale={scale} rotation={[0.55, 0, 0]}>
      <Planet animate={animate} />
    </group>
  );
}

export default function WorldScene() {
  const reduceMotion = useReducedMotion();

  return (
    <Canvas
      flat
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 25], fov: 36, near: 1, far: 60 }}
      role="img"
      aria-label="A bright cartoon planet with trees, flowers, water and clouds, slowly turning"
    >
      <hemisphereLight args={["#e8f7ff", "#b5e8c0", 2.3]} />
      <directionalLight
        position={[7, 11, 11]}
        intensity={2.4}
        color="#fff1d6"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={5}
        shadow-camera-far={30}
        shadow-normalBias={0.04}
      />
      <World animate={!reduceMotion} />
    </Canvas>
  );
}
