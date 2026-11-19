import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { MODELS, arrow, disposeModel } from "../src/models.js";

test("discarded models release geometry but keep shared colours alive", () => {
  const parent = new THREE.Group();
  const first = MODELS.sheep(),
    second = MODELS.sheep();
  parent.add(first, second);
  let geometries = 0,
    disposed = 0,
    sharedDisposed = 0;
  first.traverse((node) => {
    if (!node.isMesh) return;
    geometries++;
    node.geometry.addEventListener("dispose", () => disposed++);
  });
  second.userData.wool.material.addEventListener(
    "dispose",
    () => sharedDisposed++,
  );
  disposeModel(first);
  assert.equal(disposed, geometries);
  assert.equal(sharedDisposed, 0);
  assert.deepEqual(parent.children, [second]);
});

test("custom materials and label textures are released without disposing shared sprite geometry", () => {
  const model = arrow();
  const texture = new THREE.Texture();
  const material = new THREE.SpriteMaterial({ map: texture });
  const label = new THREE.Sprite(material);
  model.add(label);
  let maps = 0,
    materials = 0,
    geometries = 0;
  texture.addEventListener("dispose", () => maps++);
  material.addEventListener("dispose", () => materials++);
  label.geometry.addEventListener("dispose", () => geometries++);
  disposeModel(model);
  assert.equal(maps, 1);
  assert.equal(materials, 1);
  assert.equal(geometries, 0);
});

test("a creature's heading reads back the same after being drawn between ticks", async () => {
  const { EntityInterpolation } = await import("../src/simulation.js");
  for (const [type, make] of Object.entries(MODELS)) {
    const model = make(),
      interpolation = new EntityInterpolation();
    interpolation.end([model]);
    for (const yaw of [0.4, 1.5, 1.7, 2.5, -2.9, 3.1]) {
      interpolation.begin([model]);
      model.rotation.y = yaw;
      interpolation.end([model]);
      interpolation.draw([model], 0.5);
      interpolation.begin([model]);
      assert(Math.abs(model.rotation.y - yaw) < 1e-6, `${type} at ${yaw}`);
      assert(Math.abs(model.rotation.x) < 1e-6, `${type} tilted at ${yaw}`);
      assert(Math.abs(model.rotation.z) < 1e-6, `${type} rolled at ${yaw}`);
    }
  }
});
