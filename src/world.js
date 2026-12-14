import { BLOCKS, blockNumber } from "./blocks.js";

// Half the width of the world and the height of the sea. They change with
// the world that is loaded (see useTerrain), so they are live bindings.
export let SIZE = 28;
export let WATER_LEVEL = 2.2;
export const MAX_Y = 63;
const MAX_SIZE = 128;
// "large" is no longer offered for new worlds; older large worlds keep it.
export const SIZES = { small: 28, medium: 48, large: 64, open: 128 };
// Block types by name. Their numbers, colours, shapes and light are in
// blocks.js; 0 to 7 are the natural materials and amber.
export const GLASS = blockNumber("glass"),
  DOOR = blockNumber("door"),
  DOOR_OPEN = blockNumber("door_open"),
  PLANKS = blockNumber("planks"),
  BENCH = blockNumber("bench"),
  TORCH = blockNumber("torch"),
  BED = blockNumber("bed"),
  COAL = blockNumber("coal_ore"),
  WOOL = blockNumber("wool"),
  FARMLAND = blockNumber("farmland"),
  SNOW = blockNumber("snow"),
  ICE = blockNumber("ice"),
  CACTUS = blockNumber("cactus"),
  IRON_ORE = blockNumber("iron_ore"),
  GOLD_ORE = blockNumber("gold_ore"),
  CRYSTAL_ORE = blockNumber("crystal_ore"),
  GLOWSTONE = blockNumber("glowstone"),
  FLOWER = blockNumber("flower"),
  TALL_GRASS = blockNumber("tall_grass"),
  MUSHROOM = blockNumber("mushroom"),
  CHEST = blockNumber("chest"),
  FURNACE = blockNumber("furnace"),
  STONE_BRICK = blockNumber("stone_brick"),
  // Building shapes: ladders, fences, gates, trapdoors, signs and pots.
  LADDER = blockNumber("ladder"),
  FENCE = blockNumber("fence"),
  GATE = blockNumber("gate"),
  GATE_OPEN = blockNumber("gate_open"),
  TRAPDOOR = blockNumber("trapdoor"),
  TRAPDOOR_OPEN = blockNumber("trapdoor_open"),
  SIGN = blockNumber("sign"),
  POT = blockNumber("pot"),
  // Water: a still source, then flowing water at levels 3, 2 and 1.
  WATER = blockNumber("water"),
  COPPER_ORE = blockNumber("copper_ore"),
  COPPER_BLOCK = blockNumber("copper_block"),
  BEE_NEST = blockNumber("bee_nest"),
  // Lava: a source and its short flow (only deep in the caves of new worlds).
  LAVA = blockNumber("lava"),
  LAVA_FLOW = blockNumber("lava_flow"),
  // A campfire (lit, or put out by the rain), red sand, metal blocks,
  // a lantern and three more flowers.
  CAMPFIRE = blockNumber("campfire"),
  CAMPFIRE_OUT = blockNumber("campfire_out"),
  RED_SAND = blockNumber("red_sand"),
  IRON_BLOCK = blockNumber("iron_block"),
  GOLD_BLOCK = blockNumber("gold_block"),
  LANTERN = blockNumber("lantern"),
  BLUE_FLOWER = blockNumber("blue_flower"),
  WHITE_FLOWER = blockNumber("white_flower"),
  YELLOW_FLOWER = blockNumber("yellow_flower"),
  COBBLESTONE = blockNumber("cobblestone"),
  SAPLING = blockNumber("sapling"),
  TYPES = BLOCKS.length;
// Family offsets are internal; callers use cropBlock, woolBlock, flowBlock and bedBlock.
const CROP_BASE = blockNumber("wheat_0"),
  WOOL_BASE = blockNumber("wool_red"),
  FLOW_BASE = blockNumber("water_flow_3"),
  BED_BASE = blockNumber("bed_orange");
// How much lava a block holds: 2 for a source, 1 for flowing lava.
export const lavaLevel = (type) =>
  type === LAVA ? 2 : type === LAVA_FLOW ? 1 : 0;
export const isLava = (type) => lavaLevel(type) > 0;
export const isLiquid = (type) => isWater(type) || isLava(type);
// How much water a block holds: 4 for a source, 3 to 1 as it flows away.
export const waterLevel = (type) =>
  type === WATER
    ? 4
    : type >= FLOW_BASE && type < FLOW_BASE + 3
      ? 3 - (type - FLOW_BASE)
      : 0;
export const isWater = (type) => waterLevel(type) > 0;
export const flowBlock = (level) =>
  level >= 4 ? WATER : FLOW_BASE + 3 - level;
