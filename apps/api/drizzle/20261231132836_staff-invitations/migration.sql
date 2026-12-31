ALTER TYPE "journal_action" ADD VALUE 'STAFF_INVITED';
ALTER TYPE "journal_action" ADD VALUE 'STAFF_INVITATION_CANCELLED';
CREATE TABLE "staff_invitations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"role" "user_role" NOT NULL,
	"token_hash" text NOT NULL UNIQUE,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
