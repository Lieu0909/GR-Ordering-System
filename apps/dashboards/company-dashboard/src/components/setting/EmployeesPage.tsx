"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  createEmployee,
  listEmployees,
  setAdminEmployeePermission,
  updateEmployee,
  type EmployeeRow,
  type Permission,
} from "@/api/auth";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { InlineEditField } from "@/components/common/InlineEditField";
import { PageTitle } from "@/components/common/PageTitle";
import { PageBody } from "@/components/layout/PageBody";
import { BaseModal } from "@/components/modals/BaseModal";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";
import { friendlyImageError } from "@/utils/image";

const GROUP_RANK: Record<string, number> = {
  SUPER_ADMIN: 4,
  ADMIN: 3,
  MANAGER: 2,
  STAFF: 1,
};

function avatarInitial(name: string) {
  const trimmed = name.trim();
  return trimmed ? Array.from(trimmed)[0] : "";
}

function EmployeeAvatar({ employee }: { employee: EmployeeRow }) {
  return (
    <span className="employee-avatar">
      {employee.profile_pic ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={employee.profile_pic} alt="" />
      ) : (
        <span aria-hidden="true">{avatarInitial(employee.name)}</span>
      )}
    </span>
  );
}

export function EmployeesPage() {
  const { translate, setNotice } = useApp();
  const { user } = useAuth();
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [groups, setGroups] = useState<{ code: string; name: string; permissions: Permission[] }[]>([]);
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [profilePic, setProfilePic] = useState("");
  const [groupCode, setGroupCode] = useState("STAFF");
  const [createdPassword, setCreatedPassword] = useState<{ employeeId: number; password: string } | null>(null);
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

  const assignableGroups = useMemo(() => {
    const actorRank = GROUP_RANK[user?.group_code || ""] || 0;
    return groups.filter((group) => (GROUP_RANK[group.code] || 0) <= actorRank);
  }, [groups, user?.group_code]);

  const visibleEmployees = employees.filter((employee) => roleFilter === "ALL" || employee.group_code === roleFilter);
  const adminHasEmployees = groups.find((group) => group.code === "ADMIN")?.permissions.includes("MANAGE_EMPLOYEES");

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      const created = await createEmployee({ name, profile_pic: profilePic, group_code: groupCode });
      setCreatedPassword({
        employeeId: created.credentials.employee_id,
        password: created.credentials.temporary_password,
      });
      setName("");
      setProfilePic("");
      setAddOpen(false);
      await reload();
    } catch (error) {
      const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
      setNotice({
        tone: "error",
        message:
          code === "EMPLOYEE_LIMIT_REACHED"
            ? translate("employees.limitReached")
            : friendlyImageError(error, translate, "Unable to create employee"),
      });
    } finally {
      setLoading(false);
    }
  }

  async function saveEmployee(id: string, patch: { name?: string; group_code?: string; status?: string; profile_pic?: string }) {
    try {
      await updateEmployee(id, patch);
      await reload();
    } catch (error) {
      setNotice({
        tone: "error",
        message: friendlyImageError(error, translate, "Unable to update employee"),
      });
      throw error;
    }
  }

  return (
    <PageBody>
      <section className="panel settings-panel employees-panel">
        <div className="employees-head">
          <PageTitle>{translate("settings.employeesTitle")}</PageTitle>
          <ButtonPrimary type="button" onClick={() => setAddOpen(true)}>
            {translate("employees.add")}
          </ButtonPrimary>
        </div>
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
        <div className="employee-table-wrap">
          <table className="employee-table">
            <thead>
              <tr>
                <th>{translate("employees.picture")}</th>
                <th>{translate("employees.id")}</th>
                <th>{translate("settings.name")}</th>
                <th>
                  <label className="employee-role-filter">
                    {translate("employees.role")}
                    <select className={FIELD_CLASS} value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
                      <option value="ALL">{translate("employees.allRoles")}</option>
                      {groups.map((group) => (
                        <option key={group.code} value={group.code}>
                          {group.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleEmployees.map((employee) => (
                <tr key={employee.id}>
                  <td data-label={translate("employees.picture")}>
                    <EmployeeAvatar employee={employee} />
                  </td>
                  <td data-label={translate("employees.id")}>{employee.employee_id}</td>
                  <td data-label={translate("settings.name")}>
                    <InlineEditField
                      value={employee.name}
                      ariaLabel={translate("settings.name")}
                      onSave={(next) => saveEmployee(employee.id, { name: next })}
                    />
                  </td>
                  <td data-label={translate("employees.role")}>
                    <select
                      className={FIELD_CLASS}
                      value={employee.group_code}
                      onChange={(event) => {
                        void saveEmployee(employee.id, { group_code: event.target.value }).catch(() => undefined);
                      }}
                    >
                      {assignableGroups.map((group) => (
                        <option key={group.code} value={group.code}>
                          {group.name}
                        </option>
                      ))}
                      {assignableGroups.some((group) => group.code === employee.group_code) ? null : (
                        <option value={employee.group_code}>{employee.group_code}</option>
                      )}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="employee-status-list">
          <h2>{translate("employees.statusTitle")}</h2>
          {employees.map((employee) => (
            <label key={employee.id} className={FIELD_LABEL_CLASS}>
              {employee.employee_id} · {employee.name}
              <select
                className={FIELD_CLASS}
                value={employee.status}
                onChange={(event) => {
                  void saveEmployee(employee.id, { status: event.target.value }).catch(() => undefined);
                }}
              >
                <option value="INVITED">{translate("employees.invited")}</option>
                <option value="ACTIVE">{translate("employees.active")}</option>
                <option value="INACTIVE">{translate("employees.inactive")}</option>
                <option value="SUSPENDED">{translate("employees.suspended")}</option>
              </select>
            </label>
          ))}
        </div>
      </section>
      <BaseModal
        open={addOpen}
        title={translate("employees.add")}
        onClose={() => setAddOpen(false)}
        asForm
        onSubmit={onCreate}
        footer={
          <>
            <ButtonSecondary type="button" onClick={() => setAddOpen(false)}>
              {translate("modal.cancel")}
            </ButtonSecondary>
            <ButtonPrimary type="submit" loading={loading}>
              {translate("employees.add")}
            </ButtonPrimary>
          </>
        }
      >
        <div className="employee-add-form">
          <label className={FIELD_LABEL_CLASS}>
            {translate("settings.name")}
            <input className={FIELD_CLASS} value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
          <ImageUploadField
            label={translate("settings.profilePic")}
            value={profilePic}
            previewAlt={translate("settings.profilePic")}
            emptyLabel={translate("settings.defaultAvatar")}
            hint={translate("settings.imageHint")}
            rounded
            onChange={setProfilePic}
          />
          <label className={FIELD_LABEL_CLASS}>
            {translate("employees.group")}
            <select className={FIELD_CLASS} value={groupCode} onChange={(event) => setGroupCode(event.target.value)}>
              {assignableGroups.map((group) => (
                <option key={group.code} value={group.code}>
                  {group.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </BaseModal>
      <BaseModal
        open={Boolean(createdPassword)}
        title={translate("employees.tempPassword")}
        onClose={() => setCreatedPassword(null)}
        footer={
          <ButtonPrimary type="button" onClick={() => setCreatedPassword(null)}>
            {translate("modal.close")}
          </ButtonPrimary>
        }
      >
        <p>
          <p>{translate("employees.tempPasswordHint")}</p>
          <p>
            {translate("auth.employeeId")}: <strong>{createdPassword?.employeeId}</strong>
          </p>
          <p>
            {translate("employees.tempPassword")}: <strong>{createdPassword?.password}</strong>
          </p>
        </p>
      </BaseModal>
    </PageBody>
  );
}