export const WOOL_COLORS = [
  "red",
  "orange",
  "yellow",
  "green",
  "blue",
  "purple",
  "black",
];
export const woolBlock = (color) => WOOL_BASE + WOOL_COLORS.indexOf(color);
export const BED_COLORS = WOOL_COLORS.filter((color) => color !== "red");
export const bedBlock = (color) => BED_BASE + BED_COLORS.indexOf(color);
export const isBed = (type) =>
  type === BED || (type >= BED_BASE && type < BED_BASE + BED_COLORS.length);
// Gates and trapdoors open and close like doors, one block at a time.
export const OPENS = {
  [GATE]: GATE_OPEN,
  [GATE_OPEN]: GATE,
  [TRAPDOOR]: TRAPDOOR_OPEN,
  [TRAPDOOR_OPEN]: TRAPDOOR,
};
// Small plants drawn as two crossed panels.
export const FLOWERS = [FLOWER, BLUE_FLOWER, WHITE_FLOWER, YELLOW_FLOWER];
export const isPlant = (type) =>
  FLOWERS.includes(type) ||
  type === TALL_GRASS ||
  type === MUSHROOM ||
  type === SAPLING;
export const CROPS = ["wheat", "carrot", "potato"];
export const cropBlock = (crop, stage) =>
  CROP_BASE + CROPS.indexOf(crop) * 4 + stage;
export const cropInfo = (type) =>
  type >= CROP_BASE && type < CROP_BASE + 12
    ? { crop: CROPS[(type - CROP_BASE) >> 2], stage: (type - CROP_BASE) & 3 }
    : null;
// Biel walks through open doors and torches; light passes through the
// blocks that do not fill their whole space. Both come from blocks.js.
export const passable = (type) => BLOCKS[type]?.passable === true;
export const seeThrough = (type) => BLOCKS[type]?.clear === true;
// A whole solid cube: it covers the face of the block next to it.
export const fillsBlock = (type) => {
  const block = BLOCKS[type];
  return !!block && !block.clear && !block.boxes && !block.cross;
};
export const key = (x, y, z) => `${x},${y},${z}`;
// Which way something is, as the map shows it (north is towards -z).
const DIRECTIONS = [
  "north",
  "northeast",
  "east",
  "southeast",
  "south",
  "southwest",
  "west",
  "northwest",
];
export const directionTo = (dx, dz) =>
  DIRECTIONS[
    Math.round(((Math.atan2(dx, -dz) / (Math.PI * 2)) * 8 + 8) % 8) % 8
  ];
function legacyHeight(x, z) {
  return Math.max(
    1,
    Math.floor(
      3 +
        Math.sin(x * 0.19) * 1.7 +
        Math.cos(z * 0.23) * 1.5 +
        Math.sin((x + z) * 0.31) * 0.7,
    ),
  );
}
function legacyGenerate() {
  const blocks = new Map();
  const put = (x, y, z, t) => blocks.set(key(x, y, z), t);
  for (let x = -SIZE; x <= SIZE; x++)
    for (let z = -SIZE; z <= SIZE; z++) {
      let h = height(x, z);
      for (let y = 0; y <= h; y++)
        put(x, y, z, y === h ? (h <= 2 ? 3 : 0) : y < h - 2 ? 2 : 1);
      // Coal hides in the stone a few blocks down.
      for (let y = 1; y < h - 2; y++)
        if ((((x * 7 + y * 13 + z * 31) % 9) + 9) % 9 === 0) put(x, y, z, COAL);
        // A little iron, and on the very bottom a rare blue crystal.
        else if ((((x * 11 + y * 17 + z * 23) % 13) + 13) % 13 === 0)
          put(x, y, z, IRON_ORE);
        else if (y === 1 && (((x * 5 + z * 29) % 61) + 61) % 61 === 0)
          put(x, y, z, CRYSTAL_ORE);
      if (
        h > 3 &&
        Math.abs(x) > 3 &&
        Math.abs(z) > 3 &&
        (x * 137 + z * 311) % 97 === 0
      ) {
        for (let y = h + 1; y < h + 5; y++) put(x, y, z, 4);
        for (let dx = -2; dx <= 2; dx++)
          for (let dz = -2; dz <= 2; dz++)
            for (let dy = 4; dy <= 6; dy++)
              if (Math.abs(dx) + Math.abs(dz) + (dy === 6 ? 1 : 0) < 4)
                put(x + dx, h + dy, z + dz, 5);
      }
    }
  return blocks;
}
const everywhere = () => true;
let terrainHeight = legacyHeight,
  terrainGenerate = legacyGenerate,
  terrainBiome = () => "valley",
  terrainSea = everywhere,
  terrainVillages = () => [];
