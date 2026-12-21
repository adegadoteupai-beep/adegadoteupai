import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products, storeSettings } from "@/db/schema";
import { DEFAULT_ADMIN_PASSWORD, hashAdminPassword } from "@/lib/admin-auth";

export const DEFAULT_STORE_SETTINGS = {
  storeName: "Adega do Teu Pai",
  tagline: "Vinhos para brindar, frios para compartilhar. Escolha seus favoritos e fale direto com a gente.",
  aboutText: "Uma seleção especial de vinhos e sabores para transformar encontros simples em bons momentos.",
  whatsapp: "",
  phone: "",
  instagramUrl: "",
  address: "",
  city: "",
  openingHours: "Consulte nossos horários pelo WhatsApp.",
  deliveryMessage: "Consulte disponibilidade, entrega e formas de pagamento pelo WhatsApp.",
};

const DEMO_PRODUCTS = [
  {
    id: "10000000-0000-4000-8000-000000000001",
    name: "Vinho tinto selecionado · 750 ml",
    description: "Uma escolha versátil para acompanhar conversas longas e uma mesa bem servida.",
    category: "Vinhos",
    price: "69.90",
    imageUrl: "https://images.pexels.com/photos/35466913/pexels-photo-35466913.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    badge: "",
    active: true,
    featured: true,
    isExample: true,
    sortOrder: 1,
  },
  {
    id: "10000000-0000-4000-8000-000000000002",
    name: "Vinho branco leve · 750 ml",
    description: "Uma opção refrescante para servir gelada e dividir bons momentos.",
    category: "Vinhos",
    price: "59.90",
    imageUrl: "https://images.pexels.com/photos/33105772/pexels-photo-33105772.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=900",
    badge: "",
    active: true,
    featured: false,
    isExample: true,
    sortOrder: 2,
  },
  {
    id: "10000000-0000-4000-8000-000000000003",
    name: "Espumante brut · 750 ml",
    description: "Para brindar nas pequenas conquistas e nas grandes ocasiões.",
    category: "Vinhos",
    price: "74.90",
    imageUrl: "https://images.pexels.com/photos/35466913/pexels-photo-35466913.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=900",
    badge: "",
    active: true,
    featured: false,
    isExample: true,
    sortOrder: 3,
  },
  {
    id: "10000000-0000-4000-8000-000000000004",
    name: "Queijo brie · aprox. 200 g",
    description: "Textura macia e sabor delicado para completar a tábua de frios.",
    category: "Queijos",
    price: "29.90",
    imageUrl: "https://images.pexels.com/photos/29068723/pexels-photo-29068723.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=900",
    badge: "",
    active: true,
    featured: false,
    isExample: true,
    sortOrder: 4,
  },
  {
    id: "10000000-0000-4000-8000-000000000005",
    name: "Salame fatiado · 100 g",
    description: "Um clássico para petiscar, servir com queijos ou montar sua tábua.",
    category: "Frios",
    price: "17.90",
    imageUrl: "https://images.pexels.com/photos/28572200/pexels-photo-28572200.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=900",
    badge: "",
    active: true,
    featured: false,
    isExample: true,
    sortOrder: 5,
  },
  {
    id: "10000000-0000-4000-8000-000000000006",
    name: "Presunto tipo parma · 100 g",
    description: "Fatias finas para trazer um toque especial à sua seleção de frios.",
    category: "Frios",
    price: "28.90",
    imageUrl: "https://images.pexels.com/photos/6182895/pexels-photo-6182895.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=900",
    badge: "",
    active: true,
    featured: false,
    isExample: true,
    sortOrder: 6,
  },
  {
    id: "10000000-0000-4000-8000-000000000007",
    name: "Tábua de frios para compartilhar",
    description: "Uma combinação ilustrativa de queijos, frios e acompanhamentos para dividir.",
    category: "Combos",
    price: "89.90",
    imageUrl: "https://images.pexels.com/photos/35896397/pexels-photo-35896397.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=900",
    badge: "",
    active: true,
    featured: true,
    isExample: true,
    sortOrder: 7,
  },
  {
    id: "10000000-0000-4000-8000-000000000008",
    name: "Combo vinho & petiscos",
    description: "Uma ideia de combinação para uma noite gostosa sem complicação.",
    category: "Combos",
    price: "119.90",
    imageUrl: "https://images.pexels.com/photos/33105772/pexels-photo-33105772.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=900",
    badge: "",
    active: true,
    featured: false,
    isExample: true,
    sortOrder: 8,
  },
].map((product) => ({ ...product, createdAt: new Date(), updatedAt: new Date() }));

export async function ensureStoreData() {
  const [existingSettings] = await db
    .select({ catalogSeeded: storeSettings.catalogSeeded })
    .from(storeSettings)
    .where(eq(storeSettings.id, 1))
    .limit(1);

  if (!existingSettings) {
    await db
      .insert(storeSettings)
      .values({
        id: 1,
        ...DEFAULT_STORE_SETTINGS,
        adminPasswordHash: hashAdminPassword(DEFAULT_ADMIN_PASSWORD),
        catalogSeeded: false,
      })
      .onConflictDoNothing();
  }

  if (!existingSettings?.catalogSeeded) {
    await db.insert(products).values(DEMO_PRODUCTS).onConflictDoNothing();
    await db
      .update(storeSettings)
      .set({ catalogSeeded: true, updatedAt: new Date() })
      .where(eq(storeSettings.id, 1));
  }
}
