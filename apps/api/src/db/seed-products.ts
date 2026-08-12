import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { products, product_categories } from './schema';

/** Number of random products generated per category. */
const PRODUCTS_PER_CATEGORY = 500;

/** Max number of product rows inserted per `INSERT` statement. */
const BATCH_SIZE = 500;

/** Placeholder body text used as the `description` for every seeded product. */
const DESCRIPTION =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore ' +
  'et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut ' +
  'aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse ' +
  'cillum dolore eu fugiat nulla pariatur.';

/** Pool of fake brand names used to build random product names. */
const BRANDS = [
  'Zenlyte', 'Corvex', 'Nimbus', 'Orbex', 'Vantage', 'Halcyon', 'Kinetix', 'Solace',
  'Meridian', 'Trueform', 'Ampli', 'Novaris', 'Sturdy', 'Brightline', 'Foundry',
];

/** Pool of colour names used to build random product `attributes.colours`. */
const COLOURS = [
  'Black', 'White', 'Silver', 'Space Grey', 'Midnight Blue', 'Red', 'Green', 'Rose Gold', 'Graphite', 'Ivory',
];

/**
 * Describes one seedable product category: the name persisted to
 * {@link product_categories}, name-building vocabulary, and the pools used
 * to generate that category's `features` and unique `attributes`.
 */
type Category = {
  name: string;
  baseNames: string[];
  features: string[];
  uniqueAttributes: Record<string, string[]>;
};

