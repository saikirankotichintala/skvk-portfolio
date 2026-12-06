const ts = require("typescript");
const fs = require("fs");
const assert = require("assert/strict");
require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  module._compile(
    ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
        resolveJsonModule: true,
      },
    }).outputText,
    filename,
  );
};
const { respond, initialGuide, briefText } = require("../src/lib/guide.ts");
const {
  inventoryReducer,
  initialInventory,
} = require("../src/lib/inventory.ts");
const { tokenSteps, decodeTokens } = require("../src/lib/tokenizer.ts");
// Journey 1: project evidence -> working FIFO demo -> accurate editable brief.
let guide = respond(
  initialGuide,
  "I manage a shop and track expiry dates in Excel.",
);
assert(guide.messages.at(-1).text.includes("stock by batch"));
assert(
  guide.messages.at(-1).actions.some((a) => a.href === "/work/pharmacy#demo"),
);
let inventory = inventoryReducer(initialInventory, { type: "sale" });
assert.deepEqual(inventory.stock, [1, 3, 1]);
assert.equal(
  inventory.receipt,
  "Sold from A. It arrived before B. C has expired.",
);
for (let i = 0; i < 4; i++)
  inventory = inventoryReducer(inventory, { type: "sale" });
assert.deepEqual(inventory.stock, [0, 0, 1]);
assert.equal(inventoryReducer(inventory, { type: "sale" }).sale, 5);
assert.deepEqual(
  inventoryReducer(inventory, { type: "reset" }).stock,
  [2, 3, 1],
);
guide = respond(guide, "Draft my brief");
assert.equal(guide.field, "users");
guide = respond(guide, "Our shop staff");
assert.equal(guide.field, "outcome");
guide = respond(guide, "See expiry alerts before stock is wasted");
assert.equal(guide.intake, false);
assert.equal(guide.brief.users, "Our shop staff");
assert(briefText(guide.brief).includes("Excel"));
assert(briefText(guide.brief).includes("expiry alerts"));
// Journey 2: first reply must provide tokenizer source and demo, no intake.
guide = respond(initialGuide, "I’m a developer. Show me the tokenizer code.");
assert(
  guide.messages
    .at(-1)
    .actions.some(
      (a) => a.href === "https://github.com/saikirankotichintala/bpe_tokenizer",
    ),
);
assert(
  guide.messages.at(-1).actions.some((a) => a.href === "/work/tokenizer#demo"),
);
assert.equal(guide.intake, false);
// Context persists independently of 3D. Commitments are never invented.
guide = respond(initialGuide, "Show me a demo", "artisan");
assert(
  guide.messages.at(-1).actions.some((a) => a.href === "/work/artisan#demo"),
);
assert(
  respond(initialGuide, "What is the price?")
    .messages.at(-1)
    .text.includes("confirm pricing"),
);
assert(
  respond(initialGuide, "What is your favourite planet?")
    .messages.at(-1)
    .text.includes("enough verified"),
);
// Every actual learned merge remains reversible through the recorded states.
for (const word of [
  "building",
  "banana",
  "the",
  "inventory",
  "software",
  "hello",
  "a",
  "zzzz",
]) {
  const states = tokenSteps(word);
  assert(states.length);
  for (const state of states) assert.equal(decodeTokens(state.tokens), word);
  for (let i = states.length - 1; i >= 0; i--)
    assert.equal(decodeTokens(states[i].tokens), word);
  assert.equal(decodeTokens(states[0].tokens), word);
}
for (const word of ["", "UPPER", "two words", "hello!", "🙂"])
  assert.deepEqual(tokenSteps(word), []);
console.log(
  "PASS: shop-owner inquiry and brief; five FIFO sales and reset; one-reply developer path; context, commitment boundaries, unknown questions; actual learned tokenizer rules, forward/back/reset, unsupported input.",
);
const QRCode = require("qrcode"),
  jsQR = require("jsqr"),
  { PNG } = require("pngjs");
