"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, RoundedBox } from "@react-three/drei";
import { useEffect, useRef } from "react";
import { Group } from "three";
import { batches } from "@/lib/inventory";

type Props = {
  stock: number[];
  selected: number;
  sale: number;
  sold: number;
  reduced: boolean;
  onSelect: (index: number) => void;
  onReady: () => void;
};
function Carton({
  index,
  stock,
  selected,
  sale,
  sold,
  reduced,
  onSelect,
}: Omit<Props, "onReady"> & { index: number }) {
  const group = useRef<Group>(null);
  const { invalidate } = useThree();
  const started = useRef(0);
  useEffect(() => {
    started.current = performance.now();
    invalidate();
  }, [sale, selected, stock, invalidate]);
  useFrame(() => {
    if (!group.current) return;
    const elapsed = performance.now() - started.current;
    const pulse =
      !reduced && sold === index && elapsed < 850
        ? Math.sin((elapsed / 850) * Math.PI) * 0.42
        : 0;
    const target = (selected === index ? 0.23 : 0) + pulse;
    group.current.position.z +=
      (target - group.current.position.z) * (reduced ? 1 : 0.18);
    if (
      (!reduced && elapsed < 900) ||
      Math.abs(group.current.position.z - target) > 0.001
    )
      invalidate();
  });
  const height = [1.55, 1.72, 1.4][index];
  return (
    <group ref={group} position={[(index - 1) * 1.08, -0.72 + height / 2, 0]}>
      <RoundedBox
        args={[0.81, height, 0.64]}
        radius={0.025}
        smoothness={3}
        castShadow
        receiveShadow
        onClick={(event) => {
          event.stopPropagation();
          onSelect(index);
        }}
      >
        <meshStandardMaterial
          color={stock[index] === 0 ? "#b9bdc2" : "#f7f7f5"}
          roughness={0.86}
        />
      </RoundedBox>
      <mesh position={[0, height / 2 - 0.06, 0]}>
        <boxGeometry args={[0.78, 0.008, 0.61]} />
        <meshStandardMaterial color="#c6c9cc" />
      </mesh>
      <Html
        transform
        position={[0, 0, 0.326]}
        distanceFactor={3.2}
        style={{ pointerEvents: "none" }}
      >
        <div className={`scene-label ${stock[index] === 0 ? "depleted" : ""}`}>
          <span>INVENTORY / 00{index + 1}</span>
          <b>{batches[index].id}</b>
          <small>
            {stock[index]} {stock[index] === 1 ? "UNIT" : "UNITS"}
          </small>
          <em className={index === 2 ? "expired" : ""}>
            {index === 2
              ? "EXPIRED"
              : stock[index] === 0
                ? "DEPLETED"
                : "BATCH VERIFIED"}
          </em>
        </div>
      </Html>
    </group>
  );
}
function Scene(props: Props) {
  const { onReady } = props;
  useEffect(() => {
    onReady();
  }, [onReady]);
  return (
    <>
      <ambientLight intensity={1.8} />
      <directionalLight
        position={[-3, 6, 5]}
        intensity={3.3}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.04}
      />
      <group position={[0, 0.12, 0]}>
        <RoundedBox
          args={[3.65, 2.5, 0.1]}
          position={[0, 0.26, -0.43]}
          radius={0.03}
        >
          <meshStandardMaterial
            color="#858b92"
            roughness={0.42}
            metalness={0.6}
          />
        </RoundedBox>
        {[-1.8, 1.8].map((x) => (
          <RoundedBox
            key={x}
            args={[0.1, 2.7, 1.12]}
            position={[x, 0.15, -0.01]}
            radius={0.025}
            castShadow
          >
            <meshStandardMaterial
              color="#b8bec5"
              roughness={0.38}
              metalness={0.65}
            />
          </RoundedBox>
        ))}
        {[-0.86, 1.49].map((y) => (
          <RoundedBox
            key={y}
            args={[3.72, 0.12, 1.15]}
            position={[0, y, 0]}
            radius={0.025}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color="#b8bec5"
              metalness={0.65}
              roughness={0.38}
            />
          </RoundedBox>
        ))}
        {[-1.68, 1.68].map((x) => (
          <mesh key={x} position={[x, -1.03, -0.04]} castShadow>
            <boxGeometry args={[0.12, 0.35, 0.85]} />
            <meshStandardMaterial color="#777e87" />
          </mesh>
        ))}
        {batches.map((batch, index) => (
          <Carton key={batch.id} {...props} index={index} />
        ))}
      </group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.12, 0]}
        receiveShadow
      >
        <planeGeometry args={[200, 200]} />
        <shadowMaterial transparent opacity={0.15} />
      </mesh>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        minAzimuthAngle={-0.65}
        maxAzimuthAngle={0.65}
        minPolarAngle={1.07}
        maxPolarAngle={1.55}
        enableDamping={!props.reduced}
        dampingFactor={0.12}
        target={[0, 0.1, 0]}
      />
    </>
  );
}
export default function ShelfScene(props: Props) {
  return (
    <Canvas
      style={{ width: "100%", height: "100%" }}
      shadows
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [3.5, 2.3, 7.4], fov: 35 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.domElement.setAttribute(
          "aria-label",
          "Interactive three-dimensional inventory shelf. Drag horizontally to rotate. Use the batch buttons below to select cartons.",
        );
        gl.domElement.setAttribute("role", "img");
      }}
    >
      <Scene {...props} />
    </Canvas>
  );
}
