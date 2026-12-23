CREATE TYPE "token_purpose" AS ENUM('PASSWORD_RESET');
CREATE TABLE "one_time_tokens" (
	"user_id" uuid,
	"purpose" "token_purpose",
	"token_hash" text NOT NULL UNIQUE,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "one_time_tokens_pkey" PRIMARY KEY("user_id","purpose")
);

ALTER TABLE "one_time_tokens" ADD CONSTRAINT "one_time_tokens_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;