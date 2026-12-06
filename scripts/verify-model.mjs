import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Box3, Vector3, Mesh } from "three";
const bytes = readFileSync("public/models/portfolio-guide.glb");
assert.equal(bytes.toString("ascii", 0, 4), "glTF");
assert.equal(bytes.readUInt32LE(4), 2);
assert.equal(bytes.readUInt32LE(8), bytes.length);
const data = await new GLTFLoader().parseAsync(
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  "",
);
for (const name of [
  "PortfolioGuide",
  "HeadPivot",
  "LeftLegPivot",
  "RightLegPivot",
  "RightArmPivot",
  "NotebookHinge",
  "Smile",
  "HairCap",
  "LeftHand",
  "RightHand",
])
  assert(data.scene.getObjectByName(name), `Missing rig part: ${name}`);
let meshCount = 0;
data.scene.traverse((object) => {
  if (object instanceof Mesh) {
    meshCount++;
    assert(object.geometry.attributes.position.count > 0);
    assert(object.material.isMeshStandardMaterial);
  }
});
assert(meshCount >= 35);
const size = new Box3().setFromObject(data.scene).getSize(new Vector3());
assert(size.y > 2 && size.y < 3);
assert(size.x > 1 && size.x < 2);
// Instances must share immutable geometry while preserving independent gesture transforms.
const clone = data.scene.clone(true);
clone.getObjectByName("HeadPivot").rotation.y = 0.3;
assert.equal(data.scene.getObjectByName("HeadPivot").rotation.y, 0);
console.log(
  `PASS: real GLB loads through GLTFLoader; ${meshCount} meshes, valid materials, required gesture pivots, independent cloned rigs (${Math.round(bytes.length / 1024)} KiB).`,
);
