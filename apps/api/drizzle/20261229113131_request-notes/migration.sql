ALTER TABLE "contact_requests" ADD COLUMN "note" text;
ALTER TABLE "contact_requests" ADD COLUMN "note_version" integer DEFAULT 1 NOT NULL;
ALTER TABLE "individual_orders" ADD COLUMN "note" text;
ALTER TABLE "individual_orders" ADD COLUMN "note_version" integer DEFAULT 1 NOT NULL;