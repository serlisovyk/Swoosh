ALTER TYPE "token_purpose" ADD VALUE 'EMAIL_CHANGE';
ALTER TABLE "one_time_tokens" ADD COLUMN "new_email" text;