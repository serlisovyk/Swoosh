CREATE TABLE "promo_codes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"code" text NOT NULL,
	"percent" integer,
	"amount" integer,
	"expires_at" timestamp with time zone,
	"minimum_sum" integer,
	"max_uses" integer,
	"uses" integer DEFAULT 0 NOT NULL,
	"is_active" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "promo_codes_discount_check" CHECK (num_nonnulls("percent", "amount") = 1)
);

CREATE UNIQUE INDEX "promo_codes_code_unique" ON "promo_codes" ("code");