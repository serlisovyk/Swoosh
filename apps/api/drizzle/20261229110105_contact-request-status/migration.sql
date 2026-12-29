ALTER TABLE "contact_requests" ADD COLUMN "status" "request_status" DEFAULT 'NEW'::"request_status" NOT NULL;
CREATE INDEX "contact_requests_status_index" ON "contact_requests" ("status");