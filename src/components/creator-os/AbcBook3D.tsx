"use client";

import { useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

import styles from "./CreatorOSLanding.module.css";

const BOOK_MODEL = "/creator-os/abc/book.glb";
const FRONT_COVER = "/creator-os/abc/gratitud3-front-cover.webp";
const BACK_COVER = "/creator-os/abc/gratitud3-back-cover.webp";

class AbcBookErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Unable to load ${src}`));
    image.src = src;
  });
}

function createCoverTexture(front: HTMLImageElement, back: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const context = canvas.getContext("2d");
  if (!context) return null;

  context.save();
  context.translate(512, 512);
  context.rotate(Math.PI);
  context.scale(-1, 1);
  context.drawImage(front, -512, -512, 1024, 1024);
  context.restore();

  context.save();
  context.translate(1536, 512);
  context.rotate(Math.PI);
  context.drawImage(back, -512, -512, 1024, 1024);
  context.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  texture.needsUpdate = true;
  return texture;
}

function useCoverTexture() {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let active = true;
    let coverTexture: THREE.CanvasTexture | null = null;

    Promise.all([loadImage(FRONT_COVER), loadImage(BACK_COVER)])
      .then(([front, back]) => {
        if (!active) return;
        coverTexture = createCoverTexture(front, back);
        setTexture(coverTexture);
      })
      .catch(() => {
        if (active) setTexture(null);
      });

    return () => {
      active = false;
      coverTexture?.dispose();
    };
  }, []);

  return texture;
}

function remapBookUvs(geometry: THREE.BufferGeometry) {
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  if (!position || !normal) return;

  const remapped = new Float32Array(position.count * 2);
  const box = new THREE.Box3().setFromBufferAttribute(position);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  for (let index = 0; index < position.count; index += 1) {
    const normalZ = normal.getZ(index);
    const positionZ = position.getZ(index);
    const isFrontCover = normalZ > 0.5 || (Math.abs(normalZ) > 0.3 && positionZ > center.z);
    const x = THREE.MathUtils.clamp((position.getX(index) - box.min.x) / size.x, 0, 1);
    const y = THREE.MathUtils.clamp((position.getY(index) - box.min.y) / size.y, 0, 1);
    remapped[index * 2] = isFrontCover ? x * 0.5 : 0.5 + x * 0.5;
    remapped[index * 2 + 1] = y;
  }

  geometry.setAttribute("uv", new THREE.BufferAttribute(remapped, 2));
}

function BookModel({ animated, texture }: { animated: boolean; texture: THREE.CanvasTexture }) {
  const { scene } = useGLTF(BOOK_MODEL);
  const groupRef = useRef<THREE.Group>(null);

  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry = mesh.geometry.clone();
      remapBookUvs(mesh.geometry);
      mesh.material = new THREE.MeshStandardMaterial({
        map: texture,
        metalness: 0.02,
        roughness: 0.62,
        side: THREE.DoubleSide,
      });
    });
    return clone;
  }, [scene, texture]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group || !animated) return;

    const time = state.clock.elapsedTime;
    const targetX = 1.6 + Math.sin(time * 0.52) * 0.018 + state.pointer.y * -0.025;
    const targetY = Math.sin(time * 0.38) * 0.025 + state.pointer.x * 0.035;
    const targetZ = 0.3 + Math.sin(time * 0.31) * 0.012;
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetX, 4, delta);
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetY, 4, delta);
    group.rotation.z = THREE.MathUtils.damp(group.rotation.z, targetZ, 4, delta);
    group.position.y = Math.sin(time * 0.72) * 0.055;
  });

  return (
    <group ref={groupRef} rotation={[1.6, 0, 0.3]}>
      <primitive object={model} scale={5} />
    </group>
  );
}

function CameraLookAtOrigin() {
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera]);

  return null;
}

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function StaticBook() {
  return (
    <div className={styles.abcStaticBook}>
      <img alt="ABC Volume 8 cover" src={FRONT_COVER} />
    </div>
  );
}

export default function AbcBook3D({ animated = true }: { animated?: boolean }) {
  const texture = useCoverTexture();
  const [canRender, setCanRender] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    setCanRender(webglAvailable());
    const media = window.matchMedia("(max-width: 680px)");
    const syncCompact = () => setCompact(media.matches);
    syncCompact();
    media.addEventListener("change", syncCompact);
    return () => media.removeEventListener("change", syncCompact);
  }, []);

  const render3D = canRender && texture && !compact;

  return (
    <div aria-hidden="true" className={styles.abcBookStage}>
      {!render3D ? <StaticBook /> : null}
      {render3D ? (
        <AbcBookErrorBoundary fallback={<StaticBook />}>
          <Canvas
            camera={{ fov: 35, position: [-4.2, -2.9, 0.4] }}
            className={styles.abcBookCanvas}
            dpr={[1, 1.6]}
            frameloop={animated ? "always" : "demand"}
            gl={{ alpha: true, antialias: true }}
          >
            <CameraLookAtOrigin />
            <ambientLight intensity={0.6} />
            <directionalLight intensity={0.55} position={[5, 5, 5]} />
            <directionalLight intensity={0.24} position={[-3, -2, 4]} />
            <pointLight color="#d8b765" intensity={0.08} position={[1.8, 2.2, 2.8]} />
            <Suspense fallback={null}>
              <BookModel animated={animated} texture={texture} />
            </Suspense>
          </Canvas>
        </AbcBookErrorBoundary>
      ) : null}
    </div>
  );
}

useGLTF.preload(BOOK_MODEL);
