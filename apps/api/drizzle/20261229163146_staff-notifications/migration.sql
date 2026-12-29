CREATE TYPE "notification_event" AS ENUM('ORDER_PLACED', 'INDIVIDUAL_ORDER_SENT', 'CONTACT_REQUEST_SENT', 'REVIEW_PENDING', 'REFUND_FAILED');
CREATE TABLE "notification_reads" (
	"user_id" uuid,
	"notification_id" integer,
	CONSTRAINT "notification_reads_pkey" PRIMARY KEY("user_id","notification_id")
);

CREATE TABLE "notifications" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "notifications_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"event" "notification_event" NOT NULL,
	"subject_id" uuid NOT NULL,
	"subject_name" text
);

CREATE INDEX "notification_reads_notification_id_index" ON "notification_reads" ("notification_id");
CREATE INDEX "notifications_subject_id_index" ON "notifications" ("subject_id");
ALTER TABLE "notification_reads" ADD CONSTRAINT "notification_reads_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;
ALTER TABLE "notification_reads" ADD CONSTRAINT "notification_reads_notification_id_notifications_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "notifications"("id") ON DELETE CASCADE;