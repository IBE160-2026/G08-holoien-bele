CREATE TABLE "readback"."login_failures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ip" "inet" NOT NULL,
	"username_key" text NOT NULL,
	"counts_for_pair" boolean DEFAULT true NOT NULL,
	"failed_at" timestamp with time zone DEFAULT clock_timestamp() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "login_failures_ip_time" ON "readback"."login_failures" USING btree ("ip","failed_at");