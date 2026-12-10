import { parseStates } from "./pricing";
import { Prisma } from "@prisma/client";
import { db } from "../db";

const include = {
  category: true,
  images: { orderBy: { sortOrder: "asc" } },
  variants: { where: { active: true }, include: { inventory: true }, orderBy: { price: "asc" } },
} satisfies Prisma.ProductInclude;

export const visible = { published: true, deletedAt: null, category: { enabled: true } } satisfies Prisma.ProductWhereInput;

function toView(p: Prisma.ProductGetPayload<{ include: typeof include }>) {
  return {
    id: p.id, slug: p.slug, name: p.name, description: p.description,
    ingredients: p.ingredients, benefits: p.benefits, directions: p.directions,
    featured: p.featured, favourite: p.favourite,
    category: { slug: p.category.slug, name: p.category.name },
    images: p.images.map((i) => ({ url: i.url, alt: i.alt })),
    variants: p.variants.map((v) => ({
      id: v.id, name: v.name, size: v.size, price: Number(v.price),
      available: !!v.inventory?.inStock && v.inventory.quantity !== 0,
    })),
  };
}

export const listCategories = () => db.category.findMany({
  where: { enabled: true }, orderBy: { sortOrder: "asc" },
  select: { slug: true, name: true, description: true, imageUrl: true },
});

export async function listProducts() {
  const rows = await db.product.findMany({ where: { ...visible, variants: { some: { active: true } } }, include, orderBy: { sortOrder: "asc" } });
  return rows.map(toView);
}

export async function findProduct(slug: string) {
  const row = await db.product.findFirst({ where: { ...visible, slug }, include });
  return row && row.variants.length ? toView(row) : null;
}

export const SETTING_DEFAULTS = {
  announcement: "Delivering Across India | Secure Packaging",
  promoText: "",
  heroHeading: "Discover the Beauty of Nature",
  heroSubtitle: "Thoughtfully crafted beauty and personal-care essentials for your everyday ritual.",
  heroImage: "/images/brand/hero.webp",
  brandIntro: "Naturebliss is a beauty and personal-care brand from Hyderabad. We make herbal-inspired soaps, hair care, skin care and body care, and send them to customers across India.",
  email: "thenaturebliss.nikita@gmail.com",
  instagram: "https://www.instagram.com/the_nature.bliss",
  location: "Hyderabad, Telangana",
  codEnabled: "true",
  deliveryCharge: "",
  freeDeliveryAbove: "",
  deliveryByState: "",
};

export async function rawSettings(): Promise<typeof SETTING_DEFAULTS> {
  return { ...SETTING_DEFAULTS, ...Object.fromEntries((await db.websiteSetting.findMany()).map((r) => [r.key, r.value])) };
}

export async function getSettings() {
  const s = await rawSettings();
  const amount = (v: string) => (v.trim() && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : null);
  return {
    ...s,
    codEnabled: s.codEnabled !== "false",
    deliveryCharge: amount(s.deliveryCharge),
    freeDeliveryAbove: amount(s.freeDeliveryAbove),
    deliveryByState: parseStates(s.deliveryByState),
  };
}

export async function priceCart(variantIds: string[]) {
  const ids = new Set(variantIds);
  return (await listProducts()).flatMap((p) =>
    p.variants.filter((v) => ids.has(v.id)).map((v) => ({
      variantId: v.id, slug: p.slug, name: p.name, variant: v.name, size: v.size,
      price: v.price, available: v.available, image: p.images[0]?.url ?? null,
    })));
}
