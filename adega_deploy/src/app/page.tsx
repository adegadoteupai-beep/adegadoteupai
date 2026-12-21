import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { products as productTable, storeSettings } from "@/db/schema";
import AdegaStore from "@/components/adega-store";
import { DEFAULT_STORE_SETTINGS, ensureStoreData } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureStoreData();

  const [settings] = await db
    .select({
      storeName: storeSettings.storeName,
      tagline: storeSettings.tagline,
      aboutText: storeSettings.aboutText,
      whatsapp: storeSettings.whatsapp,
      phone: storeSettings.phone,
      instagramUrl: storeSettings.instagramUrl,
      address: storeSettings.address,
      city: storeSettings.city,
      openingHours: storeSettings.openingHours,
      deliveryMessage: storeSettings.deliveryMessage,
    })
    .from(storeSettings)
    .where(eq(storeSettings.id, 1))
    .limit(1);

  const visibleProducts = await db
    .select()
    .from(productTable)
    .where(eq(productTable.active, true))
    .orderBy(asc(productTable.sortOrder), asc(productTable.name));

  const serializableProducts = visibleProducts.map(({ createdAt, updatedAt: _updatedAt, ...product }) => ({
    ...product,
    createdAt: createdAt.toISOString(),
  }));

  return (
    <AdegaStore
      initialSettings={{ ...DEFAULT_STORE_SETTINGS, ...settings }}
      initialProducts={serializableProducts}
    />
  );
}
