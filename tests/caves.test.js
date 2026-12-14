import test from "node:test";
import assert from "node:assert/strict";
import {
  makeTerrain,
  useTerrain,
  isSea,
  inWater,
  key,
  height,
  SIZES,
  MUSHROOM,
  WATER,
} from "../src/world.js";
import * as W from "../src/world.js";
import { newWorld, validateWorld } from "../src/worlds.js";
import { wanderingAnimal, HOMES } from "../src/creatures.js";
import { createRandom } from "../src/random.js";

// Air reachable on foot from the openings in the surface.
function fromTheSurface(terrain, blocks, size) {
  const seen = new Set(),
    open = [];
  for (let x = -size; x <= size; x++)
    for (let z = -size; z <= size; z++) {
      const h = terrain.height(x, z);
      if (
        h > terrain.water + 1 &&
        !blocks.has(key(x, h, z)) &&
        !blocks.has(key(x, h - 2, z))
      ) {
        open.push([x, h, z]);
        seen.add(key(x, h, z));
      }
    }
  let deepest = Infinity;
  while (open.length) {
    const [x, y, z] = open.pop();
    deepest = Math.min(deepest, y);
    for (const [a, b, c] of [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ]) {
      const nx = x + a,
        ny = y + b,
        nz = z + c,
        k = key(nx, ny, nz);
      if (Math.abs(nx) > size || Math.abs(nz) > size) continue;
      if (ny < 1 || ny > terrain.height(nx, nz) || seen.has(k)) continue;
      const type = blocks.get(k);
      if (type !== undefined && type !== MUSHROOM && type !== WATER) continue;
      seen.add(k);
      open.push([nx, ny, nz]);
    }
  }
  return { count: seen.size, deepest };
}

test("generation 4 caves open to the surface and lead deep down", () => {
  for (const seed of [4242, 77, 1234]) {
    const terrain = makeTerrain(seed, 48, 4),
      blocks = terrain.generate();
    const { count, deepest } = fromTheSurface(terrain, blocks, 48);
    assert(count > 1500, `seed ${seed}: ${count} cells reachable`);
    assert(deepest <= 5, `seed ${seed}: deepest ${deepest}`);
    assert(
      [...blocks.values()].filter((t) => t === MUSHROOM).length > 40,
      "mushrooms in the dark",
    );
    // Older generations had no way in from the surface.
    const old = makeTerrain(seed, 48, 3),
      oldBlocks = old.generate();
    assert(fromTheSurface(old, oldBlocks, 48).count < count / 4);
  }
});

test("generation 4 has more cave space than generation 3", () => {
  const air = (gen) => {
    const terrain = makeTerrain(99, 48, gen),
      blocks = terrain.generate();
    let holes = 0;
    for (let x = -48; x <= 48; x++)
      for (let z = -48; z <= 48; z++)
        for (let y = 1; y < terrain.height(x, z); y++)
          if (!blocks.has(key(x, y, z))) holes++;
    return holes;
  };
  assert(air(4) > air(3) * 1.4);
});

test("from generation 4 the sea only covers columns lower than the sea line", () => {
  useTerrain({ seed: 4242, size: "medium", gen: 4 });
  try {
    let land = null,
      sea = null;
    for (let x = -48; x <= 48 && !(land && sea); x++)
      for (let z = -48; z <= 48; z++) {
        if (!land && height(x, z) > W.WATER_LEVEL + 2) land = [x, z];
        if (!sea && height(x, z) < W.WATER_LEVEL - 3) sea = [x, z];
      }
    assert(land && sea);
    assert(isSea(...sea) && !isSea(...land));
    // A pit dug in the land below the sea line is dry; the sea is wet.
    const empty = new Map();
    assert(!inWater(empty, land[0], W.WATER_LEVEL - 2, land[1]));
    assert(inWater(empty, sea[0], W.WATER_LEVEL - 2, sea[1]));
    // Older generations keep the sea line everywhere.
    useTerrain({ seed: 4242, size: "medium", gen: 3 });
    assert(isSea(...land));
  } finally {
    useTerrain();
  }
});

test("open worlds are 257 blocks wide and keep their size when saved", () => {
  assert.equal(SIZES.open, 128);
  const w = newWorld({ id: "o", seed: 8, size: "open" });
  w.edits = [[120, 20, -125, 2]];
  w.player = { x: 110, y: 20, z: -100, yaw: 0, pitch: 0, firstPerson: false };
  const back = validateWorld(JSON.parse(JSON.stringify(w)), { id: "o" });
  assert.equal(back.size, "open");
  assert.equal(back.edits.length, 1);
  assert.equal(back.player.x, 110);
});

test("an animal wanders in only when Biel is far from the wild ones", () => {
  useTerrain({ seed: 4242, size: "open", gen: 4 });
  try {
    const rand = createRandom("wander"),
      player = { x: 0, z: 0 },
      free = () => true;
    let comer = null;
    for (let i = 0; i < 20 && !comer; i++)
      comer = wanderingAnimal({ rand, player, animals: [], free });
    assert(comer, "an animal comes");
    const dist = Math.hypot(comer.x, comer.z);
    assert(dist >= 25 && dist <= 39, `${dist}`);
    assert(height(comer.x, comer.z) > W.WATER_LEVEL);
    assert(HOMES[comer.type].includes(W.biomeAt(comer.x, comer.z)));
    const crowd = Array.from({ length: 4 }, () => ({ x: 3, z: 3 }));
    assert.equal(
      wanderingAnimal({ rand, player, animals: crowd, free }),
      null,
      "enough animals nearby",
    );
    const friends = crowd.map((a) => ({ ...a, tamed: true }));
    assert.equal(
      wanderingAnimal({ rand, player, animals: friends, free: () => false }),
      null,
      "no open ground",
    );
  } finally {
    useTerrain();
  }
});