export const height = (x, z) => terrainHeight(x, z);
export const generate = () => terrainGenerate();
export const biomeAt = (x, z) => terrainBiome(x, z);
// Whether the sea reaches this column. Before generation 4 the sea line
// counted everywhere; from generation 4 only where the island is lower
// than the sea, so caves under the land stay dry below the sea line.
export const isSea = (x, z) => terrainSea(x, z);
// The villages of this world (generation 5): their wells and homes.
export const villageSites = () => terrainVillages();

// Worlds without a seed keep the original valley, so old worlds never change.
// `gen` 2 adds copper, underground lakes, wells and bee nests; older
// seeded worlds keep generation 1 so nothing moves under their buildings.
export function useTerrain({ seed = null, size = null, gen = 1 } = {}) {
  if (!Number.isInteger(seed)) {
    SIZE = 28;
    WATER_LEVEL = 2.2;
    terrainHeight = legacyHeight;
    terrainGenerate = legacyGenerate;
    terrainBiome = () => "valley";
    terrainSea = everywhere;
    terrainVillages = () => [];
    return;
  }
  const t = makeTerrain(seed, SIZES[size] ?? SIZES.medium, gen);
  SIZE = t.size;
  WATER_LEVEL = t.water;
  terrainHeight = t.height;
  terrainGenerate = t.generate;
  terrainBiome = t.biome;
  terrainSea = t.sea;
  terrainVillages = t.villages;
}

