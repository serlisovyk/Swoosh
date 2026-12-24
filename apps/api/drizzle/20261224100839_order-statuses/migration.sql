ALTER TABLE "orders" ADD COLUMN "promo_code_id" uuid;
ALTER TABLE "orders" ADD COLUMN "status_changed_at" timestamp with time zone;
ALTER TABLE "orders" ADD COLUMN "status_changed_by" uuid;
CREATE INDEX "orders_email_index" ON "orders" ("email");
CREATE INDEX "orders_status_index" ON "orders" ("status");
CREATE INDEX "orders_promo_code_id_index" ON "orders" ("promo_code_id");
CREATE INDEX "orders_status_changed_by_index" ON "orders" ("status_changed_by");
ALTER TABLE "orders" ADD CONSTRAINT "orders_promo_code_id_promo_codes_id_fkey" FOREIGN KEY ("promo_code_id") REFERENCES "promo_codes"("id");
ALTER TABLE "orders" ADD CONSTRAINT "orders_status_changed_by_users_id_fkey" FOREIGN KEY ("status_changed_by") REFERENCES "users"("id") ON DELETE SET NULL;