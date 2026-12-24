CREATE TYPE "payment_status" AS ENUM('UNPAID', 'PAID', 'REFUNDING', 'REFUNDED', 'REFUND_FAILED');
CREATE TYPE "payment_session_status" AS ENUM('OPEN', 'EXPIRED', 'PAID', 'REJECTED');
CREATE TABLE "payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"order_id" uuid NOT NULL,
	"status" "payment_session_status" DEFAULT 'OPEN'::"payment_session_status" NOT NULL,
	"amount" integer NOT NULL,
	"session_id" text UNIQUE,
	"url" text,
	"payment_intent_id" text,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "orders" ADD COLUMN "payment_status" "payment_status";
CREATE INDEX "payments_order_id_index" ON "payments" ("order_id");
CREATE INDEX "payments_payment_intent_id_index" ON "payments" ("payment_intent_id");
CREATE UNIQUE INDEX "payments_open_order_id_index" ON "payments" ("order_id") WHERE "status" = 'OPEN';
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_orders_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE;