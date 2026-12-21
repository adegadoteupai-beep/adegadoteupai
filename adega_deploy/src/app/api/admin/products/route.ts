import { asc } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const MAX_IMAGE_LENGTH = 1_800_000;

type ProductPayload = {
  name?: unknown;
  description?: unknown;
  category?: unknown;
  price?: unknown;
  imageUrl?: unknown;
  badge?: unknown;
  active?: unknown;
  featured?: unknown;
  sortOrder?: unknown;
};

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function validImage(value: string) {
  if (!value) return true;
  if (value.length > MAX_IMAGE_LENGTH) return false;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function parseProduct(body: ProductPayload) {
  const name = text(body.name, 100);
  const description = text(body.description, 500);
  const category = text(body.category, 40);
  const rawImage = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
  if (rawImage.length > MAX_IMAGE_LENGTH) {
    return { error: "Use uma URL http(s) ou envie uma imagem JPG, PNG, WebP ou GIF de até 1,3 MB." } as const;
  }
  const imageUrl = rawImage;
  const badge = text(body.badge, 28);
  const priceValue = Number(body.price);
  const sortOrderValue = Number(body.sortOrder ?? 0);

  if (!name) return { error: "Informe o nome do produto." } as const;
  if (!category) return { error: "Informe uma categoria." } as const;
  if (!Number.isFinite(priceValue) || priceValue <= 0 || priceValue > 99999999) {
    return { error: "Informe um preço válido e maior que zero." } as const;
  }
  if (!validImage(imageUrl)) {
    return { error: "Use uma URL http(s) ou envie uma imagem JPG, PNG, WebP ou GIF de até 1,3 MB." } as const;
  }

  return {
    value: {
      name,
      description,
      category,
      price: priceValue.toFixed(2),
      imageUrl,
      badge: badge || null,
      active: body.active !== false,
      featured: body.featured === true,
      isExample: false,
      sortOrder: Number.isInteger(sortOrderValue) ? sortOrderValue : 0,
      updatedAt: new Date(),
    },
  } as const;
}

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const allProducts = await db.select().from(products).orderBy(asc(products.sortOrder), asc(products.createdAt));
    return Response.json({ products: allProducts });
  } catch (error) {
    console.error("Falha ao carregar produtos do painel:", error);
    return Response.json({ error: "Não foi possível carregar os produtos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const body = (await request.json()) as ProductPayload;
    const parsed = parseProduct(body);
    if ("error" in parsed) return Response.json({ error: parsed.error }, { status: 400 });

    const [created] = await db.insert(products).values(parsed.value).returning();
    return Response.json({ product: created }, { status: 201 });
  } catch (error) {
    console.error("Falha ao criar produto:", error);
    return Response.json({ error: "Não foi possível salvar o produto." }, { status: 500 });
  }
}
