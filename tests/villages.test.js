import test from "node:test";
import assert from "node:assert/strict";
import {
  makeTerrain,
  key,
  SIZES,
  DOOR,
  CHEST,
  BENCH,
  FURNACE,
  WATER,
  cropInfo,
} from "../src/world.js";
import { Inventory } from "../src/inventory.js";
import { TRADES, trade, canTrade } from "../src/trading.js";
import { ITEMS } from "../src/items.js";
import { ANIMALS } from "../src/creatures.js";

const JOBS = ["farmer", "smith", "shepherd"];

test("generation 5 builds villages; older generations have none", () => {
  for (const seed of [1, 7, 42, 4242, 99]) {
    const old = makeTerrain(seed, SIZES.medium, 4);
    assert.deepEqual(old.villages(), [], "generation 4 keeps its land");
  }
  let built = 0;
  for (const seed of [1, 7, 42, 4242, 99, 123, 2024]) {
    const t = makeTerrain(seed, SIZES.medium, 5),
      sites = t.villages();
    assert.ok(sites.length <= 2);
    if (!sites.length) continue;
    built++;
    const blocks = t.generate();
    for (const v of sites) {
      assert.ok(Math.hypot(v.x, v.z) >= 14, "the start stays free");
      assert.ok(Math.abs(v.x) <= SIZES.medium - 12);
      // A well in the middle, three houses with doors, a farm with wheat.
      assert.equal(blocks.get(key(v.x, v.y, v.z)), WATER);
      assert.equal(v.homes.length, 3);
      let doorCount = 0,
        wheat = 0,
        chest = 0,
        bench = 0,
        furnace = 0;
      for (let dx = -9; dx <= 9; dx++)
        for (let dz = -9; dz <= 9; dz++)
          for (let y = v.y; y <= v.y + 4; y++) {
            const b = blocks.get(key(v.x + dx, y, v.z + dz));
            if (b === DOOR) doorCount++;
            if (cropInfo(b)?.crop === "wheat") wheat++;
            if (b === CHEST) chest++;
            if (b === BENCH) bench++;
            if (b === FURNACE) furnace++;
          }
      assert.equal(doorCount, 6, "three doors, two blocks high");
      assert.equal(wheat, 24);
      assert.deepEqual([chest, bench, furnace], [1, 1, 1]);
      // Every villager starts on open ground, with room to stand.
      for (const h of v.homes) {
        assert.ok(blocks.has(key(h.x, h.y - 1, h.z)), "ground under the home");
        assert.ok(!blocks.has(key(h.x, h.y, h.z)), "room at the home");
        assert.ok(!blocks.has(key(h.x, h.y + 1, h.z)), "headroom at the home");
      }
      assert.deepEqual(
        v.homes.map((h) => h.job),
        JOBS,
      );
    }
    // Villages stay apart.
    if (sites.length === 2)
      assert.ok(
        Math.hypot(sites[0].x - sites[1].x, sites[0].z - sites[1].z) >= 34,
      );
  }
  assert.ok(built >= 4, `most medium islands have a village (${built})`);
  // The same seed always puts them in the same places.
  assert.deepEqual(
    makeTerrain(42, SIZES.medium, 5).villages(),
    makeTerrain(42, SIZES.medium, 5).villages(),
  );
});

test("an open world has more villages than a small one", () => {
  const counts = (size) =>
    [1, 7, 42].map((s) => makeTerrain(s, SIZES[size], 5).villages().length);
  assert.ok(counts("small").every((n) => n <= 1));
  assert.ok(Math.max(...counts("open")) >= 3);
});

test("every trade swaps real items, and a trade is all or nothing", () => {
  for (const job of JOBS) {
    assert.equal(TRADES[job].length, 4);
    for (const offer of TRADES[job]) {
      assert.ok(ITEMS[offer.give[0]], offer.give[0]);
      assert.ok(ITEMS[offer.get[0]], offer.get[0]);
      assert.ok(offer.give[1] > 0 && offer.get[1] > 0);
    }
  }
  const offer = TRADES.farmer[0];
  const bag = new Inventory();
  bag.add("wheat", 5);
  assert.equal(canTrade(bag, offer), false);
  assert.equal(trade(bag, offer), "missing");
  assert.equal(bag.count("wheat"), 5, "nothing taken");
  bag.add("wheat", 3);
  assert.equal(trade(bag, offer), "done");
  assert.equal(bag.count("wheat"), 2);
  assert.equal(bag.count("bread"), 3);
  // A full backpack keeps what it had.
  const full = new Inventory();
  for (let i = 0; i < full.size; i++)
    full.slots[i] = { id: "stone", count: 64 };
  // (Wheat stays in its slot, so the bread has nowhere to go.)
  full.slots[0] = { id: "wheat", count: 7 };
  assert.equal(trade(full, offer), "full");
  assert.equal(full.count("wheat"), 7);
  assert.equal(full.count("bread"), 0);
  // Villagers are people, not animals.
  assert.equal(ANIMALS.villager, undefined);
});
