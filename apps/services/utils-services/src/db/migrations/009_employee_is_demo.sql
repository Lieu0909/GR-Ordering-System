-- Demo accounts are marked only by the platform admin. Company users cannot set this flag.
ALTER TABLE employees
  ADD COLUMN is_demo BOOLEAN NOT NULL DEFAULT FALSE;
