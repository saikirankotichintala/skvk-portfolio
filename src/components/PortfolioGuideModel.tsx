"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import { Group, Mesh, BoxGeometry, MeshStandardMaterial } from "three";
import type { MutableRefObject } from "react";
import { resolveSequencePose, type SequenceState } from "@/lib/choreography";
import type { GuideState, Topic } from "@/lib/guide";
export default function PortfolioGuideModel({
  phase,
  topic,
  onActivate,
  reduced = false,
  interactive = true,
  sequence,
}: {
  phase: GuideState["phase"];
  topic: Topic | null;
  onActivate: () => void;
  reduced?: boolean;
  interactive?: boolean;
  sequence?: MutableRefObject<SequenceState>;
}) {
  const { scene } = useGLTF("/models/portfolio-guide.glb");
  const model = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((object) => {
      if (object instanceof Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    return copy;
  }, [scene]);
  const rig = useMemo(
    () => ({
      head: model.getObjectByName("HeadPivot")!,
      arm: model.getObjectByName("RightArmPivot")!,
      leftArm: model.getObjectByName("LeftArmPivot")!,
      leftLeg: model.getObjectByName("LeftLegPivot"),
      rightLeg: model.getObjectByName("RightLegPivot"),
      notebook: model.getObjectByName("Notebook")!,
      book: model.getObjectByName("NotebookHinge")!,
    }),
    [model],
  );
  const tag = useMemo(() => {
    const object = new Group();
    const card = new Mesh(
      new BoxGeometry(0.24, 0.35, 0.025),
      new MeshStandardMaterial({ color: "#e8d7b7", roughness: 0.9 }),
    );
    object.add(card);
    const cord = new Mesh(
      new BoxGeometry(0.025, 0.1, 0.025),
      new MeshStandardMaterial({ color: "#8f7049" }),
    );
    cord.position.y = 0.21;
    object.add(cord);
    object.position.set(0, -0.43, 0.27);
    object.visible = false;
    return object;
  }, []);
  useEffect(() => {
    rig.arm.add(tag);
    return () => {
      rig.arm.remove(tag);
      tag.traverse((object) => {
        if (object instanceof Mesh) {
          object.geometry.dispose();
          (object.material as MeshStandardMaterial).dispose();
        }
      });
    };
  }, [rig.arm, tag]);
  const root = useRef<Group>(null),
    started = useRef(0),
    pointerChanged = useRef(0);
  const [hovered, setHovered] = useState(false);
  const { invalidate, pointer } = useThree();
  useEffect(() => {
    started.current = performance.now();
    invalidate();
  }, [phase, hovered, invalidate]);
  useFrame((_, delta) => {
    const now = performance.now();
    const state = sequence?.current;
    if (state && !state.visible) return;
    const pose = state ? resolveSequencePose(state, now, reduced) : undefined;
    if (state && pose) state.lastPose = { ...pose };
    const elapsed = (now - started.current) / 1000;
    const amount = reduced ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 12);
    const looking = interactive && hovered;
    const headYaw = looking
      ? pointer.x * 0.3
      : phase === "point"
        ? topic === "pharmacy" || topic === "tokenizer"
          ? -0.4
          : 0.4
        : (pose?.headY ?? (phase === "idle" ? -0.12 : 0.08));
    rig.head.rotation.y += (headYaw - rig.head.rotation.y) * amount;
    rig.head.rotation.x +=
      ((looking
        ? -pointer.y * 0.13
        : phase === "notebook"
          ? 0.14
          : (pose?.headX ?? 0)) -
        rig.head.rotation.x) *
      amount;
    rig.head.rotation.z +=
      ((phase === "notebook" ? -0.1 : hovered ? 0.06 : 0) -
        rig.head.rotation.z) *
      amount;
    const wave = phase === "wave" && elapsed < 1.65;
    const angle = wave
      ? 2.3 + (reduced ? 0 : Math.sin(elapsed * Math.PI * 4) * 0.23)
      : phase === "point"
        ? topic === "pharmacy" || topic === "tokenizer"
          ? -1.1
          : 1.15
        : (pose?.armR ?? 0.08);
    rig.arm.rotation.z += (angle - rig.arm.rotation.z) * amount;
    rig.arm.position.y = 1.29 + (pose?.armLift ?? 0);
    rig.leftArm.rotation.z = pose?.armL ?? -0.08;
    if (rig.leftLeg) rig.leftLeg.rotation.x = pose?.legL ?? 0;
    if (rig.rightLeg) rig.rightLeg.rotation.x = pose?.legR ?? 0;
    tag.visible = Boolean(pose && pose.tag > 0.01);
    tag.scale.setScalar(pose?.tag ?? 0);
    tag.rotation.z = -rig.arm.rotation.z;
    const bookDown = pose?.bookDown ?? 0;
    rig.notebook.position.set(
      -0.35 + bookDown * 0.15,
      0.99 - bookDown * 0.94,
      0.39 + bookDown * 0.36,
    );
    rig.notebook.rotation.x = (-bookDown * Math.PI) / 2;
    rig.book.rotation.y +=
      ((phase === "notebook" ? -1.1 : 0) - rig.book.rotation.y) * amount;
    if (root.current) {
      if (pose) {
        root.current.position.set(pose.x, pose.y, pose.z);
        root.current.scale.set(1, 1 - pose.crouch * 0.18, 1);
      }
      root.current.rotation.y +=
        ((pose?.yaw ?? 0) + (hovered ? 0.05 : 0) - root.current.rotation.y) *
        amount;
    }
    const entering = Boolean(
      state &&
      state.mode === "hero" &&
      !state.skipEntrance &&
      now - state.readyAt < 1120,
    );
    if (
      !reduced &&
      (entering ||
        elapsed < 2 ||
        (looking && now - pointerChanged.current < 650))
    )
      invalidate();
  });
  return (
    <group
      ref={root}
      onPointerEnter={() => {
        if (interactive) setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onPointerMove={() => {
        if (interactive) {
          pointerChanged.current = performance.now();
          invalidate();
        }
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (event.delta < 5) onActivate();
      }}
    >
      <primitive object={model} />
    </group>
  );
}
