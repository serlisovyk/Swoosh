ALTER TABLE "carts" ADD COLUMN "promo_code_id" uuid;
CREATE INDEX "carts_promo_code_id_index" ON "carts" ("promo_code_id");
ALTER TABLE "carts" ADD CONSTRAINT "carts_promo_code_id_promo_codes_id_fkey" FOREIGN KEY ("promo_code_id") REFERENCES "promo_codes"("id");