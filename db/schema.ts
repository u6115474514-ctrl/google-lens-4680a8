import { pgTable, uuid, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const orders = pgTable("orders", {
  id: uuid().primaryKey().defaultRandom(),
  client: text().notNull(),
  drink: text().notNull(),
  sugar: text().notNull(),
  milk: text().notNull(),
  status: text().notNull().default("En préparation"),
  thanked: boolean().notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
