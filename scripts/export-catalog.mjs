import fs from "node:fs/promises";
import path from "node:path";

const CATALOG_SIZE = 500;

const CATALOG_TEMPLATES = [
  { prefix: "Smartphone", category: "Phones", basePrice: 12500, imgText: "Phone" },
  { prefix: "Android Tablet", category: "Phones", basePrice: 14900, imgText: "Tablet" },
  { prefix: "Wireless Earbuds", category: "Electronics", basePrice: 1400, imgText: "Earbuds" },
  { prefix: "Smart Watch", category: "Electronics", basePrice: 2600, imgText: "Watch" },
  { prefix: "Running Sneakers", category: "Fashion", basePrice: 1950, imgText: "Sneakers" },
  { prefix: "Cotton Hoodie", category: "Fashion", basePrice: 1500, imgText: "Hoodie" },
  { prefix: "Electric Kettle", category: "Home", basePrice: 1350, imgText: "Kettle" },
  { prefix: "Cookware Set", category: "Home", basePrice: 2800, imgText: "Cookware" }
];

function buildCatalog(count = CATALOG_SIZE) {
  return Array.from({ length: count }, (_, index) => {
    const id = index + 1;
    const tpl = CATALOG_TEMPLATES[index % CATALOG_TEMPLATES.length];
    const variant = Math.floor(index / CATALOG_TEMPLATES.length) + 1;
    const price = tpl.basePrice + ((id * 137) % 6500);
    const discountPct = 15 + (id % 31);
    const oldPrice = Math.round(price / (1 - discountPct / 100));

    return {
      id,
      name: `${tpl.prefix} Pro #${id} (v${variant})`,
      category: tpl.category,
      price,
      oldPrice,
      discount: `-${discountPct}%`,
      img: `https://placehold.co/400x260?text=${encodeURIComponent(`${tpl.imgText}+${id}`)}`
    };
  });
}

async function main() {
  const catalog = buildCatalog(CATALOG_SIZE);
  const outPath = path.resolve(process.cwd(), "products.json");
  await fs.writeFile(outPath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
  console.log(`Exported ${catalog.length} products to ${outPath}`);
}

main().catch((err) => {
  console.error("Failed to export catalog:", err);
  process.exit(1);
});
