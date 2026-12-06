"use client";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  DataTexture,
  RGBAFormat,
  SpriteMaterial,
  DoubleSide,
  MeshStandardMaterial,
  Object3D,
  PointLight,
  SpotLight,
} from "three";
import type { SequenceState } from "@/lib/choreography";

/** Pointer hover is temporary; tap/click and the HTML button pin the light. */
export default function DeskLamp({
  on,
  onToggle,
  reduced,
  sequence,
}: {
  on: boolean;
  onToggle: () => void;
  reduced: boolean;
  sequence: MutableRefObject<SequenceState>;
}) {
  const [hovered, setHovered] = useState(false);
  const bulb = useRef<MeshStandardMaterial>(null),
    spill = useRef<PointLight>(null),
    beam = useRef<SpotLight>(null),
    halo = useRef<SpriteMaterial>(null);
  const brightness = useRef(0);
  const glow = useMemo(() => {
    const size = 64,
      pixels = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const offset = (y * size + x) * 4;
        const radius = Math.hypot((x - 31.5) / 31.5, (y - 31.5) / 31.5);
        pixels[offset] = 255;
        pixels[offset + 1] = 203;
        pixels[offset + 2] = 133;
        pixels[offset + 3] = Math.round(
          Math.pow(Math.max(0, 1 - radius), 2.5) * 255,
        );
      }
    const texture = new DataTexture(pixels, size, size, RGBAFormat);
    texture.needsUpdate = true;
    return texture;
  }, []);
  useEffect(() => () => glow.dispose(), [glow]);
  const target = useMemo(() => {
    const object = new Object3D();
    object.position.set(-0.9, -0.04, 0.85);
    return object;
  }, []);
  const { invalidate } = useThree();
  const lit = on || hovered;
  useEffect(() => {
    invalidate();
  }, [lit, invalidate]);
  useFrame((_, delta) => {
    if (!sequence.current.visible) return;
    const goal = lit ? 1 : 0;
    brightness.current = reduced
      ? goal
      : brightness.current +
        (goal - brightness.current) *
          (1 - Math.exp(-Math.min(delta, 0.05) * 14));
    const value = brightness.current;
    if (bulb.current) bulb.current.emissiveIntensity = 0.08 + value * 3.5;
    if (halo.current) halo.current.opacity = value * 0.65;
    if (spill.current) spill.current.intensity = value * 3;
    if (beam.current) beam.current.intensity = value * 15;
    if (Math.abs(goal - value) > 0.002) invalidate();
  });
  return (
    <group
      position={[2.35, 0.78, -0.7]}
      onPointerOver={(event) => {
        event.stopPropagation();
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation();
        if (event.delta < 5) onToggle();
      }}
    >
      <primitive object={target} />
      <mesh castShadow>
        <cylinderGeometry args={[0.35, 0.38, 0.07, 32]} />
        <meshStandardMaterial color="#4d4336" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 1.6, 16]} />
        <meshStandardMaterial color="#65523b" roughness={0.6} />
      </mesh>
      <group position={[-0.3, 1.6, 0]} rotation={[-0.25, 0, 0.5]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.12, 0.38, 0.4, 32, 1, true]} />
          <meshStandardMaterial
            color="#594936"
            side={DoubleSide}
            roughness={0.55}
          />
        </mesh>
        <mesh position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.38, 0.018, 8, 40]} />
          <meshStandardMaterial
            color="#ad8c57"
            metalness={0.4}
            roughness={0.45}
          />
        </mesh>
        <mesh position={[0, -0.035, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.13, 16]} />
          <meshStandardMaterial
            color="#77736a"
            metalness={0.6}
            roughness={0.4}
          />
        </mesh>
        <mesh position={[0, -0.22, 0]} scale={[1, 1.2, 1]}>
          <sphereGeometry args={[0.145, 24, 24]} />
          <meshStandardMaterial
            ref={bulb}
            color="#fff0d0"
            emissive="#ffc578"
            emissiveIntensity={0.08}
            roughness={0.24}
          />
        </mesh>
        <sprite
          position={[0, -0.26, 0]}
          scale={[0.85, 0.85, 1]}
          raycast={() => {}}
        >
          <spriteMaterial
            ref={halo}
            map={glow}
            transparent
            opacity={0}
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </sprite>
        <pointLight
          ref={spill}
          position={[0, -0.29, 0]}
          color="#ffd49a"
          intensity={0}
          distance={3}
          decay={2}
        />
        <spotLight
          ref={beam}
          position={[0, -0.3, 0]}
          target={target}
          color="#ffdbac"
          intensity={0}
          distance={5}
          angle={0.72}
          penumbra={0.8}
          decay={2}
        />
      </group>
    </group>
  );
}
