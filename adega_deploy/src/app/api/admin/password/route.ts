import { eq } from "drizzle-orm";
import { db } from "@/db";
import { storeSettings } from "@/db/schema";
import { hashAdminPassword, requireAdmin, verifyAdminPassword } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const body = (await request.json()) as { currentPassword?: unknown; newPassword?: unknown };
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (newPassword.length < 8 || newPassword.length > 128) {
      return Response.json({ error: "A nova senha precisa ter entre 8 e 128 caracteres." }, { status: 400 });
    }

    const [settings] = await db
      .select({ passwordHash: storeSettings.adminPasswordHash })
      .from(storeSettings)
      .where(eq(storeSettings.id, 1))
      .limit(1);

    if (!verifyAdminPassword(currentPassword, settings?.passwordHash)) {
      return Response.json({ error: "A senha atual não confere." }, { status: 401 });
    }

    await db
      .update(storeSettings)
      .set({ adminPasswordHash: hashAdminPassword(newPassword), updatedAt: new Date() })
      .where(eq(storeSettings.id, 1));

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Falha ao alterar senha do painel:", error);
    return Response.json({ error: "Não foi possível alterar a senha." }, { status: 500 });
  }
}
