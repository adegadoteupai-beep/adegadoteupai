import { clearAdminSessionCookie, isAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ authenticated: await isAdminAuthenticated() });
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return Response.json({ ok: true });
}
