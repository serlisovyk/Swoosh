ALTER TABLE "orders" ADD COLUMN "note" text;
ALTER TABLE "orders" ADD COLUMN "note_version" integer DEFAULT 1 NOT NULL;