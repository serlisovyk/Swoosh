CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"position" integer NOT NULL
);

CREATE UNIQUE INDEX "categories_name_unique" ON "categories" (lower("name"));
CREATE UNIQUE INDEX "categories_slug_unique" ON "categories" ("slug");