"use client";

import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Html, useGLTF } from "@react-three/drei";
import * as THREE from "three";

import styles from "./portfolio.module.css";

const MODEL_PATH = "/portfolio/models/iphone-18-pro-max.glb";
const SCREEN_WIDTH_PX = 390;
const SCREEN_HEIGHT_PX = 844;
const SCREEN_WIDTH_WORLD = 0.0729;
const SCREEN_HEIGHT_WORLD = 0.1583;
const HTML_WORLD_WIDTH_AT_DEFAULT_FACTOR = SCREEN_WIDTH_PX * 0.025;
const SCREEN_SCALE = SCREEN_WIDTH_WORLD / HTML_WORLD_WIDTH_AT_DEFAULT_FACTOR;

function hideBundledLockScreen(scene: THREE.Group) {
  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      if (material?.name === "OLED") {
        material.visible = false;
      }
    }
  });
}

function IphoneModel({ children }: { children: ReactNode }) {
  const { scene } = useGLTF(MODEL_PATH, false, true);
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    hideBundledLockScreen(scene);
  }, [scene]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const targetY = Math.PI + state.pointer.x * 0.085;
    const targetX = state.pointer.y * -0.035;
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetY, 4.5, delta);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetX, 4.5, delta);
  });

  return (
    <group ref={groupRef} rotation={[0, Math.PI, 0]} position={[0, -6.7, 0]}>
      <group scale={[1000, 1000, 1000]}>
        <primitive object={scene} />
        <Html
          center
          className={styles.phoneHtml}
          distanceFactor={10}
          pointerEvents="auto"
          position={[0, 0.004, -0.00355]}
          rotation={[0, Math.PI, 0]}
          scale={SCREEN_SCALE}
          transform
          zIndexRange={[40, 0]}
        >
          <div
            className={styles.phoneScreenSurface}
            style={{ width: SCREEN_WIDTH_PX, height: SCREEN_HEIGHT_PX }}
            data-screen-height={SCREEN_HEIGHT_WORLD}
          >
            {children}
          </div>
        </Html>
      </group>
    </group>
  );
}

export default function Iphone3D({ children }: { children: ReactNode }) {
  return (
    <div className={styles.iphone3dStage}>
      <Canvas
        camera={{ fov: 32, near: 1, far: 2000, position: [0, 0, 310] }}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.4} />
        <directionalLight intensity={2.5} position={[350, 500, 800]} />
        <directionalLight intensity={1.15} position={[-450, -200, 350]} />
        <pointLight color="#8cc8ff" intensity={1.5} position={[200, 350, 450]} />
        <Suspense fallback={null}>
          <IphoneModel>{children}</IphoneModel>
        </Suspense>
        <ContactShadows blur={2.8} far={90} opacity={0.38} position={[0, -93, 0]} scale={280} />
      </Canvas>
    </div>
  );
}
