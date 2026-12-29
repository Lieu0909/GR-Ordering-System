"use client";

import { FormEvent, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  createCompany,
  createCompanySuperAdmin,
  getPlatformMe,
  listCompanies,
  loginPlatform,
  logoutPlatform,
  type ShopCompany,
} from "@/api/auth";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";
import { t } from "@/utils/i18n";

type CompanyRow = ShopCompany & { employee_count: number };

export function PlatformApp() {
  const pathname = usePathname();
  const router = useRouter();
  const translate = (path: string) => t("zh", path);
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [companies, setCompanies] = useState<CompanyRow[]>([]);
  const [name, setName] = useState("");
  const [logo, setLogo] = useState("");
  const [description, setDescription] = useState("");
  const [superAdminName, setSuperAdminName] = useState("");
  const [superAdminPic, setSuperAdminPic] = useState("");
  const [credentials, setCredentials] = useState("");
  const [loading, setLoading] = useState(false);

  async function refreshCompanies() {
    const data = await listCompanies();
    setCompanies(data.companies);
  }

  useEffect(() => {
    void getPlatformMe()
      .then(async () => {
        setSignedIn(true);
        await refreshCompanies();
        if (pathname === "/platform/login") router.replace("/platform");
      })
      .catch(() => {
        setSignedIn(false);
        if (pathname !== "/platform/login") router.replace("/platform/login");
      })
      .finally(() => setReady(true));
  }, [pathname, router]);

  async function onLogin(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await loginPlatform({ username, password });
      setSignedIn(true);
      await refreshCompanies();
      router.replace("/platform");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const created = await createCompany({
        name,
        logo,
        description,
        super_admin_name: superAdminName,
        super_admin_profile_pic: superAdminPic,
      });
      setCredentials(
        `${created.credentials.company_code} / ${created.credentials.employee_id} / ${created.credentials.temporary_password}`,
      );
      setName("");
      setSuperAdminName("");
      await refreshCompanies();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create company");
    } finally {
      setLoading(false);
    }
  }

  if (!ready) return <div className="auth-screen">Loading…</div>;

  if (!signedIn) {
    return (
      <div className="auth-screen">
        <form className="panel auth-card" onSubmit={(event) => void onLogin(event)}>
          <h1>{translate("platform.loginTitle")}</h1>
          <label className={FIELD_LABEL_CLASS}>
            {translate("platform.username")}
            <input className={FIELD_CLASS} value={username} onChange={(event) => setUsername(event.target.value)} />
          </label>
          <label className={FIELD_LABEL_CLASS}>
            {translate("auth.password")}
            <input
              className={FIELD_CLASS}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error ? <p className="auth-error">{error}</p> : null}
          <ButtonPrimary type="submit" loading={loading}>
            {translate("auth.signIn")}
          </ButtonPrimary>
        </form>
      </div>
    );
  }

  return (
    <div className="auth-screen platform-screen">
      <section className="panel auth-card platform-card">
        <h1>{translate("platform.title")}</h1>
        <button
          className="chip-btn"
          type="button"
          onClick={() => {
            void logoutPlatform().then(() => {
              setSignedIn(false);
              router.replace("/platform/login");
            });
          }}
        >
          {translate("header.logout")}
        </button>
        <form onSubmit={(event) => void onCreate(event)}>
          <h2>{translate("platform.createCompany")}</h2>
          <label className={FIELD_LABEL_CLASS}>
            {translate("platform.companyName")}
            <input className={FIELD_CLASS} value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className={FIELD_LABEL_CLASS}>
            {translate("platform.logo")}
            <input className={FIELD_CLASS} value={logo} onChange={(event) => setLogo(event.target.value)} />
          </label>
          <label className={FIELD_LABEL_CLASS}>
            {translate("platform.description")}
            <input className={FIELD_CLASS} value={description} onChange={(event) => setDescription(event.target.value)} />
          </label>
          <label className={FIELD_LABEL_CLASS}>
            {translate("platform.superAdminName")}
            <input
              className={FIELD_CLASS}
              value={superAdminName}
              onChange={(event) => setSuperAdminName(event.target.value)}
            />
          </label>
          <label className={FIELD_LABEL_CLASS}>
            {translate("platform.superAdminPic")}
            <input
              className={FIELD_CLASS}
              value={superAdminPic}
              onChange={(event) => setSuperAdminPic(event.target.value)}
            />
          </label>
          {error ? <p className="auth-error">{error}</p> : null}
          <ButtonPrimary type="submit" loading={loading}>
            {translate("platform.createCompany")}
          </ButtonPrimary>
        </form>
        {credentials ? (
          <p>
            {translate("platform.created")} <strong>{credentials}</strong>
          </p>
        ) : null}
        <h2>{translate("platform.companies")}</h2>
        {companies.length === 0 ? <p>{translate("platform.noCompanies")}</p> : null}
        <ul className="employee-list">
          {companies.map((company) => (
            <li key={company.id}>
              <strong>
                {company.code} · {company.name}
              </strong>
              <span>
                {translate("platform.employees")}: {company.employee_count}
              </span>
              {company.employee_count === 0 ? (
                <button
                  className="chip-btn"
                  type="button"
                  onClick={() => {
                    const adminName = window.prompt(translate("platform.superAdminName")) || "";
                    if (!adminName) return;
                    void createCompanySuperAdmin(company.id, { super_admin_name: adminName }).then((created) => {
                      setCredentials(
                        `${created.credentials.company_code} / ${created.credentials.employee_id} / ${created.credentials.temporary_password}`,
                      );
                      return refreshCompanies();
                    });
                  }}
                >
                  {translate("platform.createSuperAdmin")}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
