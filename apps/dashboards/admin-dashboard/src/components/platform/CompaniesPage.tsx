"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  createCompany,
  createCompanySuperAdmin,
  getCompany,
  listCompanies,
  updateCompany,
  type ShopCompany,
} from "@/api/auth";
import { statusLabel, useAdminLocale } from "@/components/platform/AdminShell";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { BaseModal } from "@/components/modals/BaseModal";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";
import { t } from "@/utils/i18n";
import { fileToDataUrl } from "@/utils/image";

type CompanyRow = ShopCompany & { employee_count: number };

const EMPTY_FORM = { name: "", logo: "", uen: "", description: "", status: "ACTIVE" };

export function CompaniesPage() {
  const locale = useAdminLocale();
  const translate = (path: string) => t(locale, path);
  const [companies, setCompanies] = useState<CompanyRow[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [credentials, setCredentials] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  async function reload() {
    const data = await listCompanies();
    setCompanies(data.companies);
  }

  useEffect(() => {
    void reload().catch((err) => setError(err instanceof Error ? err.message : "Unable to load companies"));
  }, []);

  function openCreate() {
    setEditingId("");
    setForm(EMPTY_FORM);
    setFormError("");
    setNotice("");
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingId("");
    setForm(EMPTY_FORM);
    setFormError("");
  }

  async function onLogo(file?: File) {
    if (!file) return;
    try {
      const logo = await fileToDataUrl(file);
      setForm((current) => ({ ...current, logo }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unable to read image");
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setFormError("");
    setNotice("");
    try {
      if (editingId) {
        await updateCompany(editingId, form);
      } else {
        await createCompany({
          name: form.name,
          logo: form.logo,
          uen: form.uen,
          description: form.description,
        });
      }
      setNotice(translate("platform.saved"));
      closeModal();
      await reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unable to save company");
    } finally {
      setLoading(false);
    }
  }

  async function startEdit(id: string) {
    const data = await getCompany(id);
    setEditingId(id);
    setForm({
      name: data.company.name,
      logo: data.company.logo || "",
      uen: data.company.uen || "",
      description: data.company.description || "",
      status: data.company.status || "ACTIVE",
    });
    setFormError("");
    setNotice("");
    setModalOpen(true);
  }

  return (
    <section className="admin-page">
      <div className="admin-page-head">
        <h1>{translate("nav.company")}</h1>
        <ButtonPrimary type="button" onClick={openCreate}>
          {translate("platform.createCompany")}
        </ButtonPrimary>
      </div>
      {error ? <p className="auth-error">{error}</p> : null}
      {notice ? <p className="auth-note">{notice}</p> : null}
      {credentials ? (
        <p>
          {translate("platform.created")} <strong>{credentials}</strong>
        </p>
      ) : null}
      <div className="panel table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>{translate("platform.logo")}</th>
              <th>{translate("platform.companyCode")}</th>
              <th>{translate("platform.companyName")}</th>
              <th>{translate("platform.status")}</th>
              <th>{translate("platform.employees")}</th>
              <th>{translate("common.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {companies.length === 0 ? (
              <tr>
                <td colSpan={6}>{translate("platform.noCompanies")}</td>
              </tr>
            ) : (
              companies.map((company) => (
                <tr key={company.id}>
                  <td>
                    <div className="logo-preview logo-preview-sm">
                      {company.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={company.logo} alt="" />
                      ) : (
                        <span>{translate("platform.defaultLogo")}</span>
                      )}
                    </div>
                  </td>
                  <td>{company.code}</td>
                  <td>{company.name}</td>
                  <td>{statusLabel(locale, company.status)}</td>
                  <td>{company.employee_count}</td>
                  <td>
                    <div className="row-actions">
                      <button className="chip-btn" type="button" onClick={() => void startEdit(company.id)}>
                        {translate("platform.edit")}
                      </button>
                      {company.employee_count === 0 ? (
                        <button
                          className="chip-btn"
                          type="button"
                          onClick={() => {
                            const adminName = window.prompt(translate("platform.superAdminName")) || "";
                            if (!adminName) return;
                            void createCompanySuperAdmin(company.id, { super_admin_name: adminName })
                              .then((created) => {
                                setCredentials(
                                  `${translate("platform.companyCode")} ${created.credentials.company_code} · ${translate("platform.employeeId")} ${created.credentials.employee_id} · ${translate("platform.tempPassword")} ${created.credentials.temporary_password}`,
                                );
                                return reload();
                              })
                              .catch((err) => {
                                const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
                                setError(
                                  code === "EMPLOYEE_LIMIT_REACHED"
                                    ? translate("platform.employeeLimitReached")
                                    : err instanceof Error
                                      ? err.message
                                      : "Unable to create Super Admin",
                                );
                              });
                          }}
                        >
                          {translate("platform.createSuperAdmin")}
                        </button>
                      ) : null}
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
        title={editingId ? translate("platform.editCompany") : translate("platform.createCompany")}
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
              {editingId ? translate("platform.saveCompany") : translate("platform.createCompany")}
            </ButtonPrimary>
          </>
        }
      >
        {editingId ? (
          <label className={FIELD_LABEL_CLASS}>
            {translate("platform.companyId")}
            <input className={FIELD_CLASS} value={editingId} readOnly />
          </label>
        ) : null}
        <label className={FIELD_LABEL_CLASS}>
          {translate("platform.logo")}
          <input
            className={FIELD_CLASS}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(event) => void onLogo(event.target.files?.[0])}
          />
        </label>
        <div className="logo-preview">
          {form.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.logo} alt="" />
          ) : (
            <span>{translate("platform.defaultLogo")}</span>
          )}
        </div>
        <label className={FIELD_LABEL_CLASS}>
          {translate("platform.companyName")}
          <input
            className={FIELD_CLASS}
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("platform.uen")}
          <input className={FIELD_CLASS} value={form.uen} onChange={(event) => setForm({ ...form, uen: event.target.value })} />
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("platform.description")}
          <input
            className={FIELD_CLASS}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </label>
        {editingId ? (
          <label className={FIELD_LABEL_CLASS}>
            {translate("platform.status")}
            <select className={FIELD_CLASS} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option value="ACTIVE">{translate("status.active")}</option>
              <option value="INACTIVE">{translate("status.inactive")}</option>
              <option value="SUSPENDED">{translate("status.suspended")}</option>
            </select>
          </label>
        ) : null}
        {formError ? <p className="auth-error">{formError}</p> : null}
      </BaseModal>
    </section>
  );
}
