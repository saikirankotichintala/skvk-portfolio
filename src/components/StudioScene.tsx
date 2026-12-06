"use client";
import DeskCamera from "./DeskCamera";
import DeskLamp from "./DeskLamp";
import WebGLContextGuard from "./WebGLContextGuard";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import PortfolioGuideModel from "./PortfolioGuideModel";
import {
  Group,
  Mesh,
  MeshBasicMaterial,
  Vector3,
  PerspectiveCamera,
} from "three";
import type { MutableRefObject } from "react";
import {
  advancePose,
  resolveSequencePose,
  type SequenceState,
} from "@/lib/choreography";
import { Topic, GuideState } from "@/lib/guide";
type Props = {
  computerOn: boolean;
  onComputerToggle: () => void;
  cameraShot: number;
  lampOn: boolean;
  onLampToggle: () => void;
  phase: GuideState["phase"];
  topic: Topic | null;
  sequence: MutableRefObject<SequenceState>;
  registerInvalidate: (callback: () => void) => void;
  reduced: boolean;
  onGuide: () => void;
  onSelect: (topic: Topic) => void;
  onReady: () => void;
  onFailure: () => void;
};
function Block({
  position = [0, 0, 0],
  size,
  color,
  metal = 0,
  emissive = "#000000",
  children,
  ...events
}: {
  position?: [number, number, number];
  size: [number, number, number];
  color: string;
  metal?: number;
  emissive?: string;
  children?: React.ReactNode;
  onClick?: (e: { stopPropagation: () => void }) => void;
}) {
  return (
    <RoundedBox
      args={size}
      position={position}
      radius={0.045}
      smoothness={2}
      castShadow
      receiveShadow
      {...events}
    >
      <meshStandardMaterial
        color={color}
        roughness={metal ? 0.45 : 0.75}
        metalness={metal}
        emissive={emissive}
        emissiveIntensity={0.65}
      />
      {children}
    </RoundedBox>
  );
}
function DeskObject({
  children,
  position,
  rotation = [0, 0, 0],
  onActivate,
  reduced,
  tilt = false,
  onHoverChange,
  pinned = false,
}: {
  tilt?: boolean;
  pinned?: boolean;
  onHoverChange?: (hovered: boolean) => void;
  children: React.ReactNode;
  position: [number, number, number];
  rotation?: [number, number, number];
  onActivate: () => void;
  reduced: boolean;
}) {
  const root = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const { invalidate } = useThree();
  const start = useRef(0);
  useEffect(() => {
    start.current = performance.now();
    invalidate();
  }, [hovered, pinned, invalidate]);
  useFrame((_, delta) => {
    if (!root.current) return;
    const amount = reduced ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 14);
    const active = hovered || pinned;
    const scale = active ? (tilt ? 1.025 : 1.045) : 1;
    root.current.scale.lerp(new Vector3(scale, scale, scale), amount);
    root.current.position.y +=
      (position[1] +
        (active && !reduced ? 0.06 : 0) -
        root.current.position.y) *
      amount;
    root.current.rotation.x +=
      (rotation[0] +
        (active && tilt && !reduced ? -0.07 : 0) -
        root.current.rotation.x) *
      amount;
    root.current.rotation.y +=
      (rotation[1] +
        (active && tilt && !reduced ? 0.08 : 0) -
        root.current.rotation.y) *
      amount;
    if (!reduced && performance.now() - start.current < 650) invalidate();
  });
  return (
    <group
      ref={root}
      position={position}
      rotation={rotation}
      onPointerOver={(event) => {
        event.stopPropagation();
        if (event.pointerType === "mouse") {
          setHovered(true);
          onHoverChange?.(true);
        }
      }}
      onPointerOut={() => {
        setHovered(false);
        onHoverChange?.(false);
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (event.delta < 5) {
          onActivate();
        }
      }}
    >
      {children}
    </group>
  );
}
function World(props: Props) {
  const [computerHovered, setComputerHovered] = useState(false);
  const displayOn = props.computerOn || computerHovered;
  const { invalidate, camera, size } = useThree();
  useEffect(() => {
    if (camera instanceof PerspectiveCamera) {
      const fit = Math.max(1, 1.45 / (size.width / Math.max(size.height, 1)));
      camera.position.set(4.5 * fit, 0.35 + 3.15 * fit, 8.8 * fit);
      camera.fov = 33;
      camera.lookAt(0, 0.35, 0);
      camera.updateProjectionMatrix();
      invalidate();
    }
  }, [camera, size.width, size.height, invalidate]);
  const { registerInvalidate } = props;
  const ready = useRef(false),
    laptop = useRef<Group>(null),
    pass = useRef<Group>(null),
    carton = useRef<Group>(null),
    shadow = useRef<Mesh>(null),
    shelf = useRef<Group>(null);
  useEffect(() => {
    registerInvalidate(invalidate);
    invalidate();
  }, [registerInvalidate, invalidate]);
  useFrame((_, delta) => {
    const state = props.sequence.current;
    if (!state.visible) return;
    if (!ready.current) {
      ready.current = true;
      state.readyAt = performance.now();
      requestAnimationFrame(props.onReady);
    }
    const now = performance.now();
    const target = resolveSequencePose(state, now, props.reduced);
    const { pose, moving } = advancePose(
      state.renderedPose,
      target,
      delta,
      props.reduced || state.frozen,
    );
    state.renderedPose = pose;
    state.lastPose = { ...pose };
    if (moving) invalidate();
    if (laptop.current) laptop.current.position.x = pose.laptopX;
    if (pass.current) {
      pass.current.position.set(
        -1.7 + pose.pass * 2.05,
        0.77,
        0.1 + pose.pass * 0.97,
      );
      pass.current.visible = pose.pass > 0.001;
    }
    if (shelf.current)
      shelf.current.visible =
        state.mode === "pharmacy" ||
        (state.mode === "hero" && state.heroExit > 0.1);
    const since = now - state.saleAt;
    const salePulse =
      state.sale > 0 && since < 650 && !props.reduced
        ? Math.sin((Math.PI * since) / 650) * 0.34
        : 0;
    if (carton.current) carton.current.position.z = 0.95 + salePulse;
    if (shadow.current) {
      shadow.current.position.set(pose.x, 0.716, pose.z);
      (shadow.current.material as MeshBasicMaterial).opacity = pose.shadow;
    }
    if (state.sale > 0 && since < 650 && !props.reduced) invalidate();
  }, -1);
  return (
    <>
      <ambientLight intensity={1.8} color="#e5d1b9" />
      <directionalLight
        position={[-3, 7, 5]}
        intensity={3}
        color="#ffdec0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[2, 3, 0]} intensity={2} color="#ffb56a" />
      <group position={[0, -0.8, 0]}>
        <Block position={[0, 0.6, 0]} size={[6, 0.22, 3.1]} color="#553621" />
        <Block
          position={[0, 0.35, 1.45]}
          size={[5.9, 0.5, 0.12]}
          color="#493020"
        />
        <group ref={shelf}>
          <Block
            position={[0, 1.57, -0.42]}
            size={[1.65, 0.1, 0.7]}
            color="#434b3b"
          />
        </group>
        <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.4, 32]} />
          <meshBasicMaterial
            color="#1a140f"
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </mesh>
        {[-2.6, 2.6].flatMap((x) =>
          [-1.15, 1.15].map((z) => (
            <Block
              key={`${x}-${z}`}
              position={[x, -0.08, z]}
              size={[0.15, 1.25, 0.15]}
              color="#3b2c23"
            />
          )),
        )}
        <group>
          <PortfolioGuideModel
            phase={props.phase}
            topic={props.topic}
            onActivate={props.onGuide}
            reduced={props.reduced}
            sequence={props.sequence}
          />
        </group>
        <group ref={laptop} position={[-1.7, 0, 0]}>
          {" "}
          <DeskObject
            position={[0, 0.79, 0.1]}
            tilt
            pinned={props.computerOn}
            onHoverChange={setComputerHovered}
            rotation={[0, 0.15, 0]}
            reduced={props.reduced}
            onActivate={props.onComputerToggle}
          >
            <Block size={[1.65, 0.1, 1]} color="#777477" metal={0.3} />
            <group position={[0, 0.55, -0.43]} rotation={[-0.18, 0, 0]}>
              <Block size={[1.65, 1.08, 0.09]} color="#565458" />
              <Block
                position={[0, 0, 0.053]}
                size={[1.48, 0.9, 0.02]}
                color={displayOn ? "#244b45" : "#101417"}
                emissive={displayOn ? "#27584b" : "#000000"}
              />
              {displayOn &&
                [-0.4, 0, 0.4].map((x, i) => (
                  <Block
                    key={x}
                    position={[x, -0.03, 0.08]}
                    size={[0.28, 0.27, 0.02]}
                    color={["#dc8a4e", "#8eaca4", "#e8cba4"][i]}
                  />
                ))}
            </group>
            {[-0.22, 0, 0.22].map((z) => (
              <Block
                key={z}
                position={[0, 0.06, z]}
                size={[1.3, 0.01, 0.06]}
                color="#38373a"
              />
            ))}
          </DeskObject>
        </group>
        <group ref={carton} position={[0, 0, 0.95]}>
          {" "}
          <DeskObject
            position={[-2.35, 1.08, 0]}
            reduced={props.reduced}
            onActivate={() => props.onSelect("pharmacy")}
          >
            <Block size={[0.44, 0.72, 0.38]} color="#e5d9bd" />
            <Block
              position={[0, -0.13, 0.005]}
              size={[0.45, 0.13, 0.39]}
              color="#c77034"
            />
          </DeskObject>
        </group>
        <DeskObject
          position={[1.4, 0.8, -0.12]}
          reduced={props.reduced}
          onActivate={() => props.onSelect("artisan")}
        >
          <Block
            position={[0, 0.65, 0]}
            size={[0.06, 1.4, 0.06]}
            color="#996e3d"
          />
          <Block
            position={[-0.15, 1.34, 0]}
            size={[0.75, 0.06, 0.07]}
            color="#996e3d"
          />
          <mesh position={[-0.38, 1.08, 0]}>
            <torusGeometry args={[0.12, 0.018, 6, 20]} />
            <meshStandardMaterial color="#ccb276" />
          </mesh>
          <group rotation={[0, 0, -0.09]}>
            <Block
              position={[-0.38, 0.67, 0.02]}
              size={[0.42, 0.63, 0.04]}
              color="#ecdfbe"
            />
            <Block
              position={[-0.38, 0.67, 0.048]}
              size={[0.26, 0.26, 0.01]}
              color="#5b5446"
            />
          </group>
        </DeskObject>
        <DeskCamera
          shot={props.cameraShot}
          reduced={props.reduced}
          sequence={props.sequence}
        />
        <group ref={pass} position={[0.35, 0.77, 1.07]} rotation={[0, -0.2, 0]}>
          <Block size={[1.12, 0.025, 0.42]} color="#e9ddc3" />
          <Block
            position={[0.36, 0.02, 0]}
            size={[0.27, 0.01, 0.41]}
            color="#c36a32"
          />
        </group>
        <DeskLamp
          on={props.lampOn}
          onToggle={props.onLampToggle}
          reduced={props.reduced}
          sequence={props.sequence}
        />
      </group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.35, 0]}
        receiveShadow
      >
        <planeGeometry args={[100, 100]} />
        <shadowMaterial transparent opacity={0.3} />
      </mesh>
    </>
  );
}
export default function StudioScene(props: Props) {
  return (
    <Canvas
      style={{ width: "100%", height: "100%" }}
      shadows
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [4.5, 3.5, 8.8], fov: 33 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) => {
        gl.domElement.setAttribute(
          "aria-label",
          "Saikiran’s interactive 3D workbench. Use the object buttons below for keyboard access.",
        );
        gl.domElement.setAttribute("role", "img");
      }}
    >
      <WebGLContextGuard onFailure={props.onFailure} />
      <Suspense fallback={null}>
        <World {...props} />
      </Suspense>
    </Canvas>
  );
}
