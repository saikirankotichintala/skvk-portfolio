import type { Topic } from "./guide";
export type SceneMode = "hero" | Topic | "contact";
export type GuidePose = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  crouch: number;
  headX: number;
  headY: number;
  armR: number;
  armL: number;
  armLift: number;
  armPitch: number;
  legL: number;
  legR: number;
  bookDown: number;
  tag: number;
  laptopX: number;
  pass: number;
  shadow: number;
};
export const restPose: GuidePose = {
  x: 0,
  y: 0.72,
  z: -0.35,
  yaw: 0,
  crouch: 0,
  headX: 0,
  headY: 0,
  armR: 0.08,
  armL: -0.08,
  armLift: 0,
  armPitch: 0,
  legL: 0,
  legR: 0,
  bookDown: 0,
  tag: 0,
  laptopX: -1.7,
  pass: 0,
  shadow: 0.18,
};
export const clamp = (value: number) =>
  Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
const mix = (a: GuidePose, b: GuidePose, t: number): GuidePose => {
  const p = clamp(t);
  const eased = p * p * (3 - 2 * p);
  return Object.fromEntries(
    Object.keys(a).map((key) => [
      key,
      a[key as keyof GuidePose] +
        (b[key as keyof GuidePose] - a[key as keyof GuidePose]) * eased,
    ]),
  ) as GuidePose;
};
const pose = (values: Partial<GuidePose>): GuidePose => ({
  ...restPose,
  ...values,
});
function track(progress: number, keys: [number, GuidePose][]): GuidePose {
  const p = clamp(progress);
  for (let i = 1; i < keys.length; i++) {
    if (p <= keys[i][0])
      return mix(
        keys[i - 1][1],
        keys[i][1],
        (p - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]),
      );
  }
  return keys[keys.length - 1][1];
}
export const sharedPoses = {
  entering: pose({ x: -3.6, y: -1.45, z: 0.25, yaw: 0.4, shadow: 0 }),
  climbing: pose({
    x: -0.65,
    y: -0.72,
    z: 0.6,
    armR: 1.8,
    armL: -1.8,
    headX: -0.15,
    shadow: 0,
  }),
  landing: pose({ x: 0, y: 0.72, z: -0.35, crouch: 0.7, shadow: 0.22 }),
  upperShelf: pose({ y: 1.65, headX: 0.3, crouch: 0.3, shadow: 0 }),
  pointing: pose({ x: -0.65, z: 0.2, headY: -0.5, armR: -1.1 }),
  holdingTag: pose({
    x: 0.65,
    z: -0.15,
    headY: 0.1,
    armR: -0.15,
    armLift: 0.05,
    armPitch: -1.1,
    tag: 1,
  }),
  sitting: pose({
    x: -0.7,
    y: 0.58,
    z: -0.2,
    yaw: -0.3,
    crouch: 0.7,
    legL: -1,
    legR: -1,
    headX: 0.15,
  }),
  flight: pose({
    x: -0.45,
    y: 0.58,
    z: -0.1,
    crouch: 0.7,
    legL: -1,
    legR: -1,
    headY: 0.5,
    armR: 0.8,
    pass: 1,
  }),
  notebook: pose({ x: 0.2, z: -0.05, bookDown: 1, headY: 0 }),
};
export function sequencePose(
  mode: SceneMode,
  progress: number,
  reduced = false,
  mobile = false,
): GuidePose {
  const p = reduced ? 1 : clamp(progress);
  if (mode === "hero") {
    if (mobile)
      return track(p, [
        [0, pose({ x: -0.7, y: 0.4, shadow: 0 })],
        [1, restPose],
      ]);
    return track(p, [
      [0, sharedPoses.entering],
      [0.55, sharedPoses.climbing],
      [0.82, pose({ x: 0, y: 0.78, crouch: 0.1 })],
      [0.91, sharedPoses.landing],
      [1, restPose],
    ]);
  }
  if (mobile && mode === "contact")
    return mix(
      pose({ x: 0.2, y: 0.45, z: -0.05, bookDown: 1 }),
      { ...sharedPoses.notebook, pass: 1 },
      p,
    );
  if (mode === "pharmacy")
    return track(p, [
      [0, sharedPoses.upperShelf],
      [0.25, pose({ ...sharedPoses.upperShelf, crouch: 0.8, headX: 0.4 })],
      [0.65, pose({ ...sharedPoses.pointing, y: 0.72, armR: 0.15 })],
      [0.8, pose({ ...sharedPoses.pointing, y: 0.72, crouch: 0.9 })],
      [0.85, pose({ ...sharedPoses.pointing, crouch: 0.25 })],
      [1, sharedPoses.pointing],
    ]);
  if (mode === "artisan")
    return track(p, [
      [0, sharedPoses.pointing],
      [0.25, pose({ x: 0.6, y: -1.65, z: -0.3, shadow: 0 })],
      [
        0.5,
        pose({
          x: 0.65,
          y: -1.65,
          z: -0.3,
          armR: 3.1,
          armLift: 0.5,
          tag: 1,
          shadow: 0,
        }),
      ],
      [0.9, sharedPoses.holdingTag],
      [1, sharedPoses.holdingTag],
    ]);
  if (mode === "tokenizer") {
    const result = track(p, [
      [0, sharedPoses.holdingTag],
      [0.2, pose({ x: -1.2, y: -1.65, z: -0.3, laptopX: 3.8, shadow: 0 })],
      [0.4, pose({ x: -3.2, y: 0.72, yaw: 0.45, laptopX: 3.8 })],
      [0.82, pose({ x: -0.7, y: 0.72, yaw: -0.3 })],
      [1, sharedPoses.sitting],
    ]);
    if (p > 0.4 && p < 0.82) {
      const walk = (p - 0.4) / 0.42;
      result.legL = Math.sin(walk * Math.PI * 4) * 0.35;
      result.legR = -result.legL;
      result.y += Math.abs(Math.sin(walk * Math.PI * 4)) * 0.045;
    }
    return result;
  }
  if (mode === "flights")
    return track(p, [
      [0, sharedPoses.sitting],
      [0.7, sharedPoses.flight],
      [1, sharedPoses.flight],
    ]);
  return track(p, [
    [0, sharedPoses.flight],
    [0.18, pose({ x: 0.2, y: -1.65, z: -0.3, pass: 1, shadow: 0 })],
    [0.48, pose({ x: 0.2, y: -1.25, z: -0.3, pass: 1, shadow: 0 })],
    [0.78, pose({ x: 0.2, y: -0.35, z: -0.2, pass: 1, shadow: 0.05 })],
    [0.92, pose({ x: 0.2, y: 0.72, z: -0.05, pass: 1, bookDown: 0 })],
    [1, { ...sharedPoses.notebook, pass: 1 }],
  ]);
}
export type SequenceState = {
  mode: SceneMode;
  progress: number;
  heroExit: number;
  readyAt: number;
  skipEntrance: boolean;
  mobile: boolean;
  visible: boolean;
  frozen: boolean;
  lastPose?: GuidePose;
  renderedPose?: GuidePose;
  frozenPose?: GuidePose;
  sale: number;
  saleAt: number;
  stock: number[];
};
export const initialSequence: SequenceState = {
  mode: "hero",
  progress: 0,
  heroExit: 0,
  readyAt: 0,
  skipEntrance: false,
  mobile: false,
  visible: true,
  frozen: false,
  sale: 0,
  saleAt: 0,
  stock: [2, 3, 1],
};
export function selectProjectPose(
  rows: { topic: Topic; top: number }[],
  height: number,
): { mode: Topic; progress: number } {
  let mode: Topic = "pharmacy",
    progress = 0;
  for (const row of rows) {
    if (row.top <= height * 0.76) {
      mode = row.topic;
      progress = clamp((height * 0.76 - row.top) / (height * 0.34));
    }
  }
  return { mode, progress };
}
export function resolveSequencePose(
  state: SequenceState,
  now: number,
  reduced = false,
): GuidePose {
  if (state.frozen && state.frozenPose) return { ...state.frozenPose };
  if (state.mode !== "hero")
    return sequencePose(state.mode, state.progress, reduced, state.mobile);
  const progress =
    state.skipEntrance || reduced
      ? 1
      : clamp((now - state.readyAt - 150) / 900);
  const result = sequencePose("hero", progress, reduced, state.mobile);
  return progress === 1 && !state.mobile
    ? mix(result, sharedPoses.upperShelf, state.heroExit)
    : result;
}

/** One rendered pose for the rig and all props; no queued scroll tweens. */
export function advancePose(
  current: GuidePose | undefined,
  target: GuidePose,
  delta: number,
  immediate = false,
): { pose: GuidePose; moving: boolean } {
  if (!current || immediate) return { pose: { ...target }, moving: false };
  const amount = 1 - Math.exp(-Math.max(0, Math.min(delta, 0.05)) * 18);
  let moving = false;
  const result = { ...target };
  for (const key of Object.keys(target) as (keyof GuidePose)[]) {
    const distance = target[key] - current[key];
    if (Math.abs(distance) > 0.0005) {
      result[key] = current[key] + distance * amount;
      moving = true;
    }
  }
  return { pose: result, moving };
}
