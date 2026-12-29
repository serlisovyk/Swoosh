CREATE TYPE "journal_action" AS ENUM('ORDER_STATUS_CHANGED', 'ORDER_PAYMENT_CHANGED', 'ORDER_NOTE_CHANGED', 'PRODUCT_CREATED', 'PRODUCT_CHANGED', 'PRODUCT_STOCK_CHANGED');
CREATE TYPE "journal_section" AS ENUM('ORDERS', 'PRODUCTS');
CREATE TABLE "journal_entries" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "journal_entries_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"section" "journal_section" NOT NULL,
	"action" "journal_action" NOT NULL,
	"subject_id" uuid NOT NULL,
	"subject_name" text NOT NULL,
	"author_id" uuid,
	"author_name" text,
	"author_role" "user_role",
	"changes" jsonb NOT NULL
);

CREATE INDEX "journal_entries_section_index" ON "journal_entries" ("section","id");
CREATE INDEX "journal_entries_subject_id_index" ON "journal_entries" ("subject_id","id");
CREATE INDEX "journal_entries_author_id_index" ON "journal_entries" ("author_id","id");