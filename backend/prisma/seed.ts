import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/services/password";

const db = new PrismaClient();

// Initial catalogue only. Existing rows are never overwritten, so later edits are safe.
const categories = [
  ["hair-care", "Hair Care", "Oils, shampoo, conditioner, serums and herbal hair colour.", "/images/products/herbal-hair-oil.webp"],
  ["skin-care", "Skin Care", "Face washes and under-eye care.", "/images/products/under-eye-cream-roll-on.webp"],
  ["body-care", "Body Care", "Body washes and body butter.", "/images/brand/bottles-batch.webp"],
  ["herbal-soaps", "Herbal Soaps", "Handmade, herbal-inspired soaps.", "/images/products/saffron-soap.webp"],
] as const;

type Row = [category: string, name: string, size: string | null, price: number];
const products: Row[] = [
  ["hair-care", "Herbal Hair Oil", "100 ml", 400],
  ["hair-care", "Herbal Golden Shampoo", "100 ml", 180],
  ["hair-care", "Hibiscus and Flaxseed Conditioner", "100 ml", 200],
  ["hair-care", "Hair Growth Serum", "30 ml", 300],
  ["hair-care", "Herbal Hair Colour", "100 gm", 170],
  ["hair-care", "After Hair Wash Serum", "30 ml", 300],
  ["skin-care", "Under Eye Cream Roll-On", null, 300],
  ["skin-care", "Face Wash – Berry Blast", "100 ml", 250],
  ["skin-care", "Face Wash – Rice", "100 ml", 250],
  ["body-care", "Body Wash – Coffee", "100 ml", 250],
  ["body-care", "Body Wash – Brightening", "100 ml", 250],
  ["body-care", "Body Butter Cream", "100 gm", 350],
  ...[
    "Detan Soap", "Rice Aloe Soap", "Aloe Vera Soap", "Ubtan Soap", "Saffron Soap", "Triple Butter Soap",
    "Rice and Mulethi Soap", "Manjistha Soap", "Pigmentation Soap", "Kojic Whitening Soap",
    "Turmeric Kesar Soap", "Korean Rice Soap",
  ].map((n): Row => ["herbal-soaps", n, null, 150]),
];

// Only photographs that clearly show that product.
const photos: Record<string, string[]> = {
  "herbal-hair-oil": ["herbal-hair-oil", "herbal-hair-oil-2"],
  "hibiscus-and-flaxseed-conditioner": ["hibiscus-flaxseed-conditioner"],
  "hair-growth-serum": ["hair-growth-serum"],
  "herbal-hair-colour": ["herbal-hair-colour"],
  "under-eye-cream-roll-on": ["under-eye-cream-roll-on"],
  "detan-soap": ["detan-soap"],
  "aloe-vera-soap": ["aloe-vera-soap"],
  "ubtan-soap": ["ubtan-soap"],
  "saffron-soap": ["saffron-soap"],
  "face-wash-berry-blast": ["face-wash-berry-blast"],
  "face-wash-rice": ["face-wash-rice"],
  "body-wash-coffee": ["body-wash-coffee"],
  "body-wash-brightening": ["body-wash-brightening"],
};
const featured = ["herbal-hair-oil", "hair-growth-serum", "under-eye-cream-roll-on", "saffron-soap", "hibiscus-and-flaxseed-conditioner", "aloe-vera-soap", "herbal-hair-colour", "ubtan-soap"];
const favourites = ["herbal-hair-oil", "herbal-golden-shampoo", "hibiscus-and-flaxseed-conditioner", "rice-aloe-soap"];

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  const ids: Record<string, string> = {};
  for (const [i, [slug, name, description, imageUrl]] of categories.entries()) {
    const c = await db.category.upsert({ where: { slug }, update: {}, create: { slug, name, description, imageUrl, sortOrder: i } });
    ids[slug] = c.id;
  }
  for (const [i, [cat, name, size, price]] of products.entries()) {
    const slug = slugify(name);
    const range = categories.find((c) => c[0] === cat)![1].toLowerCase();
    await db.product.upsert({
      where: { slug },
      update: {},
      create: {
        slug, name, categoryId: ids[cat], sortOrder: i,
        featured: featured.includes(slug),
        favourite: favourites.includes(slug),
        description: `${name} from the Naturebliss ${range} range.${size ? ` Pack size: ${size}.` : ""}`,
        images: { create: (photos[slug] ?? []).map((f, n) => ({ url: `/images/products/${f}.webp`, alt: `Naturebliss ${name}`, sortOrder: n })) },
        variants: { create: [{ size, price, inventory: { create: {} } }] },
      },
    });
  }
  const settings = { announcement: "Delivering Across India | Secure Packaging", codEnabled: "true", deliveryCharge: "" };
  for (const [key, value] of Object.entries(settings)) {
    await db.websiteSetting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  await ownerAccount();
  console.log(`Seeded ${products.length} products in ${categories.length} categories.`);
}

// Creates the first owner from the environment. ADMIN_RESET="true" resets a forgotten password.
async function ownerAccount() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email || password.length < 10) {
    if (!(await db.adminUser.count())) console.warn("No admin yet: set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters).");
    return;
  }
  const reset = process.env.ADMIN_RESET === "true";
  if (!reset && (await db.adminUser.count())) return;
  const passwordHash = hashPassword(password);
  const admin = await db.adminUser.upsert({ where: { email }, update: { passwordHash, role: "OWNER" }, create: { email, passwordHash, role: "OWNER" } });
  await db.session.deleteMany({ where: { adminId: admin.id } });
  console.log("Owner account ready.");
}

main().finally(() => db.$disconnect());
