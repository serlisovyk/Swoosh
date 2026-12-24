ALTER TABLE "files" ADD COLUMN "is_private" boolean DEFAULT false NOT NULL;
ALTER TABLE "files" ADD COLUMN "owner_id" uuid;
CREATE INDEX "files_owner_id_index" ON "files" ("owner_id");
ALTER TABLE "files" ADD CONSTRAINT "files_owner_id_users_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE SET NULL;