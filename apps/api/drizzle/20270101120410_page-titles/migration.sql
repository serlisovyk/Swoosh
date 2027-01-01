CREATE TYPE "site_page" AS ENUM('HOME', 'CATALOG', 'BLOG', 'ABOUT', 'DELIVERY', 'CONTACTS', 'CUSTOM_ORDER', 'PRIVACY');
ALTER TYPE "journal_action" ADD VALUE 'PAGE_TITLE_CHANGED';
CREATE TABLE "page_titles" (
	"page" "site_page" PRIMARY KEY,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL
);

INSERT INTO "page_titles" ("page")
VALUES ('HOME'), ('CATALOG'), ('BLOG'), ('ABOUT'), ('DELIVERY'), ('CONTACTS'), ('CUSTOM_ORDER'), ('PRIVACY');