/** All categories seeded into the database, each with its own naming and attribute pools. */
const CATEGORIES: Category[] = [
  { name: 'Smartphones', baseNames: ['Pulse', 'Nova', 'Aero', 'Zenith'],
    features: ['waterproof', 'fast charging', 'wireless charging', 'face unlock', 'dual SIM', '5G'],
    uniqueAttributes: { storage: ['64GB', '128GB', '256GB', '512GB'], screenSize: ['5.8in', '6.1in', '6.7in'] } },
  { name: 'Laptops', baseNames: ['Voyager', 'Summit', 'Edge', 'Quantum'],
    features: ['backlit keyboard', 'fingerprint reader', 'fast charging', 'touchscreen', 'all-day battery'],
    uniqueAttributes: { storage: ['256GB SSD', '512GB SSD', '1TB SSD'], ram: ['8GB', '16GB', '32GB'] } },
  { name: 'Desktop Computers', baseNames: ['Forge', 'Titan', 'Core', 'Apex'],
    features: ['RGB lighting', 'tool-less case', 'liquid cooling', 'expandable storage'],
    uniqueAttributes: { storage: ['512GB SSD', '1TB SSD', '2TB HDD'], processor: ['6-core', '8-core', '12-core'] } },
  { name: 'Tablets', baseNames: ['Slate', 'Canvas', 'Aria', 'Flex'],
    features: ['stylus support', 'fast charging', 'face unlock', 'split-screen multitasking'],
    uniqueAttributes: { storage: ['64GB', '128GB', '256GB'], screenSize: ['8in', '10.5in', '12.9in'] } },
  { name: 'Monitors', baseNames: ['Vista', 'Clarity', 'Prism', 'Horizon'],
    features: ['anti-glare', 'adjustable stand', 'built-in speakers', 'HDR support'],
    uniqueAttributes: { resolution: ['1080p', '1440p', '4K'], refreshRate: ['60Hz', '144Hz', '240Hz'] } },
  { name: 'Keyboards & Mice', baseNames: ['Click', 'Glide', 'Swift', 'Precision'],
    features: ['hot-swappable switches', 'programmable buttons', 'ergonomic design', 'quiet keys'],
    uniqueAttributes: { connectivity: ['wired', '2.4GHz wireless', 'Bluetooth'], switchType: ['linear', 'tactile', 'clicky'] } },
  { name: 'Headphones & Earbuds', baseNames: ['Echo', 'Resonance', 'Drift', 'Ambience'],
    features: ['active noise cancellation', 'wireless charging', 'sweat resistant', 'touch controls'],
    uniqueAttributes: { batteryLife: ['8hrs', '20hrs', '30hrs'], connectivity: ['Bluetooth 5.0', 'Bluetooth 5.3', 'wired'] } },
  { name: 'Smart Speakers', baseNames: ['Resound', 'Chime', 'Wave', 'Ember'],
    features: ['voice assistant', 'multi-room audio', 'smart home hub', 'water resistant'],
    uniqueAttributes: { connectivity: ['WiFi', 'Bluetooth', 'WiFi + Bluetooth'], power: ['wired', 'battery-powered'] } },
  { name: 'Wearables', baseNames: ['Vital', 'Orbit', 'Stride', 'Loop'],
    features: ['heart-rate monitor', 'GPS', 'sleep tracking', 'waterproof', 'always-on display'],
    uniqueAttributes: { batteryLife: ['1 day', '5 days', '14 days'], waterResistance: ['3ATM', '5ATM', '10ATM'] } },
  { name: 'Networking Equipment', baseNames: ['Link', 'Mesh', 'Relay', 'Gateway'],
    features: ['dual-band', 'parental controls', 'guest network', 'MU-MIMO'],
    uniqueAttributes: { connectivity: ['WiFi 5', 'WiFi 6', 'WiFi 6E'], maxSpeed: ['600Mbps', '1.2Gbps', '3Gbps'] } },
  { name: 'External Storage & Drives', baseNames: ['Vault', 'Archive', 'Cache', 'Backup'],
    features: ['shock resistant', 'password protection', 'auto backup', 'compact design'],
    uniqueAttributes: { storage: ['1TB', '2TB', '4TB', '8TB'], interface: ['USB-C', 'USB 3.0', 'Thunderbolt'] } },
  { name: 'Graphics Cards', baseNames: ['Blaze', 'Vortex', 'Surge', 'Radiant'],
    features: ['ray tracing', 'dual fans', 'RGB lighting', 'overclocked'],
    uniqueAttributes: { vram: ['8GB', '12GB', '16GB', '24GB'], interface: ['PCIe 4.0', 'PCIe 5.0'] } },
  { name: 'Processors', baseNames: ['Nucleus', 'Vertex', 'Cascade', 'Ignite'],
    features: ['overclockable', 'integrated graphics', 'low power draw', 'multi-threading'],
    uniqueAttributes: { cores: ['6-core', '8-core', '12-core', '16-core'], clockSpeed: ['3.5GHz', '4.2GHz', '5.0GHz'] } },
  { name: 'Motherboards', baseNames: ['Foundation', 'Circuit', 'Nexus', 'Anchor'],
    features: ['WiFi built-in', 'RGB headers', 'M.2 slots', 'reinforced PCIe slots'],
    uniqueAttributes: { socket: ['AM5', 'LGA1700', 'AM4'], formFactor: ['ATX', 'Micro-ATX', 'Mini-ITX'] } },
  { name: 'Power Supplies', baseNames: ['Volt', 'Ampere', 'Steady', 'Charge'],
    features: ['modular cabling', '80+ Gold certified', 'quiet fan', 'surge protection'],
    uniqueAttributes: { wattage: ['450W', '650W', '850W', '1000W'], efficiency: ['80+ Bronze', '80+ Gold', '80+ Platinum'] } },
  { name: 'PC Cases', baseNames: ['Shell', 'Frame', 'Bastion', 'Chassis'],
    features: ['tempered glass panel', 'tool-less design', 'dust filters', 'cable management'],
    uniqueAttributes: { formFactor: ['ATX', 'Micro-ATX', 'Mini-ITX'], material: ['steel', 'aluminum', 'tempered glass'] } },
  { name: 'Printers & Scanners', baseNames: ['Inkline', 'Pageflow', 'Docuscan', 'Quickprint'],
    features: ['wireless printing', 'duplex printing', 'auto document feeder', 'mobile app support'],
    uniqueAttributes: { resolution: ['600dpi', '1200dpi', '4800dpi'], connectivity: ['USB', 'WiFi', 'WiFi + Bluetooth'] } },
  { name: 'Gaming Consoles', baseNames: ['Arcade', 'Playtime', 'Circuit', 'Reactor'],
    features: ['4K gaming', 'backward compatible', 'cloud saves', 'wireless controller included'],
    uniqueAttributes: { storage: ['512GB', '1TB', '2TB'], resolution: ['1080p', '4K'] } },
  { name: 'Smart Home Devices', baseNames: ['Haven', 'Beacon', 'Guardian', 'Aura'],
    features: ['voice control', 'energy monitoring', 'geofencing', 'app integration'],
    uniqueAttributes: { connectivity: ['WiFi', 'Zigbee', 'WiFi + Zigbee'], compatibility: ['Alexa', 'Google Home', 'Apple HomeKit', 'All'] } },
  { name: 'Cameras & Camcorders', baseNames: ['Shutter', 'Lumen', 'Capture', 'Frame'],
    features: ['image stabilization', 'low-light mode', 'weatherproof body', 'WiFi transfer'],
    uniqueAttributes: { resolution: ['12MP', '24MP', '45MP', '4K video'], storage: ['SD card', '64GB internal', '128GB internal'] } },
];

/**
 * Returns a random integer in the inclusive range `[min, max]`.
 *
 * @param min - Lower bound (inclusive).
 * @param max - Upper bound (inclusive).
 * @returns A random integer between `min` and `max`.
 */
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Picks a single random element from an array.
 *
 * @param items - Array to pick from; must be non-empty.
 * @returns A randomly selected element of `items`.
 */
