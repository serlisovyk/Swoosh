CREATE TABLE "addresses" (
	"user_id" uuid PRIMARY KEY,
	"company" text,
	"region" text,
	"city" text,
	"street" text,
	"house" text,
	"postal_code" text
);

ALTER TABLE "addresses" ADD CONSTRAINT "addresses_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;