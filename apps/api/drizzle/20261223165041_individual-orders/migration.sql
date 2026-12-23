CREATE TYPE "individual_order_status" AS ENUM('NEW', 'IN_PROGRESS', 'CONTACTED', 'COMPLETED', 'SPAM', 'ARCHIVED');
CREATE TABLE "individual_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text NOT NULL,
	"message" text,
	"status" "individual_order_status" DEFAULT 'NEW'::"individual_order_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX "individual_orders_status_index" ON "individual_orders" ("status");