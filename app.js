const CATALOG_TEMPLATES = [
  // Phones (10 distinct items)
  { prefix: "Galaxy Note", category: "Phones", basePrice: 13500, badge: "PHONE", color: "#2563eb" },
  { prefix: "Pixel Lite 5G", category: "Phones", basePrice: 16200, badge: "5G", color: "#1d4ed8" },
  { prefix: "Redmi Turbo", category: "Phones", basePrice: 11800, badge: "PHONE", color: "#3b82f6" },
  { prefix: "Tecno Camon", category: "Phones", basePrice: 14400, badge: "CAM", color: "#0284c7" },
  { prefix: "Infinix Zero", category: "Phones", basePrice: 12900, badge: "PRO", color: "#0369a1" },
  { prefix: "iPad Air Mini", category: "Phones", basePrice: 24500, badge: "TABLET", color: "#0ea5e9" },
  { prefix: "Tab S9 Kids", category: "Phones", basePrice: 10900, badge: "KIDS", color: "#06b6d4" },
  { prefix: "Rugged Field Phone", category: "Phones", basePrice: 17800, badge: "IP68", color: "#1e40af" },
  { prefix: "Foldable Pocket", category: "Phones", basePrice: 28900, badge: "FOLD", color: "#4f46e5" },
  { prefix: "Creator Slate 12", category: "Phones", basePrice: 21400, badge: "SLATE", color: "#2563eb" },

  // Electronics (10 distinct items)
  { prefix: "Studio ANC Headphones", category: "Electronics", basePrice: 3400, badge: "AUDIO", color: "#7c3aed" },
  { prefix: "Pro Buds Max", category: "Electronics", basePrice: 1650, badge: "BUDS", color: "#6d28d9" },
  { prefix: "AMOLED Sport Watch", category: "Electronics", basePrice: 2950, badge: "WATCH", color: "#0d9488" },
  { prefix: "Mechanical RGB Keyboard", category: "Electronics", basePrice: 3800, badge: "KEYS", color: "#9333ea" },
  { prefix: "GaN 65W Fast Charger", category: "Electronics", basePrice: 1850, badge: "65W", color: "#0f766e" },
  { prefix: "Solar Powerbank 30K", category: "Electronics", basePrice: 3100, badge: "30K", color: "#15803d" },
  { prefix: "Portable Bass Speaker", category: "Electronics", basePrice: 2700, badge: "BASS", color: "#5b21b6" },
  { prefix: "4K Webcam Pro", category: "Electronics", basePrice: 3250, badge: "4K", color: "#115e59" },
  { prefix: "Wireless Gaming Mouse", category: "Electronics", basePrice: 1750, badge: "MOUSE", color: "#6b21a8" },
  { prefix: "Smart TV Stick", category: "Electronics", basePrice: 2400, badge: "TV", color: "#0e7490" },

  // Fashion (10 distinct items)
  { prefix: "Trail Running Shoes", category: "Fashion", basePrice: 2350, badge: "SHOES", color: "#ea580c" },
  { prefix: "Fleece Zip Hoodie", category: "Fashion", basePrice: 1650, badge: "HOODIE", color: "#dc2626" },
  { prefix: "Canvas Sling Bag", category: "Fashion", basePrice: 1250, badge: "BAG", color: "#c2410c" },
  { prefix: "Polarized Aviators", category: "Fashion", basePrice: 950, badge: "SUN", color: "#b45309" },
  { prefix: "Slim Chino Trousers", category: "Fashion", basePrice: 1700, badge: "PANTS", color: "#9a3412" },
  { prefix: "Leather Weekender", category: "Fashion", basePrice: 3600, badge: "DUFFEL", color: "#7c2d12" },
  { prefix: "Ribbed Polo Shirt", category: "Fashion", basePrice: 1150, badge: "POLO", color: "#e11d48" },
  { prefix: "Court Sneakers", category: "Fashion", basePrice: 2100, badge: "COURT", color: "#f97316" },
  { prefix: "Ankle Crew Socks (6-Pack)", category: "Fashion", basePrice: 650, badge: "SOCKS", color: "#be123c" },
  { prefix: "Windbreaker Jacket", category: "Fashion", basePrice: 2450, badge: "JACKET", color: "#991b1b" },

  // Home & Kitchen (10 distinct items)
  { prefix: "Gooseneck Kettle", category: "Home", basePrice: 1950, badge: "KETTLE", color: "#d97706" },
  { prefix: "Ceramic Dutch Oven", category: "Home", basePrice: 3400, badge: "OVEN", color: "#4b5563" },
  { prefix: "Digital Air Fryer 6L", category: "Home", basePrice: 5800, badge: "FRYER", color: "#b45309" },
  { prefix: "Espresso Pour Maker", category: "Home", basePrice: 2650, badge: "COFFEE", color: "#78350f" },
  { prefix: "Knife Block Set", category: "Home", basePrice: 2200, badge: "KNIVES", color: "#374151" },
  { prefix: "Glass Storage Jars (5pc)", category: "Home", basePrice: 1450, badge: "JARS", color: "#047857" },
  { prefix: "Handheld Garment Steamer", category: "Home", basePrice: 2150, badge: "STEAM", color: "#0f766e" },
  { prefix: "Silicone Bakeware Kit", category: "Home", basePrice: 1300, badge: "BAKE", color: "#db2777" },
  { prefix: "Insulated Flask 1.2L", category: "Home", basePrice: 1550, badge: "FLASK", color: "#334155" },
  { prefix: "Countertop Blender", category: "Home", basePrice: 3150, badge: "BLEND", color: "#ca8a04" }
];

const FINISHES = ["Obsidian", "Silver", "Sand", "Olive", "Cobalt", "Coral"];
const EDITIONS = ["Standard", "Plus", "Max", "Lite", "Edition X"];

function buildCatalog(count = CATALOG_SIZE) {
  return Array.from({ length: count }, (_, index) => {
    const id = index + 1;
    const tpl = CATALOG_TEMPLATES[index % CATALOG_TEMPLATES.length];
    const finish = FINISHES[Math.floor(index / CATALOG_TEMPLATES.length) % FINISHES.length];
    const edition = EDITIONS[Math.floor(index / (CATALOG_TEMPLATES.length * FINISHES.length)) % EDITIONS.length];
    const price = tpl.basePrice + ((id * 137) % 6500);
    const discountPct = 15 + (id % 31);
    const oldPrice = Math.round(price / (1 - discountPct / 100));
    const name = `${tpl.prefix} ${finish} ${edition} #${id}`;

    return {
      id,
      name,
      category: tpl.category,
      price,
      oldPrice,
      discount: `-${discountPct}%`,
      img: makeProductIllustration(tpl.badge, `${finish} #${id}`, tpl.color)
    };
  });
}
