-- Keep employee IDs inside the company code block: code+1 .. code+999.
-- Company codes must stay multiples of 1000 so those blocks never overlap.
-- Existing out-of-range employee_id values are renumbered. UUID primary keys stay the same.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM companies
    WHERE code < 1000 OR code % 1000 <> 0
  ) THEN
    RAISE EXCEPTION 'Company codes must be multiples of 1000';
  END IF;
END $$;

DO $$
DECLARE
  company_row RECORD;
  employee_row RECORD;
  next_id INTEGER;
  employee_count INTEGER;
BEGIN
  FOR company_row IN
    SELECT id, code FROM companies ORDER BY code
  LOOP
    SELECT COUNT(*) INTO employee_count
    FROM employees
    WHERE company_id = company_row.id;

    IF employee_count > 999 THEN
      RAISE EXCEPTION 'Company % has more employees than its ID block allows', company_row.code;
    END IF;

    FOR employee_row IN
      SELECT id
      FROM employees
      WHERE company_id = company_row.id
        AND (employee_id < company_row.code + 1 OR employee_id > company_row.code + 999)
      ORDER BY employee_id, id
    LOOP
      SELECT MIN(candidate) INTO next_id
      FROM generate_series(company_row.code + 1, company_row.code + 999) AS candidate
      WHERE NOT EXISTS (
        SELECT 1
        FROM employees
        WHERE company_id = company_row.id
          AND employee_id = candidate
      );

      IF next_id IS NULL THEN
        RAISE EXCEPTION 'Company % employee ID block is full', company_row.code;
      END IF;

      UPDATE employees
      SET employee_id = next_id,
          updated_at = NOW()
      WHERE id = employee_row.id;
    END LOOP;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION employees_employee_id_in_company_block()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  company_code INTEGER;
BEGIN
  SELECT code INTO company_code
  FROM companies
  WHERE id = NEW.company_id;

  IF company_code IS NULL THEN
    RAISE EXCEPTION 'Company not found for employee';
  END IF;

  IF company_code < 1000 OR company_code % 1000 <> 0 THEN
    RAISE EXCEPTION 'Company codes must be multiples of 1000';
  END IF;

  IF NEW.employee_id < company_code + 1 OR NEW.employee_id > company_code + 999 THEN
    RAISE EXCEPTION 'Employee ID % is outside company % block %- %',
      NEW.employee_id, company_code, company_code + 1, company_code + 999;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS employees_employee_id_in_company_block ON employees;
CREATE TRIGGER employees_employee_id_in_company_block
BEFORE INSERT OR UPDATE OF employee_id, company_id ON employees
FOR EACH ROW
EXECUTE FUNCTION employees_employee_id_in_company_block();

CREATE OR REPLACE FUNCTION companies_code_is_block_start()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.code < 1000 OR NEW.code % 1000 <> 0 THEN
    RAISE EXCEPTION 'Company codes must be multiples of 1000';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS companies_code_is_block_start ON companies;
CREATE TRIGGER companies_code_is_block_start
BEFORE INSERT OR UPDATE OF code ON companies
FOR EACH ROW
EXECUTE FUNCTION companies_code_is_block_start();
