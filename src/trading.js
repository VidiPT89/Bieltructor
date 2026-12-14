// Villagers trade goods for goods: no money, just "give this, get that".
// Each villager has a job, and each job its own four trades.
import { Inventory } from "./inventory.js";

export const JOBS = ["farmer", "smith", "shepherd"];
export const TRADES = {
  farmer: [
    { id: "farmer_bread", give: ["wheat", 6], get: ["bread", 3] },
    { id: "farmer_apple", give: ["carrot", 4], get: ["apple", 3] },
    { id: "farmer_cake", give: ["egg", 3], get: ["cake", 1] },
    { id: "farmer_seeds", give: ["potato", 4], get: ["wheat_seeds", 8] },
  ],
  smith: [
    { id: "smith_iron", give: ["coal", 8], get: ["iron_ingot", 1] },
    { id: "smith_gold", give: ["iron_ingot", 4], get: ["gold_ingot", 1] },
    { id: "smith_shield", give: ["iron_ingot", 3], get: ["shield", 1] },
    { id: "smith_lantern", give: ["copper_ingot", 2], get: ["lantern", 1] },
  ],
  shepherd: [
    { id: "shepherd_bed", give: ["wool", 4], get: ["bed", 1] },
    { id: "shepherd_shears", give: ["wheat", 8], get: ["shears", 1] },
    { id: "shepherd_sapling", give: ["apple", 2], get: ["sapling", 3] },
    { id: "shepherd_dye", give: ["flower", 2], get: ["blue_dye", 2] },
  ],
};

export const canTrade = (inventory, offer) =>
  inventory.count(offer.give[0]) >= offer.give[1];

// Swaps the goods only when Biel has enough and what he gets fits in the
// backpack. Returns "done", "missing" or "full"; nothing changes unless done.
export function trade(inventory, offer) {
  if (!canTrade(inventory, offer)) return "missing";
  const next = Inventory.from(inventory.toJSON(), inventory.size);
  next.remove(...offer.give);
  if (next.add(...offer.get)) return "full";
  inventory.slots = next.slots;
  return "done";
}
