import { eq } from "drizzle-orm";
import { db } from "@/db";
import { storeSettings } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

function readText(value: unknown, fallback: string, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : fallback;
}

function normalizeInstagram(value: string) {
  if (!value) return "";
  const candidate = value.startsWith("http") ? value : `https://www.instagram.com/${value.replace(/^@/, "")}`;
  try {
    const url = new URL(candidate);
    const hostname = url.hostname.toLowerCase();
    return url.protocol === "https:" && (hostname === "instagram.com" || hostname === "www.instagram.com") ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function PUT(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const [current] = await db.select().from(storeSettings).where(eq(storeSettings.id, 1)).limit(1);
    if (!current) return Response.json({ error: "Configuração da loja não encontrada." }, { status: 404 });

    const storeName = readText(body.storeName, current.storeName, 80);
    const instagramInput = readText(body.instagramUrl, current.instagramUrl, 200);
    const instagramUrl = normalizeInstagram(instagramInput);
    if (!storeName) return Response.json({ error: "Informe o nome da loja." }, { status: 400 });
    if (instagramUrl === null) return Response.json({ error: "Informe um link válido do Instagram ou apenas o @usuário." }, { status: 400 });

    const rawWhatsapp = readText(body.whatsapp, current.whatsapp, 30);
    const whatsapp = rawWhatsapp.replace(/\D/g, "").slice(0, 15);
    const phone = readText(body.phone, current.phone, 40);

    const [updated] = await db
      .update(storeSettings)
      .set({
        storeName,
        tagline: readText(body.tagline, current.tagline, 240),
        aboutText: readText(body.aboutText, current.aboutText, 500),
        whatsapp,
        phone,
        instagramUrl,
        address: readText(body.address, current.address, 180),
        city: readText(body.city, current.city, 100),
        openingHours: readText(body.openingHours, current.openingHours, 160),
        deliveryMessage: readText(body.deliveryMessage, current.deliveryMessage, 220),
        updatedAt: new Date(),
      })
      .where(eq(storeSettings.id, 1))
      .returning({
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
      });

    return Response.json({ settings: updated });
  } catch (error) {
    console.error("Falha ao salvar configurações da loja:", error);
    return Response.json({ error: "Não foi possível salvar as informações." }, { status: 500 });
  }
}
