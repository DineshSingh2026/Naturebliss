-- Adds the new bottle photographs to databases seeded before they existed. Runs once; products that already have a photo are left alone.
INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "sortOrder")
SELECT gen_random_uuid()::text, p."id", '/images/products/' || p."slug" || '.webp', 'Naturebliss ' || p."name", 0
FROM "Product" p
WHERE p."slug" IN ('face-wash-berry-blast', 'face-wash-rice', 'body-wash-coffee', 'body-wash-brightening')
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id");
