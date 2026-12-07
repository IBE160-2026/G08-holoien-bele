CREATE SCHEMA IF NOT EXISTS "readback";
--> statement-breakpoint
CREATE TABLE "readback"."case_versions" (
  "case_id" text NOT NULL,
  "version" text NOT NULL,
  "digest" text NOT NULL,
  CONSTRAINT "case_versions_case_id_version_pk" PRIMARY KEY ("case_id","version")
);
--> statement-breakpoint
INSERT INTO "readback"."case_versions" ("case_id", "version", "digest") VALUES
  ('the-last-invoice', '1.2', 'eb8d6eafd96bdf798f49a0ab2cebb266b6c446c364c2b707f265f50b074eebe7');
--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'readback_app') THEN
    REVOKE INSERT, UPDATE, DELETE ON readback.case_versions FROM readback_app;
  END IF;
END $$;
