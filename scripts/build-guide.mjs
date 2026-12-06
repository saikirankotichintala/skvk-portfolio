import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { writeFileSync } from "node:fs";
// GLTFExporter uses FileReader for buffers; Node exposes Blob but not FileReader.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.();
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = `data:${blob.type || "application/octet-stream"};base64,${Buffer.from(result).toString("base64")}`;
      this.onloadend?.();
    });
  }
};
const root = new THREE.Group();
root.name = "PortfolioGuide";
const materials = {};
const geometries = new Map();
function rounded(size, radius) {
  const key = `${size.join(",")}/${radius}`;
  if (!geometries.has(key))
    geometries.set(key, new RoundedBoxGeometry(...size, 3, radius));
  return geometries.get(key);
}
function material(color, roughness = 0.68, metalness = 0) {
  const key = `${color}/${roughness}/${metalness}`;
  return (materials[key] ||= new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
  }));
}
function block(parent, name, position, size, color, radius = 0.035) {
  const mesh = new THREE.Mesh(rounded(size, radius), material(color));
  mesh.name = name;
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}
function group(parent, name, position = [0, 0, 0]) {
  const object = new THREE.Group();
  object.name = name;
  object.position.set(...position);
  parent.add(object);
  return object;
}
function cylinder(parent, name, position, radius, depth, color) {
  const object = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, depth, 24),
    material(color),
  );
  object.name = name;
  object.position.set(...position);
  object.rotation.x = Math.PI / 2;
  parent.add(object);
  return object;
}
// An original miniature character with its own cuboid proportions and a named gesture rig.
for (const [side, x] of [
  ["Left", -0.21],
  ["Right", 0.21],
]) {
  const leg = group(root, `${side}LegPivot`, [x, 0.6, 0]);
  block(leg, `${side}Trouser`, [0, -0.26, 0], [0.34, 0.53, 0.39], "#292b30");
  block(leg, `${side}Shoe`, [0, -0.495, 0.075], [0.38, 0.19, 0.54], "#292a2d");
  block(
    leg,
    `${side}Sole`,
    [0, -0.565, 0.08],
    [0.4, 0.07, 0.56],
    "#d6cfba",
    0.018,
  );
  block(
    leg,
    `${side}Seam`,
    [0, -0.21, 0.205],
    [0.018, 0.32, 0.008],
    "#45454a",
    0.004,
  );
}
block(root, "Shirt", [0, 0.99, 0], [0.88, 0.85, 0.52], "#ba603a", 0.07);
block(
  root,
  "Undershirt",
  [0, 1.02, 0.275],
  [0.17, 0.7, 0.026],
  "#dcd2b7",
  0.008,
);
block(
  root,
  "ShirtPlacket",
  [0.105, 0.97, 0.29],
  [0.028, 0.76, 0.02],
  "#955033",
  0.004,
);
for (const y of [0.76, 0.98, 1.19])
  cylinder(root, `Button${y}`, [0.105, y, 0.314], 0.035, 0.025, "#41372f");
