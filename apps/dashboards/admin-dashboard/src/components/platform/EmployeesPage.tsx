"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  createPlatformEmployee,
  getCompany,
  listCompanies,
  listPlatformEmployees,
  resetPlatformEmployeePassword,
  updatePlatformEmployee,
  type CompanyGroup,
  type PlatformEmployee,
  type ShopCompany,
} from "@/api/auth";
import { statusLabel, useAdminLocale } from "@/components/platform/AdminShell";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { BaseModal } from "@/components/modals/BaseModal";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";
import { t } from "@/utils/i18n";
import { fileToDataUrl } from "@/utils/image";

const EMPTY_FORM = {
  company_id: "",
  name: "",
  profile_pic: "",
  group_code: "STAFF",
  status: "INVITED",
};

export function EmployeesPage() {
  const locale = useAdminLocale();
  const translate = (path: string) => t(locale, path);
  const [companies, setCompanies] = useState<Array<ShopCompany & { employee_count: number }>>([]);
  const [employees, setEmployees] = useState<PlatformEmployee[]>([]);
  const [groups, setGroups] = useState<CompanyGroup[]>([]);
  const [filterCompany, setFilterCompany] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [credentials, setCredentials] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  function credentialText(companyCode: number, employeeId: number, password: string) {
    return `${translate("platform.companyCode")} ${companyCode} · ${translate("platform.employeeId")} ${employeeId} · ${translate("platform.tempPassword")} ${password}`;
  }

  async function reload(companyId = filterCompany) {
    const [companyData, employeeData] = await Promise.all([
      listCompanies(),
      listPlatformEmployees(companyId || undefined),
    ]);
    setCompanies(companyData.companies);
    setEmployees(employeeData.employees);
  }

  useEffect(() => {
    void reload().catch((err) => setError(err instanceof Error ? err.message : "Unable to load employees"));
    // Load the unfiltered list once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!form.company_id) {
      setGroups([]);
      return;
    }
    void getCompany(form.company_id)
      .then((data) => {
        setGroups(data.groups);
        setForm((current) =>
          data.groups.some((group) => group.code === current.group_code)
            ? current
            : { ...current, group_code: data.groups[0]?.code || "STAFF" },
        );
      })
      .catch((err) => setFormError(err instanceof Error ? err.message : "Unable to load groups"));
  }, [form.company_id]);

  function openCreate() {
    setEditingId("");
    setForm({ ...EMPTY_FORM, company_id: filterCompany });
    setFormError("");
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingId("");
    setForm(EMPTY_FORM);
    setFormError("");
  }

  function startEdit(employee: PlatformEmployee) {
    setEditingId(employee.id);
    setForm({
      company_id: employee.company_id,
      name: employee.name,
      profile_pic: employee.profile_pic || "",
      group_code: employee.group_code,
      status: employee.status,
    });
    setFormError("");
    setModalOpen(true);
  }

  async function onPhoto(file?: File) {
    if (!file) return;
    try {
      const profile_pic = await fileToDataUrl(file);
      setForm((current) => ({ ...current, profile_pic }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unable to read image");
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setFormError("");
    try {
      if (editingId) {
        await updatePlatformEmployee(editingId, {
          name: form.name,
          profile_pic: form.profile_pic,
          group_code: form.group_code,
          status: form.status,
        });
      } else {
        const created = await createPlatformEmployee(form);
        setCredentials(
          credentialText(
            created.credentials.company_code,
            created.credentials.employee_id,
            created.credentials.temporary_password,
          ),
        );
      }
      closeModal();
      await reload();
    } catch (err) {
      const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
      setFormError(
        code === "EMPLOYEE_LIMIT_REACHED"
          ? translate("platform.employeeLimitReached")
          : err instanceof Error
            ? err.message
            : "Unable to save employee",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page-head">
        <h1>{translate("nav.employee")}</h1>
        <ButtonPrimary type="button" onClick={openCreate}>
          {translate("platform.createEmployee")}
        </ButtonPrimary>
      </div>
      <label className={FIELD_LABEL_CLASS}>
        {translate("platform.filterCompany")}
        <select
          className={FIELD_CLASS}
          value={filterCompany}
          onChange={(event) => {
            const next = event.target.value;
            setFilterCompany(next);
            void reload(next);
          }}
        >
          <option value="">{translate("platform.allCompanies")}</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.code} · {company.name}
            </option>
          ))}
        </select>
      </label>
      {error ? <p className="auth-error">{error}</p> : null}
      {credentials ? (
        <p>
          <strong>{credentials}</strong>
        </p>
      ) : null}
      <div className="panel table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>{translate("platform.profilePic")}</th>
              <th>{translate("nav.company")}</th>
              <th>{translate("platform.employeeId")}</th>
              <th>{translate("platform.employeeName")}</th>
              <th>{translate("platform.group")}</th>
              <th>{translate("platform.status")}</th>
              <th>{translate("common.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td colSpan={7}>{translate("platform.noEmployees")}</td>
              </tr>
            ) : (
              employees.map((employee) => (
                <tr key={employee.id}>
                  <td>
                    <div className="logo-preview logo-preview-sm">
                      {employee.profile_pic ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={employee.profile_pic} alt="" />
                      ) : (
                        <span>{translate("platform.defaultAvatar")}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    {employee.company_code} · {employee.company_name}
                  </td>
                  <td>{employee.employee_id}</td>
                  <td>
                    {employee.name}
                    {employee.is_demo ? ` · ${translate("platform.demoAccount")}` : ""}
                  </td>
                  <td>{employee.group_code}</td>
                  <td>{statusLabel(locale, employee.status)}</td>
                  <td>
                    <div className="row-actions">
                      <button className="chip-btn" type="button" onClick={() => startEdit(employee)}>
                        {translate("platform.edit")}
                      </button>
                      <button
                        className="chip-btn"
                        type="button"
                        onClick={() => {
                          void updatePlatformEmployee(employee.id, { is_demo: !employee.is_demo }).then(() => reload());
                        }}
                      >
                        {employee.is_demo ? translate("platform.unmarkDemo") : translate("platform.markDemo")}
                      </button>
                      <button
                        className="chip-btn"
                        type="button"
                        onClick={() => {
                          void resetPlatformEmployeePassword(employee.id).then((result) => {
                            setCredentials(credentialText(result.company_code, result.employee_id, result.temporary_password));
                          });
                        }}
                      >
                        {translate("platform.resetPassword")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <BaseModal
        open={modalOpen}
        title={editingId ? translate("platform.editEmployee") : translate("platform.createEmployee")}
        closeLabel={translate("common.close")}
        onClose={closeModal}
        asForm
        onSubmit={(event) => void onSubmit(event)}
        footer={
          <>
            <ButtonSecondary type="button" onClick={closeModal}>
              {translate("common.cancel")}
            </ButtonSecondary>
            <ButtonPrimary type="submit" loading={loading}>
              {editingId ? translate("platform.saveEmployee") : translate("platform.createEmployee")}
            </ButtonPrimary>
          </>
        }
      >
        <label className={FIELD_LABEL_CLASS}>
          {translate("nav.company")}
          <select
            className={FIELD_CLASS}
            value={form.company_id}
            onChange={(event) => setForm({ ...form, company_id: event.target.value })}
            required
            disabled={Boolean(editingId)}
          >
            <option value="">{translate("platform.chooseCompany")}</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.code} · {company.name}
              </option>
            ))}
          </select>
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("platform.employeeName")}
          <input
            className={FIELD_CLASS}
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("platform.profilePic")}
          <input
            className={FIELD_CLASS}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(event) => void onPhoto(event.target.files?.[0])}
          />
        </label>
        <div className="logo-preview">
          {form.profile_pic ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.profile_pic} alt="" />
          ) : (
            <span>{translate("platform.defaultAvatar")}</span>
          )}
        </div>
        <label className={FIELD_LABEL_CLASS}>
          {translate("platform.group")}
          <select
            className={FIELD_CLASS}
            value={form.group_code}
            onChange={(event) => setForm({ ...form, group_code: event.target.value })}
          >
            {groups.map((group) => (
              <option key={group.code} value={group.code}>
                {group.name}
              </option>
            ))}
          </select>
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("platform.status")}
          <select className={FIELD_CLASS} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
            <option value="INVITED">{translate("status.invited")}</option>
            <option value="ACTIVE">{translate("status.active")}</option>
            <option value="INACTIVE">{translate("status.inactive")}</option>
            <option value="SUSPENDED">{translate("status.suspended")}</option>
          </select>
        </label>
        {formError ? <p className="auth-error">{formError}</p> : null}
      </BaseModal>
    </section>
  );
}
