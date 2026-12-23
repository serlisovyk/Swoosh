CREATE TYPE "file_state" AS ENUM('PENDING', 'READY', 'USED', 'REMOVING');
CREATE TABLE "files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"key" text NOT NULL,
	"content_type" text NOT NULL,
	"size" integer NOT NULL,
	"state" "file_state" DEFAULT 'PENDING'::"file_state" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