const leftCollar = block(
  root,
  "LeftCollar",
  [-0.19, 1.33, 0.27],
  [0.24, 0.15, 0.06],
  "#ce7446",
  0.02,
);
leftCollar.rotation.z = -0.3;
const rightCollar = block(
  root,
  "RightCollar",
  [0.19, 1.33, 0.27],
  [0.24, 0.15, 0.06],
  "#ce7446",
  0.02,
);
rightCollar.rotation.z = 0.3;
block(
  root,
  "Pocket",
  [-0.26, 1.08, 0.286],
  [0.2, 0.2, 0.025],
  "#a45131",
  0.018,
);
const leftArm = group(root, "LeftArmPivot", [-0.48, 1.29, 0]);
block(
  leftArm,
  "LeftSleeve",
  [0, -0.22, 0],
  [0.25, 0.49, 0.34],
  "#c66c40",
  0.055,
);
block(
  leftArm,
  "LeftCuff",
  [0, -0.47, 0.015],
  [0.26, 0.1, 0.35],
  "#df9c66",
  0.025,
);
block(
  leftArm,
  "LeftHand",
  [0, -0.61, 0.035],
  [0.23, 0.2, 0.25],
  "#d8b58b",
  0.06,
);
const rightArm = group(root, "RightArmPivot", [0.48, 1.29, 0]);
block(
  rightArm,
  "RightSleeve",
  [0, -0.22, 0],
  [0.25, 0.49, 0.34],
  "#c66c40",
  0.055,
);
block(
  rightArm,
  "RightCuff",
  [0, -0.47, 0.015],
  [0.26, 0.1, 0.35],
  "#df9c66",
  0.025,
);
block(
  rightArm,
  "RightHand",
  [0, -0.61, 0.035],
  [0.23, 0.2, 0.25],
  "#d8b58b",
  0.06,
);
const head = group(root, "HeadPivot", [0, 1.74, 0]);
block(head, "Face", [0, 0, 0], [0.77, 0.64, 0.61], "#e4c39b", 0.085);
for (const x of [-0.165, 0.165]) {
  block(
    head,
    `Eye${x}`,
    [x, 0.015, 0.314],
    [0.065, 0.115, 0.025],
    "#252525",
    0.027,
  );
  const brow = block(
    head,
    `Brow${x}`,
    [x, 0.135, 0.313],
    [0.12, 0.027, 0.02],
    "#43352d",
    0.012,
  );
  brow.rotation.z = x < 0 ? -0.08 : 0.12;
}
const mouth = new THREE.Mesh(
  new THREE.TorusGeometry(0.118, 0.014, 8, 24, Math.PI * 0.83),
  material("#60402f"),
);
mouth.name = "Smile";
mouth.position.set(0.025, -0.09, 0.321);
mouth.rotation.z = Math.PI * 0.97;
head.add(mouth);
block(head, "HairCap", [0, 0.335, -0.03], [0.84, 0.17, 0.66], "#292522", 0.075);
for (const [i, x] of [-0.27, -0.02, 0.23].entries()) {
  const fringe = block(
    head,
    `HairLock${i}`,
    [x, 0.26 + (i === 1 ? 0.045 : 0), 0.25],
    [0.32, 0.2, 0.2],
    "#342c27",
    0.065,
  );
  fringe.rotation.z = -0.12 + i * 0.06;
}
for (const x of [-0.455, 0.455]) {
  const ear = cylinder(
    head,
    `Headphone${x}`,
    [x, 0.02, 0],
    0.235,
    0.14,
    "#303034",
  );
  ear.rotation.set(0, 0, Math.PI / 2);
  const disc = cylinder(
    head,
    `EarInset${x}`,
    [x * 1.16, 0.02, 0],
    0.15,
    0.016,
    "#4a4641",
  );
  disc.rotation.set(0, 0, Math.PI / 2);
}
const band = new THREE.Mesh(
  new THREE.TorusGeometry(0.46, 0.055, 10, 32, Math.PI),
  material("#323235"),
);
band.name = "HeadphoneBand";
band.position.set(0, 0.17, -0.02);
head.add(band);
const book = group(root, "Notebook", [-0.35, 0.99, 0.39]);
book.rotation.z = 0.1;
block(book, "NotebookPages", [0, 0, 0], [0.38, 0.52, 0.055], "#dcd6c5", 0.015);
block(
  book,
  "NotebookBack",
  [0, 0, -0.04],
  [0.42, 0.56, 0.035],
  "#35556e",
  0.018,
);
const hinge = group(book, "NotebookHinge", [-0.21, 0, 0.035]);
block(
  hinge,
  "NotebookCover",
  [0.21, 0, 0.008],
  [0.42, 0.56, 0.035],
  "#476b84",
  0.02,
);
block(book, "BookSpine", [-0.207, 0, 0], [0.035, 0.55, 0.08], "#294253", 0.008);
root.userData = {
  author: "Saikiran Kotichintala portfolio",
  description:
    "Original geometry model with named head, arm, and notebook pivots. Procedural interaction animations.",
};
root.updateMatrixWorld(true);
const data = await new GLTFExporter().parseAsync(root, {
  binary: true,
  onlyVisible: true,
});
writeFileSync("public/models/portfolio-guide.glb", Buffer.from(data));
console.log(
  `Saved public/models/portfolio-guide.glb (${data.byteLength} bytes)`,
);
