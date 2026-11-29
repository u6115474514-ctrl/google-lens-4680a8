import type { Config } from "@netlify/server";
import { desc, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { orders } from "../../db/schema.js";

const DRINKS = [
  "Sirop fraise",
  "Sirop citron",
  "Cappuccino classique",
  "Nesquik",
  "Chicorée café au lait",
  "Café Nestlé 100 %",
  "Thé fruits rouges",
  "Thé noir vanille caramel",
  "Chocolat chaud",
];
const SUGAR = ["Avec sucre", "Sans sucre"];
const MILK = ["Sans lait", "Un peu de lait", "Beaucoup de lait"];
const READY = "Prête";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Code for DJ Titi's private area. Set BARMAN_PIN in the Netlify UI to change it.
const barmanPin = () => process.env.BARMAN_PIN || "1234";
const isBarman = (req: Request) => req.headers.get("x-barman-pin") === barmanPin();

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "cache-control": "no-store" } });
const err = (message: string, status: number) => json({ error: message }, status);

async function readBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? body : {};
  } catch {
    return {};
  }
}

export default async (req: Request) => {
  const url = new URL(req.url);
  const parts = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
  const method = req.method;

  // POST /api/login — check DJ Titi's code
  if (parts[0] === "login" && parts.length === 1 && method === "POST") {
    const { pin } = await readBody(req);
    return pin === barmanPin() ? json({ ok: true }) : err("Code incorrect", 401);
  }

  if (parts[0] !== "orders") return err("Not found", 404);

  // /api/orders
  if (parts.length === 1) {
    if (method === "POST") {
      const body = await readBody(req);
      const client = typeof body.client === "string" ? body.client.trim().slice(0, 40) : "";
      const { drink, sugar, milk } = body;
      if (!client) return err("Prénom manquant", 400);
      if (!DRINKS.includes(drink as string) || !SUGAR.includes(sugar as string) || !MILK.includes(milk as string)) {
        return err("Commande invalide", 400);
      }
      const [order] = await db
        .insert(orders)
        .values({ client, drink: drink as string, sugar: sugar as string, milk: milk as string })
        .returning();
      return json(order, 201);
    }
    if (method === "GET") {
      if (!isBarman(req)) return err("Code requis", 401);
      const list = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(200);
      return json(list);
    }
    return err("Method not allowed", 405);
  }

  const id = parts[1];
  if (!UUID.test(id)) return err("Not found", 404);

  // /api/orders/:id
  if (parts.length === 2) {
    if (method === "GET") {
      const [order] = await db.select().from(orders).where(eq(orders.id, id));
      return order ? json(order) : err("Not found", 404);
    }
    if (method === "DELETE") {
      if (!isBarman(req)) return err("Code requis", 401);
      await db.delete(orders).where(eq(orders.id, id));
      return json({ ok: true });
    }
    return err("Method not allowed", 405);
  }

  // /api/orders/:id/ready and /api/orders/:id/thanks
  if (parts.length === 3 && method === "POST") {
    if (parts[2] === "ready") {
      if (!isBarman(req)) return err("Code requis", 401);
      const [order] = await db.update(orders).set({ status: READY }).where(eq(orders.id, id)).returning();
      return order ? json(order) : err("Not found", 404);
    }
    if (parts[2] === "thanks") {
      const [order] = await db.update(orders).set({ thanked: true }).where(eq(orders.id, id)).returning();
      return order ? json(order) : err("Not found", 404);
    }
  }

  return err("Not found", 404);
};

export const config: Config = { path: "/api/*" };
