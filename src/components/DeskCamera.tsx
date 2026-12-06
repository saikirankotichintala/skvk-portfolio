"use client";
import { useEffect, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Group, MeshStandardMaterial, PointLight } from "three";
import { cameraFlash, canTakePhoto, CAMERA_FLASH_MS } from "@/lib/deskMotion";
import type { SequenceState } from "@/lib/choreography";
export default function DeskCamera({
  shot,
  reduced,
  sequence,
}: {
  shot: number;
  reduced: boolean;
  sequence: MutableRefObject<SequenceState>;
}) {
  const last = useRef(-Infinity),
    root = useRef<Group>(null),
    panel = useRef<MeshStandardMaterial>(null),
    light = useRef<PointLight>(null);
  const { invalidate } = useThree();
  function trigger() {
    const now = performance.now();
    if (!canTakePhoto(now, last.current)) return;
    last.current = now;
    invalidate();
  }
  const previous = useRef(shot);
  useEffect(() => {
    if (previous.current !== shot) {
      previous.current = shot;
      const now = performance.now();
      if (canTakePhoto(now, last.current)) {
        last.current = now;
        invalidate();
      }
    }
  }, [shot, invalidate]);
  useFrame(() => {
    if (!sequence.current.visible) return;
    const elapsed = performance.now() - last.current,
      value = cameraFlash(elapsed, reduced);
    if (panel.current) panel.current.emissiveIntensity = 0.05 + value * 4;
    if (light.current) light.current.intensity = value * 3;
    if (root.current) root.current.rotation.x = reduced ? 0 : -value * 0.035;
    if (elapsed < CAMERA_FLASH_MS) invalidate();
  });
  return (
    <group
      ref={root}
      position={[2, 0.88, 0.95]}
      onPointerOver={(event) => {
        event.stopPropagation();
        if (event.pointerType === "mouse") trigger();
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (event.delta < 5) trigger();
      }}
    >
      <mesh castShadow>
        <boxGeometry args={[0.75, 0.48, 0.32]} />
        <meshStandardMaterial color="#292a2c" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.25, 32]} />
        <meshStandardMaterial color="#171a1d" metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.38]}>
        <circleGeometry args={[0.15, 32]} />
        <meshStandardMaterial
          color="#253b42"
          metalness={0.45}
          roughness={0.17}
        />
      </mesh>
      <mesh position={[0.12, 0.28, 0]}>
        <boxGeometry args={[0.32, 0.12, 0.25]} />
        <meshStandardMaterial color="#292a2c" />
      </mesh>
      <mesh position={[0.12, 0.28, 0.132]}>
        <boxGeometry args={[0.25, 0.075, 0.018]} />
        <meshStandardMaterial
          ref={panel}
          color="#e9e2ce"
          emissive="#fff0d1"
          emissiveIntensity={0.05}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        ref={light}
        position={[0.12, 0.28, 0.23]}
        intensity={0}
        color="#fff0d1"
        distance={2.5}
        decay={2}
      />
    </group>
  );
}