// Classic gradient noise with a seeded shuffle.
function makeNoise(seed) {
  let s = seed >>> 0 || 1;
  const rand = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  const perm = [...p, ...p];
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + t * (b - a);
  const grad = (h, x, y, z) => {
    const u = (h & 15) < 8 ? x : y,
      v = (h & 15) < 4 ? y : (h & 15) === 12 || (h & 15) === 14 ? x : z;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  };
  function noise3(x, y, z) {
    const X = Math.floor(x) & 255,
      Y = Math.floor(y) & 255,
      Z = Math.floor(z) & 255;
    x -= Math.floor(x);
    y -= Math.floor(y);
    z -= Math.floor(z);
    const u = fade(x),
      v = fade(y),
      w = fade(z);
    const A = perm[X] + Y,
      AA = perm[A] + Z,
      AB = perm[A + 1] + Z,
      B = perm[X + 1] + Y,
      BA = perm[B] + Z,
      BB = perm[B + 1] + Z;
    return lerp(
      lerp(
        lerp(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u),
        lerp(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u),
        v,
      ),
      lerp(
        lerp(
          grad(perm[AA + 1], x, y, z - 1),
          grad(perm[BA + 1], x - 1, y, z - 1),
          u,
        ),
        lerp(
          grad(perm[AB + 1], x, y - 1, z - 1),
          grad(perm[BB + 1], x - 1, y - 1, z - 1),
          u,
        ),
        v,
      ),
      w,
    );
  }
  return { noise3, noise2: (x, z) => noise3(x, 0.5, z) };
}
const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// A repeatable number from 0 to 1 for a spot in the world.
const spot = (seed, x, z, salt = 0) => {
  let h =
    (seed ^ (x * 374761393) ^ (z * 668265263) ^ (salt * 1274126177)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// The island for new worlds: biomes, hills, caves and plants.
export function makeTerrain(seed, size, gen = 1) {
  const extras = gen >= 2,
    // Generation 3: lava deep down, red sand and more kinds of flowers.
    third = gen >= 3,
    // Generation 4: cave mouths, big caverns and mushrooms in the dark.
    fourth = gen >= 4,
    // Generation 5: villages with houses, a well, a farm and villagers.
    fifth = gen >= 5;
  const n = makeNoise(seed),
    SEA = 12;
  const fbm = (x, z) =>
    n.noise2(x, z) * 0.6 +
    n.noise2(x * 2.1, z * 2.1) * 0.3 +
    n.noise2(x * 4.3, z * 4.3) * 0.1;
  function height(x, z) {
    const edge = smoothstep(0.74, 1, Math.max(Math.abs(x), Math.abs(z)) / size);
    const hills = Math.max(0, fbm(x * 0.012 + 40, z * 0.012 + 40));
    const h = 17 + fbm(x * 0.03, z * 0.03) * 5 + hills * hills * 40 - edge * 14;
    return Math.max(3, Math.min(48, Math.floor(h)));
  }
  function biome(x, z) {
    const h = height(x, z);
    if (h <= SEA + 1) return "beach";
    const temp = n.noise2(x * 0.02 + 300, z * 0.02),
      moist = n.noise2(x * 0.02 - 500, z * 0.02 + 200);
    if (h >= 30 || temp < -0.34) return "snow";
    if (temp > 0.2 && moist < 0.05) return "desert";
    if (moist > 0.22 && h < SEA + 5) return "swamp";
    if (moist > -0.02) return "forest";
    return "plains";
  }
  function generate() {
    const blocks = new Map();
    // Wells, ruins and cabins keep out of the villages (generation 5).
    const inVillage = (x, z, room) =>
      villages().some(
        (v) => Math.max(Math.abs(x - v.x), Math.abs(z - v.z)) <= VILLAGE + room,
      );
    const put = (x, y, z, t) => blocks.set(key(x, y, z), t);
    const tree = (x, h, z, kind) => {
      const tall = 4 + Math.floor(spot(seed, x, z, 7) * 2);
      for (let y = h + 1; y <= h + tall; y++) put(x, y, z, 4);
      for (let dx = -2; dx <= 2; dx++)
        for (let dz = -2; dz <= 2; dz++)
          for (let dy = tall - 2; dy <= tall + 1; dy++) {
            const r =
              kind === "spruce"
                ? Math.max(0, 2 - (dy - tall + 2) * 0.7)
                : 2.2 - (dy === tall + 1 ? 1 : 0);
            if (
              Math.abs(dx) + Math.abs(dz) <= r &&
              !(dx === 0 && dz === 0 && dy <= tall)
            )
              if (!blocks.has(key(x + dx, h + dy, z + dz)))
                put(x + dx, h + dy, z + dz, 5);
          }
      // Some oaks carry a bee nest on the side of the trunk.
      if (extras && kind === "oak" && spot(seed, x, z, 11) < 0.25)
        put(x + 1, h + tall - 2, z, BEE_NEST);
    };
    for (let x = -size; x <= size; x++)
      for (let z = -size; z <= size; z++) {
        const h = height(x, z),
          b = biome(x, z);
        const sandy = b === "beach" || b === "desert";
        for (let y = 0; y <= h; y++) {
          // Winding tunnels below ground. Before generation 4 they kept
          // clear of the sea line, where the sea used to show through.
          if (
            y >= 2 &&
            y <= h - 4 &&
            (fourth || y <= SEA - 2 || y >= SEA + 1)
          ) {
            const a = n.noise3(x * 0.06, y * 0.09, z * 0.06),
              c = n.noise3(x * 0.06 + 50, y * 0.09, z * 0.06 + 50);
            if (a * a + c * c < 0.012) continue;
            // Big caverns, low down where the tunnels meet.
            if (
              fourth &&
              y >= 3 &&
              y <= h - 7 &&
              y <= 14 &&
              n.noise3(x * 0.045 + 200, y * 0.11, z * 0.045 - 200) >
                CAVERN - (y < 6 ? 0.04 : 0)
            )
              continue;
          }
          let t = 2;
          const sand =
            third &&
            b === "desert" &&
            n.noise2(x * 0.05 + 77, z * 0.05 - 33) > 0.15
              ? RED_SAND
              : 3;
          if (y === h) t = sandy ? sand : b === "snow" ? SNOW : 0;
          else if (y >= h - 3) t = sandy ? sand : 1;
          else if (y > 0) {
            // Ores: deeper means rarer and shinier.
            const o = spot(seed, x * 31 + y, z, 1);
            if (o < 0.06) t = COAL;
            else if (o < 0.085 && y < 16) t = IRON_ORE;
            else if (o < 0.095 && y < 9) t = GOLD_ORE;
            else if (o < 0.1 && y < 6) t = CRYSTAL_ORE;
            else if (o < 0.104 && y < 11) t = GLOWSTONE;
            else if (extras && o < 0.124 && y < 20) t = COPPER_ORE;
          }
          put(x, y, z, t);
        }
        // Frozen water in the snow, plants and trees on land.
        if (h < SEA && b === "snow") put(x, SEA, z, ICE);
        if (h <= SEA || !blocks.has(key(x, h, z))) continue;
        const r = spot(seed, x, z, 2);
        const clear = Math.abs(x) < size - 3 && Math.abs(z) < size - 3;
        if (b === "forest" && r < 0.045 && clear) tree(x, h, z, "oak");
        else if (b === "plains" && r < 0.012 && clear) tree(x, h, z, "oak");
        else if (b === "swamp" && r < 0.03 && clear) tree(x, h, z, "oak");
        else if (b === "snow" && r < 0.03 && clear) tree(x, h, z, "spruce");
        else if (b === "desert" && r < 0.02)
          for (let y = h + 1; y <= h + 2 + (r < 0.01); y++)
            put(x, y, z, CACTUS);
        else if ((b === "plains" || b === "forest") && r < 0.12)
          put(
            x,
            h + 1,
            z,
            r >= 0.05
              ? TALL_GRASS
              : third
                ? FLOWERS[Math.floor(spot(seed, x, z, 15) * 4)]
                : FLOWER,
          );
        else if (b === "swamp" && r < 0.12) put(x, h + 1, z, MUSHROOM);
      }
    if (fourth) caveMouths(blocks, seed, size, height, biome, SEA);
    if (extras) {
      // Underground lakes: a layer of water on the floor of some caves.
      for (let x = -size; x <= size; x++)
        for (let z = -size; z <= size; z++) {
          if (n.noise2(x * 0.045 + 900, z * 0.045 - 900) < 0.3) continue;
          const h = height(x, z);
          for (let y = 3; y <= Math.min(SEA - 3, h - 5); y++)
            if (
              !blocks.has(key(x, y, z)) &&
              blocks.has(key(x, y - 1, z)) &&
              !isWater(blocks.get(key(x, y - 1, z)))
            ) {
              put(x, y, z, WATER);
              break;
            }
        }
      // Lava pools on the floor of the deepest caves (generation 3).
      if (third)
        for (let x = -size; x <= size; x++)
          for (let z = -size; z <= size; z++) {
            if (n.noise2(x * 0.05 - 700, z * 0.05 + 700) < 0.35) continue;
            if (Math.hypot(x, z) < 12) continue;
            for (let y = 2; y <= 3; y++)
              if (
                !blocks.has(key(x, y, z)) &&
                blocks.has(key(x, y - 1, z)) &&
                !isLiquid(blocks.get(key(x, y - 1, z)))
              ) {
                put(x, y, z, LAVA);
                break;
              }
          }
      // Mushrooms grow on the stone floor of the caves (generation 4).
      if (fourth)
        for (let x = -size; x <= size; x++)
          for (let z = -size; z <= size; z++) {
            const h = height(x, z);
            for (let y = 3; y <= h - 3; y++)
              if (
                !blocks.has(key(x, y, z)) &&
                blocks.get(key(x, y - 1, z)) === 2 &&
                spot(seed, x * 7 + y, z, 16) < 0.035
              )
                put(x, y, z, MUSHROOM);
          }
      // Wells in the plains: a stone ring with water, posts and a roof.
      for (let cx = -size + 18; cx < size - 6; cx += 24)
        for (let cz = -size + 18; cz < size - 6; cz += 24) {
          const x = cx + Math.floor(spot(seed, cx, cz, 12) * 8),
            z = cz + Math.floor(spot(seed, cz, cx, 13) * 8),
            h = height(x, z);
          if (biome(x, z) !== "plains" || spot(seed, x, z, 14) > 0.6) continue;
          if (h <= SEA + 1 || inVillage(x, z, 2)) continue;
          well(blocks, x, z, h);
        }
    }
    // Ruins and cabins, each with a treasure chest.
    for (let cx = -size + 6; cx < size - 6; cx += 24)
      for (let cz = -size + 6; cz < size - 6; cz += 24) {
        const x = cx + Math.floor(spot(seed, cx, cz, 5) * 14),
          z = cz + Math.floor(spot(seed, cz, cx, 6) * 14),
          b = biome(x, z),
          h = height(x, z);
        if (h <= SEA + 1 || spot(seed, x, z, 8) > 0.55) continue;
        if (inVillage(x, z, 3)) continue;
        const cabin = b === "forest" || b === "plains";
        for (let dx = -2; dx <= 2; dx++)
          for (let dz = -2; dz <= 2; dz++) {
            for (let y = h + 1; y <= h + 5; y++)
              blocks.delete(key(x + dx, y, z + dz));
            put(x + dx, h, z + dz, cabin ? PLANKS : STONE_BRICK);
            const wall = Math.abs(dx) === 2 || Math.abs(dz) === 2;
            if (!wall) continue;
            // Ruins have broken walls; cabins have a door and a window.
            const top = cabin
              ? 3
              : 1 + Math.floor(spot(seed, x + dx, z + dz, 9) * 3);
            for (let y = h + 1; y <= h + top; y++)
              put(x + dx, y, z + dz, cabin ? PLANKS : STONE_BRICK);
          }
        if (cabin) {
          for (let dx = -2; dx <= 2; dx++)
            for (let dz = -2; dz <= 2; dz++) put(x + dx, h + 4, z + dz, 4);
          put(x, h + 1, z + 2, DOOR);
          put(x, h + 2, z + 2, DOOR);
          put(x + 2, h + 2, z, GLASS);
          put(x - 1, h + 1, z - 1, BED);
          put(x + 1, h + 1, z - 1, TORCH);
        }
        put(x + (cabin ? 1 : 0), h + 1, z + (cabin ? 1 : 0), CHEST);
      }
    for (const v of villages()) village(blocks, v);
    return blocks;
  }
  // Where the villages go (generation 5): flat, dry land away from the
  // start, far enough from each other. Found once, the same every time.
  let found = null;
  function villages() {
    if (!fifth) return [];
    if (found) return found;
    const want = Math.max(1, Math.round(size / 32)),
      reach = size - 12,
      spots = [];
    for (let x = -reach; x <= reach; x += 4)
      for (let z = -reach; z <= reach; z += 4) {
        if (Math.hypot(x, z) < 14) continue;
        const b = biome(x, z);
        if (b !== "plains" && b !== "forest") continue;
        let low = Infinity,
          high = -Infinity;
        for (let dx = -VILLAGE; dx <= VILLAGE; dx += 2)
          for (let dz = -VILLAGE; dz <= VILLAGE; dz += 2) {
            const h = height(x + dx, z + dz);
            low = Math.min(low, h);
            high = Math.max(high, h);
          }
        // Bumpier land only serves when there is nowhere flatter.
        if (low <= SEA + 1 || high - low > 5) continue;
        spots.push({ x, z, rough: high - low + spot(seed, x, z, 17) });
      }
    spots.sort((a, b) => a.rough - b.rough);
    found = [];
    for (const s of spots) {
      if (found.length >= want) break;
      if (found.length && s.rough >= 4) break;
      if (found.some((v) => Math.hypot(s.x - v.x, s.z - v.z) < 34)) continue;
      const y = height(s.x, s.z);
      found.push({
        x: s.x,
        z: s.z,
        y,
        // Each villager waits outside the door of his house.
        homes: VILLAGE_HOUSES.map(([dx, dz, door], i) => ({
          x: s.x + dx,
          z: s.z + dz + door * 3,
          y: y + 1,
          job: VILLAGE_JOBS[i],
        })),
      });
    }
    return found;
  }
  // A village: level ground, a cobblestone square with a well, three
  // houses (one with a bench and a furnace), lamp posts and a wheat farm.
  function village(blocks, v) {
    const put = (x, y, z, t) => blocks.set(key(x, y, z), t),
      H = v.y,
      R = VILLAGE + 1;
    for (let dx = -R; dx <= R; dx++)
      for (let dz = -R; dz <= R; dz++) {
        const x = v.x + dx,
          z = v.z + dz;
        for (let y = H + 1; y <= H + 16; y++) blocks.delete(key(x, y, z));
        for (let y = Math.min(height(x, z), H - 3); y < H; y++)
          put(x, y, z, y >= H - 2 ? 1 : 2);
        put(x, H, z, Math.abs(dx) <= 1 || Math.abs(dz) <= 1 ? COBBLESTONE : 0);
      }
    well(blocks, v.x, v.z, H);
    VILLAGE_HOUSES.forEach(([dx, dz, door], i) => {
      const x = v.x + dx,
        z = v.z + dz;
      for (let ax = -2; ax <= 2; ax++)
        for (let az = -2; az <= 2; az++) {
          put(x + ax, H, z + az, PLANKS);
          if (Math.abs(ax) === 2 || Math.abs(az) === 2)
            for (let y = H + 1; y <= H + 3; y++)
              put(
                x + ax,
                y,
                z + az,
                Math.abs(ax) === 2 && Math.abs(az) === 2 ? 4 : PLANKS,
              );
          put(x + ax, H + 4, z + az, 4);
        }
      put(x, H + 1, z + door * 2, DOOR);
      put(x, H + 2, z + door * 2, DOOR);
      for (const side of [-1, 1]) put(x + side * 2, H + 2, z, GLASS);
      put(x - 1, H + 1, z - door, BED);
      put(x - 1, H + 1, z + door, TORCH);
      if (i === 0) put(x + 1, H + 1, z - door, CHEST);
      if (i === 1) {
        put(x + 1, H + 1, z - door, BENCH);
        put(x + 1, H + 1, z, FURNACE);
      }
    });
    // Lamp posts on the corners of the square.
    for (const [dx, dz] of [
      [-2, 2],
      [2, -2],
    ]) {
      put(v.x + dx, H + 1, v.z + dz, FENCE);
      put(v.x + dx, H + 2, v.z + dz, LANTERN);
    }
    // The farm: farmland around a pool, with wheat growing.
    const fx = v.x + 5,
      fz = v.z + 5;
    for (let ax = -2; ax <= 2; ax++)
      for (let az = -2; az <= 2; az++) {
        if (!ax && !az) {
          put(fx, H, fz, WATER);
          continue;
        }
        put(fx + ax, H, fz + az, FARMLAND);
        put(
          fx + ax,
          H + 1,
          fz + az,
          cropBlock("wheat", Math.floor(spot(seed, fx + ax, fz + az, 18) * 4)),
        );
      }
  }
  const water = SEA + 0.2;
  return {
    size,
    water,
    height,
    biome,
    generate,
    sea: fourth ? (x, z) => height(x, z) < water : everywhere,
    villages,
  };
}

// A village spans this many blocks each way from its well.
const VILLAGE = 8;
// The houses around the square: where they stand and which way the door
// faces (+1 south, -1 north, toward the square).
const VILLAGE_HOUSES = [
  [-5, -5, 1],
  [5, -5, 1],
  [-5, 5, -1],
];
const VILLAGE_JOBS = ["farmer", "smith", "shepherd"];

// A well: a stone ring with water, posts and a roof.
function well(blocks, x, z, h) {
  const put = (x, y, z, t) => blocks.set(key(x, y, z), t);
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++) {
      for (let y = h + 1; y <= h + 6; y++)
        blocks.delete(key(x + dx, y, z + dz));
      const middle = dx === 0 && dz === 0;
      for (let y = h - 3; y <= h + 1; y++)
        if (!middle || y === h - 3) put(x + dx, y, z + dz, STONE_BRICK);
        else if (y <= h) put(x + dx, y, z + dz, WATER);
      if (dx && dz)
        for (let y = h + 2; y <= h + 3; y++) put(x + dx, y, z + dz, FENCE);
      put(x + dx, h + 4, z + dz, PLANKS);
    }
}

// How rare the big caverns are: higher means fewer and smaller.
const CAVERN = 0.34;

// Cave mouths: sloping tunnels from the surface down into the caves, so
// they can be found without digging. Plants on top go with the ground;
// a block with a tree trunk on it stays, so no tree is left floating.
function caveMouths(blocks, seed, size, height, biome, sea) {
  const LOG = 4;
  for (let cx = -size + 10; cx < size - 10; cx += 22)
    for (let cz = -size + 10; cz < size - 10; cz += 22) {
      if (spot(seed, cx, cz, 20) > 0.6) continue;
      const x0 = cx + Math.floor(spot(seed, cx, cz, 21) * 12),
        z0 = cz + Math.floor(spot(seed, cz, cx, 22) * 12),
        h0 = height(x0, z0);
      if (h0 < sea + 4 || biome(x0, z0) === "beach") continue;
      if (Math.hypot(x0, z0) < 8) continue;
      let px = x0,
        py = h0 + 0.5,
        pz = z0,
        yaw = spot(seed, x0, z0, 23) * Math.PI * 2;
      const length = 24 + Math.floor(spot(seed, x0, z0, 24) * 16);
      for (let i = 0; i < length && py > 4; i++) {
        for (let dx = -2; dx <= 2; dx++)
          for (let dz = -2; dz <= 2; dz++)
            for (let dy = -2; dy <= 2; dy++) {
              const x = Math.round(px) + dx,
                y = Math.round(py) + dy,
                z = Math.round(pz) + dz;
              if ((dx * dx + dz * dz) / 2.6 + (dy * dy) / 1.7 > 1) continue;
              if (y < 2 || Math.abs(x) > size - 2 || Math.abs(z) > size - 2)
                continue;
              const top = height(x, z);
              if (y > top) continue;
              if (blocks.get(key(x, y + 1, z)) === LOG) continue;
              blocks.delete(key(x, y, z));
              if (y === top) blocks.delete(key(x, y + 1, z));
            }
        px += Math.sin(yaw);
        pz += Math.cos(yaw);
        py -= 0.6;
        yaw += (spot(seed, x0 + i, z0, 25) - 0.5) * 0.7;
      }
    }
}

// A dry place to start, as close to the middle of the world as possible.
// `free(x, z)` can reject spots (for example under a tree).
export function findSpawn(free = () => true) {
  for (let r = 0; r <= SIZE; r++)
    for (let x = -r; x <= r; x++)
      for (const z of r ? [-r, r] : [0])
        for (const [cx, cz] of [
          [x, z],
          [z, x],
        ])
          if (height(cx, cz) > WATER_LEVEL && free(cx, cz)) return [cx, cz];
  return [0, 0];
}

// Real water: under the sea line with open sky above (caves stay dry).
export function inWater(blocks, x, y, z) {
  const bx = Math.round(x),
    bz = Math.round(z);
  if (isWater(blocks.get(key(bx, Math.floor(y + 0.5), bz)))) return true;
  if (y >= WATER_LEVEL || !isSea(bx, bz)) return false;
  for (let yy = Math.floor(y + 0.5); yy <= Math.floor(WATER_LEVEL); yy++) {
    const t = blocks.get(key(bx, yy, bz));
    if (t !== undefined && !passable(t)) return false;
  }
  return true;
}

// Whether Biel's body at this height is in lava.
export const inLava = (blocks, x, y, z) =>
  isLava(blocks.get(key(Math.round(x), Math.floor(y + 0.5), Math.round(z))));

function solid(blocks, x, y, z) {
  const cx = Math.floor(x + 0.5),
    cy = Math.floor(y + 0.5),
    cz = Math.floor(z + 0.5);
  const type = blocks.get(key(cx, cy, cz));
  if (type === undefined || passable(type)) return false;
  // Slabs and stairs: only their boxes are in the way.
  const block = BLOCKS[type];
  if (!block.solid) return true;
  return block.boxes.some(
    ([w, h, d, ox, oy, oz]) =>
      Math.abs(x - cx - ox) <= w / 2 &&
      Math.abs(y - cy - oy) <= h / 2 &&
      Math.abs(z - cz - oz) <= d / 2,
  );
}
// Stairs turned so their high step is on the far side, seen from a walker
// facing (fx, fz). Any other block stays as it is.
export function turnedFor(type, fx, fz) {
  const id = BLOCKS[type]?.id;
  if (!id?.endsWith("_stairs")) return type;
  const turn =
    Math.abs(fx) > Math.abs(fz)
      ? fx > 0
        ? "_east"
        : "_west"
      : fz > 0
        ? "_south"
        : "";
  return blockNumber(id + turn);
}
// Opens or closes the whole vertical door at x,y,z. Returns the keys changed.
export function toggleDoor(blocks, x, y, z) {
  const isDoor = (t) => t === DOOR || t === DOOR_OPEN;
  if (!isDoor(blocks.get(key(x, y, z)))) return [];
  const next = blocks.get(key(x, y, z)) === DOOR ? DOOR_OPEN : DOOR;
  let bottom = y;
  while (isDoor(blocks.get(key(x, bottom - 1, z)))) bottom--;
  const changed = [];
  for (let h = bottom; isDoor(blocks.get(key(x, h, z))); h++) {
    blocks.set(key(x, h, z), next);
    changed.push(key(x, h, z));
  }
  return changed;
}
export function collides(blocks, p) {
  for (const x of [p.x - 0.27, p.x + 0.27])
    for (const z of [p.z - 0.27, p.z + 0.27])
      for (const y of [p.y + 0.05, p.y + 0.85, p.y + 1.65])
        if (solid(blocks, x, y, z)) return true;
  return false;
}
// Every block Biel changed, one entry a place. An Open world dug and built
// for many hours stays well under this (about 5 MB at the limit).
export const MAX_EDITS = 300000;
export function validateSave(raw, size = SIZE) {
  if (
    !raw ||
    raw.version !== 1 ||
    !Array.isArray(raw.edits) ||
    raw.edits.length > MAX_EDITS
  )
    return null;
  const edits = raw.edits.filter(
    (e) =>
      Array.isArray(e) &&
      e.length === 4 &&
      e.slice(0, 3).every(Number.isInteger) &&
      Math.abs(e[0]) <= size &&
      Math.abs(e[2]) <= size &&
      e[1] >= 1 &&
      e[1] <= MAX_Y &&
      (e[3] === null || (Number.isInteger(e[3]) && e[3] >= 0 && e[3] < TYPES)),
  );
  return edits;
}
export function validatePlayer(raw) {
  if (!raw) return null;
  const { x, y, z, yaw, pitch, firstPerson, boat } = raw;
  if (![x, y, z, yaw, pitch].every(Number.isFinite)) return null;
  if (
    Math.abs(x) > MAX_SIZE ||
    Math.abs(z) > MAX_SIZE ||
    y < 0.5 ||
    y > MAX_Y + 10
  )
    return null;
  return {
    x,
    y,
    z,
    yaw,
    pitch: Math.max(-0.25, Math.min(1.15, pitch)),
    firstPerson: firstPerson === true,
    boat: boat === true,
  };
}
