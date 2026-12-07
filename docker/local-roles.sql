-- These loopback development credentials are independent of hosted roles.
CREATE ROLE readback_app LOGIN PASSWORD 'local-app';
CREATE SCHEMA readback AUTHORIZATION readback_owner;
GRANT USAGE ON SCHEMA readback TO readback_app;
ALTER DEFAULT PRIVILEGES FOR ROLE readback_owner IN SCHEMA readback
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO readback_app;
ALTER DEFAULT PRIVILEGES FOR ROLE readback_owner IN SCHEMA readback
  GRANT USAGE, SELECT ON SEQUENCES TO readback_app;
