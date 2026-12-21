import {
  boolean,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull().default("Vinhos"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull().default("0"),
  imageUrl: text("image_url").notNull().default(""),
  badge: text("badge"),
  active: boolean("active").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  isExample: boolean("is_example").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const storeSettings = pgTable("store_settings", {
  id: integer("id").primaryKey().default(1),
  storeName: text("store_name").notNull().default("Adega do Teu Pai"),
  tagline: text("tagline").notNull().default("Vinhos para brindar, frios para compartilhar."),
  aboutText: text("about_text").notNull().default("Uma seleção especial de vinhos e sabores para transformar encontros simples em bons momentos."),
  whatsapp: text("whatsapp").notNull().default(""),
  phone: text("phone").notNull().default(""),
  instagramUrl: text("instagram_url").notNull().default(""),
  address: text("address").notNull().default(""),
  city: text("city").notNull().default(""),
  openingHours: text("opening_hours").notNull().default("Consulte nossos horários pelo WhatsApp."),
  deliveryMessage: text("delivery_message").notNull().default("Consulte disponibilidade, entrega e formas de pagamento pelo WhatsApp."),
  adminPasswordHash: text("admin_password_hash"),
  catalogSeeded: boolean("catalog_seeded").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
