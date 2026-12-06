"use client";
import WebGLContextGuard from "./WebGLContextGuard";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense, useEffect, useRef } from "react";
import PortfolioGuideModel from "./PortfolioGuideModel";
import type { GuideState, Topic } from "@/lib/guide";
type Props = {
  phase: GuideState["phase"];
  topic: Topic | null;
  reduced: boolean;
  onActivate: () => void;
  onReady: () => void;
  onFailure: () => void;
};
function Ready({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (!done.current) {
      done.current = true;
      onReady();
    }
  });
  return null;
}
export default function GuideDockCanvas(props: Props) {
  return (
    <Canvas
      style={{ width: "100%", height: "100%" }}
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0.15, 1.2, 4.5], fov: 34 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.setAttribute("aria-hidden", "true");
      }}
    >
      <ambientLight intensity={2} />
      <directionalLight position={[-3, 5, 5]} intensity={3.2} color="#ffe7cb" />
      <directionalLight position={[3, 2, -2]} intensity={2} color="#b6c5d9" />
      <WebGLContextGuard onFailure={props.onFailure} />
      <Suspense fallback={null}>
        <PortfolioGuideModel
          welcoming
          phase={props.phase}
          topic={props.topic}
          onActivate={props.onActivate}
          reduced={props.reduced}
        />
        <Ready onReady={props.onReady} />
      </Suspense>
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping={!props.reduced}
        minAzimuthAngle={-0.65}
        maxAzimuthAngle={0.65}
        minPolarAngle={1.4}
        maxPolarAngle={1.7}
        target={[0, 1.1, 0]}
      />
    </Canvas>
  );
}