(async () => {
  for (const url of [
    "http://127.0.0.1:3000/sample/artisan",
    "https://example.com/sample/artisan",
  ]) {
    const image = PNG.sync.read(
      await QRCode.toBuffer(url, {
        width: 240,
        margin: 4,
        color: { dark: "#171719", light: "#ffffff" },
        errorCorrectionLevel: "M",
      }),
    );
    const decoded = jsQR(
      new Uint8ClampedArray(image.data),
      image.width,
      image.height,
    );
    assert.equal(decoded.data, url);
  }
  console.log(
    "PASS: real QR encoding and decoding resolve the same artisan profile for local and public origins.",
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

const { watchContextLoss } = require("../src/lib/webgl.ts");
const canvasEvents = new EventTarget();
let failures = 0;
const cleanup = watchContextLoss(canvasEvents, () => failures++);
const realLoss = new Event("webglcontextlost", { cancelable: true });
canvasEvents.dispatchEvent(realLoss);
assert.equal(failures, 1);
assert.equal(realLoss.defaultPrevented, true);
cleanup();
canvasEvents.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
assert.equal(
  failures,
  1,
  "intentional canvas teardown must not poison the next guide instance",
);
console.log(
  "PASS: genuine WebGL context loss falls back; intentional canvas teardown removes the failure handler.",
);

const { cleanChatShortcuts, studio } = require("../src/lib/guide.ts");
assert(!studio.starters.includes("Explore the code"));
const genericCode = respond(initialGuide, "Explore the code").messages.at(-1);
assert(
  genericCode.actions.every(
    (action) =>
      !action.label.includes("GitHub profile") &&
      !action.label.includes("Tokenizer code"),
  ),
);
const oldReply = cleanChatShortcuts({
  role: "guide",
  text: "Existing conversation",
  actions: [
    {
      label: "GitHub profile ↗",
      href: "https://github.com/saikirankotichintala",
    },
    {
      label: "Tokenizer code ↗",
      href: "https://github.com/saikirankotichintala/bpe_tokenizer",
    },
  ],
});
assert.deepEqual(oldReply.actions, [
  { label: "View selected work", href: "/#work" },
]);
assert(projectsNotRemoved());
function projectsNotRemoved() {
  return require("../src/lib/content.ts").projects.some(
    (project) => project.slug === "tokenizer",
  );
}
console.log(
  "PASS: generic chat code shortcuts removed, saved suggestions cleaned, original tokenizer project preserved.",
);

assert.deepEqual(studio.starters, [
  "Explore projects",
  "Discuss my idea",
  "Contact Saikiran",
  "Show me the code",
]);
assert.equal(require("../src/lib/tokenizer-model.json").merge_rules.length, 50);
console.log(
  "PASS: revised studio-guide starters and verified tokenizer merge-rule count.",
);

const {
  sequencePose,
  resolveSequencePose,
  selectProjectPose,
  initialSequence,
} = require("../src/lib/choreography.ts");
for (const mode of [
  "hero",
  "pharmacy",
  "artisan",
  "tokenizer",
  "flights",
  "contact",
]) {
  for (const p of [0, 0.17, 0.4, 0.63, 0.82, 1]) {
    const forward = sequencePose(mode, p);
    sequencePose(mode, 1); // A fast scroll must not leave a queued pose behind.
    assert.deepEqual(sequencePose(mode, p), forward);
    assert(Object.values(forward).every(Number.isFinite));
    assert.deepEqual(sequencePose(mode, p, true), sequencePose(mode, 1, true));
  }
}
const frozen = sequencePose("contact", 0.48);
assert.deepEqual(
  resolveSequencePose(
    { ...initialSequence, frozen: true, frozenPose: frozen },
    8000,
  ),
  frozen,
);
assert.deepEqual(
  resolveSequencePose(
    { ...initialSequence, frozen: true, frozenPose: frozen },
    20000,
  ),
  frozen,
);
assert.deepEqual(
  selectProjectPose(
    [
      { topic: "pharmacy", top: -1000 },
      { topic: "artisan", top: -500 },
      { topic: "tokenizer", top: 200 },
      { topic: "flights", top: 950 },
    ],
    1000,
  ),
  { mode: "tokenizer", progress: 1 },
);
assert.deepEqual(
  resolveSequencePose({ ...initialSequence, skipEntrance: true }, 0),
  sequencePose("hero", 1),
);
console.log(
  "PASS: deterministic reversible poses, fast-scroll selection, frozen chat pose, reduced motion, and skipped hero entrance.",
);

const { advancePose } = require("../src/lib/choreography.ts");
const start = sequencePose("pharmacy", 0),
  finish = sequencePose("pharmacy", 1);
let visual = { ...start };
for (let i = 0; i < 120; i++) visual = advancePose(visual, finish, 1 / 60).pose;
assert.deepEqual(
  visual,
  finish,
  "motion must settle exactly, allowing demand frames to stop",
);
const reversing = advancePose(
  advancePose(start, finish, 1 / 60).pose,
  start,
  1 / 60,
);
assert(reversing.pose.y > finish.y && reversing.pose.y < start.y);
assert.deepEqual(advancePose(visual, start, 1 / 60, true), {
  pose: start,
  moving: false,
});
assert.deepEqual(advancePose(undefined, finish, 1 / 60), {
  pose: finish,
  moving: false,
});
console.log(
  "PASS: rendered pose converges and sleeps, reverses from its current position, and skips interpolation for reduced motion.",
);

const {
  cameraFlash,
  canTakePhoto,
  CAMERA_FLASH_MS,
  CAMERA_COOLDOWN_MS,
} = require("../src/lib/deskMotion.ts");
assert.equal(cameraFlash(-1), 0);
assert.equal(cameraFlash(0), 0);
assert(cameraFlash(60) > 0);
assert.equal(cameraFlash(CAMERA_FLASH_MS), 0);
assert.equal(cameraFlash(60, true), 0);
assert.equal(canTakePhoto(500, 0), false);
assert.equal(canTakePhoto(CAMERA_COOLDOWN_MS, 0), true);
console.log(
  "PASS: bounded single camera flash, cooldown against repeated triggers, and reduced-motion bypass.",
);

const explore = respond(initialGuide, "Explore projects");
assert.equal(explore.messages.at(-1).actions.length, 4);
assert(
  explore.messages
    .at(-1)
    .actions.every((action) => action.href.startsWith("/work/")),
);
assert(respond(initialGuide, "Discuss my idea").intake);
assert(
  respond(initialGuide, "Contact Saikiran")
    .messages.at(-1)
    .actions.some((action) => action.href === `mailto:${studio.email}`),
);
console.log(
  "PASS: Rink’s project, idea, and direct contact shortcuts route to the intended flows.",
);