function randomChoice<T>(items: T[]): T {
  return items[randomInt(0, items.length - 1)];
}

/**
 * Picks a random subset of an array, of random size between `min` and `max`.
 *
 * @param items - Array to sample from.
 * @param min - Minimum number of items to return.
 * @param max - Maximum number of items to return.
 * @returns A shuffled, randomly-sized subset of `items` (capped at `items.length`).
 */
function randomSubset<T>(items: T[], min: number, max: number): T[] {
  const count = Math.min(items.length, randomInt(min, max));
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Generates a plausible-looking model number/suffix (e.g. "X482", "Pro 37")
 * by picking a random template and filling it in.
 *
 * @returns A randomly generated model number string.
 */
function randomModelNumber(): string {
  const templates: Array<() => string> = [
    () => `${randomChoice(['X', 'S', 'Z', 'G', 'R', 'M'])}${randomInt(100, 999)}`,
    () => `Pro ${randomInt(10, 99)}`,
    () => `Mark ${randomChoice(['I', 'II', 'III', 'IV'])}`,
    () => `${randomInt(1, 9)}00S`,
    () => `${randomChoice(['Air', 'Max', 'Plus', 'Lite'])} ${randomInt(2, 9)}`,
  ];
  return randomChoice(templates)();
}

/**
 * Generates a random price string in the `$50`–`$4000` range, formatted
 * with a `.00`, `.50`, or `.99` ending.
 *
 * @returns A decimal price string suitable for the `products.price` column.
 */
function randomPrice(): string {
  const whole = randomInt(50, 4000);
  const roll = Math.random();
  if (roll < 0.15) return `${whole}.50`;
  if (roll < 0.3) return `${whole}.99`;
  return `${whole}.00`;
}

/**
 * Builds a random product name from a brand, one of the category's base
 * names, and a generated model number.
 *
 * @param category - Category to draw the base name from.
 * @returns A generated product name, e.g. "Zenlyte Pulse X482".
 */
function randomProductName(category: Category): string {
  return `${randomChoice(BRANDS)} ${randomChoice(category.baseNames)} ${randomModelNumber()}`;
}

/**
 * Builds the random `attributes` JSON blob for a seeded product: a subset
 * of the category's features, a subset of colours, and one random value
 * per entry in the category's `uniqueAttributes`.
 *
 * @param category - Category whose feature/attribute pools to sample from.
 * @returns The generated attributes object stored in `products.attributes`.
 */
function randomAttributes(category: Category): Record<string, unknown> {
  const uniqueValues = Object.fromEntries(
    Object.entries(category.uniqueAttributes).map(([key, values]) => [key, randomChoice(values)]),
  );
  return {
    features: randomSubset(category.features, 2, 4),
    colours: randomSubset(COLOURS, 2, 4),
    ...uniqueValues,
  };
}

/**
 * Standalone CLI entry point that seeds the database with fake products.
 * Ensures every entry in {@link CATEGORIES} exists in `product_categories`,
 * then inserts {@link PRODUCTS_PER_CATEGORY} randomly generated products per
 * category, in batches of {@link BATCH_SIZE}. Not part of Nest's DI graph.
 *
 * @returns Resolves once all categories and products have been inserted and the pool is closed.
 */
async function main() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL ?? 'postgresql://app:app@localhost:5432/app',
  });
  const db = drizzle(pool);

  const existingCategories = await db
    .select({ id: product_categories.id, name: product_categories.name })
    .from(product_categories);
  const categoryIdByName = new Map(existingCategories.map((c) => [c.name, c.id]));

  const missingCategories = CATEGORIES.filter((c) => !categoryIdByName.has(c.name));
  if (missingCategories.length > 0) {
    const inserted = await db
      .insert(product_categories)
      .values(missingCategories.map((c) => ({ name: c.name })))
      .returning({ id: product_categories.id, name: product_categories.name });
    for (const c of inserted) categoryIdByName.set(c.name, c.id);
  }

  let totalInserted = 0;
  for (const category of CATEGORIES) {
    const categoryId = categoryIdByName.get(category.name)!;

    const rows = Array.from({ length: PRODUCTS_PER_CATEGORY }, () => ({
      categoryId,
      name: randomProductName(category),
      description: DESCRIPTION,
      price: randomPrice(),
      attributes: randomAttributes(category),
    })).map((row) => ({
      category: row.categoryId,
      name: row.name,
      description: row.description,
      price: row.price,
      attributes: row.attributes,
    }));

    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
      const batch = rows.slice(i, i + BATCH_SIZE);
      await db.insert(products).values(batch);
      totalInserted += batch.length;
    }

    console.log(`Seeded ${PRODUCTS_PER_CATEGORY} products for "${category.name}"`);
  }

  console.log(`Done. Inserted ${totalInserted} products across ${CATEGORIES.length} categories.`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
