CREATE TABLE "readback"."action_receipts" (
	"account_id" uuid NOT NULL,
	"case_id" text NOT NULL,
	"action_id" uuid NOT NULL,
	"expected_revision" integer NOT NULL,
	"action" jsonb NOT NULL,
	"outcome" jsonb NOT NULL,
	CONSTRAINT "action_receipts_account_id_case_id_action_id_pk" PRIMARY KEY("account_id","case_id","action_id")
);
--> statement-breakpoint
CREATE TABLE "readback"."save_slots" (
	"account_id" uuid NOT NULL,
	"case_id" text NOT NULL,
	"revision" integer NOT NULL,
	"attempt_id" uuid NOT NULL,
	"case_version" text NOT NULL,
	"state" jsonb NOT NULL,
	CONSTRAINT "save_slots_account_id_case_id_pk" PRIMARY KEY("account_id","case_id"),
	CONSTRAINT "save_slots_attempt_id_unique" UNIQUE("attempt_id")
);
--> statement-breakpoint
ALTER TABLE "readback"."action_receipts" ADD CONSTRAINT "action_receipts_account_id_case_id_save_slots_account_id_case_id_fk" FOREIGN KEY ("account_id","case_id") REFERENCES "readback"."save_slots"("account_id","case_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "readback"."save_slots" ADD CONSTRAINT "save_slots_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "readback"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "readback"."save_slots" ADD CONSTRAINT "save_slots_case_id_case_version_case_versions_case_id_version_fk" FOREIGN KEY ("case_id","case_version") REFERENCES "readback"."case_versions"("case_id","version") ON DELETE no action ON UPDATE no action;