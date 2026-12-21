import { eq } from "drizzle-orm";
import { db } from "@/db";
import { storeSettings } from "@/db/schema";
import { setAdminSessionCookie, verifyAdminPassword } from "@/lib/admin-auth";
import { ensureStoreData } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: unknown };
    const password = typeof body.password === "string" ? body.password : "";

    if (!password || password.length > 128) {
      return Response.json({ error: "Informe sua senha." }, { status: 400 });
    }

    await ensureStoreData();
    const [settings] = await db
      .select({ passwordHash: storeSettings.adminPasswordHash })
      .from(storeSettings)
      .where(eq(storeSettings.id, 1))
      .limit(1);

    if (!verifyAdminPassword(password, settings?.passwordHash)) {
      return Response.json({ error: "Senha incorreta. Confira e tente novamente." }, { status: 401 });
    }

    await setAdminSessionCookie();
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Falha no acesso administrativo:", error);
    return Response.json({ error: "Não foi possível iniciar a sessão." }, { status: 500 });
  }
}
