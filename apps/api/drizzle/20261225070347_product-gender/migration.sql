CREATE TYPE "product_gender" AS ENUM('MEN', 'WOMEN', 'KIDS', 'UNISEX');
ALTER TABLE "products" ADD COLUMN "gender" "product_gender" DEFAULT 'UNISEX'::"product_gender" NOT NULL;
CREATE INDEX "products_gender_index" ON "products" ("gender");