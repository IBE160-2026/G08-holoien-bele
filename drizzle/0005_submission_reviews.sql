CREATE TABLE "readback"."submission_reviews" (
	"session_digest" text NOT NULL,
	"case_id" text NOT NULL,
	"attempt_id" uuid NOT NULL,
	"revision" integer NOT NULL,
	"key_digest" text NOT NULL,
	"opened" boolean DEFAULT false NOT NULL,
	CONSTRAINT "submission_reviews_session_digest_case_id_pk" PRIMARY KEY("session_digest","case_id")
);
--> statement-breakpoint
ALTER TABLE "readback"."submission_reviews" ADD CONSTRAINT "submission_reviews_session_digest_sessions_token_digest_fk" FOREIGN KEY ("session_digest") REFERENCES "readback"."sessions"("token_digest") ON DELETE cascade ON UPDATE no action;