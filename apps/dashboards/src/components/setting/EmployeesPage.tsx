"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  createEmployee,
  listEmployees,
  setAdminEmployeePermission,
  updateEmployee,
  type EmployeeRow,
  type Permission,
} from "@/api/auth";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { PageTitle } from "@/components/common/PageTitle";
import { PageBody } from "@/components/layout/PageBody";
import { useApp } from "@/context/AppContext";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";

export function EmployeesPage() {
  const { translate, setNotice } = useApp();
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [groups, setGroups] = useState<{ code: string; name: string; permissions: Permission[] }[]>([]);
  const [name, setName] = useState("");
  const [groupCode, setGroupCode] = useState("STAFF");
  const [createdPassword, setCreatedPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function reload() {
    const data = await listEmployees();
    setEmployees(data.employees);
    setGroups(data.groups);
  }

  useEffect(() => {
    void reload().catch((error) => {
      setNotice({ tone: "error", message: error instanceof Error ? error.message : "Unable to load employees" });
    });
  }, [setNotice]);

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      const created = await createEmployee({ name, group_code: groupCode });
      setCreatedPassword(
        `${created.credentials.employee_id} / ${created.credentials.temporary_password}`,
      );
      setName("");
      await reload();
      setNotice({ tone: "success", message: translate("employees.created") });
    } catch (error) {
      setNotice({ tone: "error", message: error instanceof Error ? error.message : "Unable to create employee" });
    } finally {
      setLoading(false);
    }
  }

  const adminHasEmployees = groups.find((group) => group.code === "ADMIN")?.permissions.includes("MANAGE_EMPLOYEES");

  return (
    <PageBody>
      <section className="panel settings-panel">
        <PageTitle>{translate("settings.employeesTitle")}</PageTitle>
        <form onSubmit={(event) => void onCreate(event)}>
          <label className={FIELD_LABEL_CLASS}>
            {translate("settings.name")}
            <input className={FIELD_CLASS} value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className={FIELD_LABEL_CLASS}>
            {translate("employees.group")}
            <select className={FIELD_CLASS} value={groupCode} onChange={(event) => setGroupCode(event.target.value)}>
              {groups.map((group) => (
                <option key={group.code} value={group.code}>
                  {group.name}
                </option>
              ))}
            </select>
          </label>
          <ButtonPrimary type="submit" loading={loading}>
            {translate("employees.add")}
          </ButtonPrimary>
        </form>
        {createdPassword ? (
          <p>
            {translate("employees.tempPassword")}: <strong>{createdPassword}</strong>
          </p>
        ) : null}
        <label>
          <input
            type="checkbox"
            checked={Boolean(adminHasEmployees)}
            onChange={(event) => {
              void setAdminEmployeePermission(event.target.checked)
                .then(() => reload())
                .catch((error) =>
                  setNotice({
                    tone: "error",
                    message: error instanceof Error ? error.message : "Unable to update group permission",
                  }),
                );
            }}
          />
          {translate("employees.grantAdminEmployees")}
        </label>
        {employees.length === 0 ? <p>{translate("employees.empty")}</p> : null}
        <ul className="employee-list">
          {employees.map((employee) => (
            <li key={employee.id}>
              <strong>
                {employee.employee_id} · {employee.name}
              </strong>
              <span>
                {employee.group_code} · {employee.status}
              </span>
              <select
                className={FIELD_CLASS}
                value={employee.group_code}
                onChange={(event) => {
                  void updateEmployee(employee.id, { group_code: event.target.value })
                    .then(() => reload())
                    .catch((error) =>
                      setNotice({
                        tone: "error",
                        message: error instanceof Error ? error.message : "Unable to update employee",
                      }),
                    );
                }}
              >
                {groups.map((group) => (
                  <option key={group.code} value={group.code}>
                    {group.name}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      </section>
    </PageBody>
  );
}
