import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { products as productTable, storeSettings } from "@/db/schema";
import { ensureStoreData } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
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

    return Response.json({ settings, products: visibleProducts });
  } catch (error) {
    console.error("Falha ao carregar a vitrine:", error);
    return Response.json({ error: "Não foi possível carregar a loja agora." }, { status: 500 });
  }
}
