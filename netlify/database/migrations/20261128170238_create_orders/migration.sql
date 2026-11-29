CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"client" text NOT NULL,
	"drink" text NOT NULL,
	"sugar" text NOT NULL,
	"milk" text NOT NULL,
	"status" text DEFAULT 'En préparation' NOT NULL,
	"thanked" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
