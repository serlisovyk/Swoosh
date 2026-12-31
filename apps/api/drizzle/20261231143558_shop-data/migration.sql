ALTER TYPE "journal_action" ADD VALUE 'SHOP_CONTACTS_CHANGED';
ALTER TYPE "journal_action" ADD VALUE 'DELIVERY_PRICES_CHANGED';
ALTER TYPE "journal_action" ADD VALUE 'PICKUP_SHOP_CREATED';
ALTER TYPE "journal_action" ADD VALUE 'PICKUP_SHOP_CHANGED';
ALTER TYPE "journal_section" ADD VALUE 'SHOP';
CREATE TABLE "pickup_shops" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"address" text NOT NULL,
	"opening_hours" text NOT NULL,
	"closed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "shop_settings" (
	"id" uuid PRIMARY KEY,
	"phone" text NOT NULL,
	"email" text NOT NULL,
	"courier_price" integer NOT NULL,
	"free_courier_from" integer NOT NULL
);

ALTER TABLE "orders" ADD COLUMN "shop_id" uuid;
CREATE UNIQUE INDEX "pickup_shops_name_unique" ON "pickup_shops" ("name");
CREATE INDEX "orders_shop_id_index" ON "orders" ("shop_id");
ALTER TABLE "orders" ADD CONSTRAINT "orders_shop_id_pickup_shops_id_fkey" FOREIGN KEY ("shop_id") REFERENCES "pickup_shops"("id");

INSERT INTO "shop_settings" ("id", "phone", "email", "courier_price", "free_courier_from")
VALUES ('5e8b1d47-92c3-4a6f-8d15-3b7f0a2c9e64', '555-0147', 'hello@example.com', 1000, 15000);

INSERT INTO "pickup_shops" ("id", "name", "address", "opening_hours")
VALUES
	('a1f4c2d8-6b3e-4c57-9a10-2f8d5e7b9c41', 'Swoosh Central', '12 Central Street', 'Daily from 10 AM to 10 PM'),
	('c7d2e9b4-1a86-4f3d-b5c0-8e4a6d2f1b93', 'Swoosh Garden', '45 Garden Street', 'Daily from 11 AM to 9 PM');

UPDATE "orders" SET "shop_id" = "pickup_shops"."id"
FROM "pickup_shops"
WHERE "pickup_shops"."name" = "orders"."shop_name";
