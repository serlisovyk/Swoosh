ALTER TYPE "token_purpose" ADD VALUE 'EMAIL_CONFIRMATION';
ALTER TABLE "users" ADD COLUMN "email_confirmed_at" timestamp with time zone;