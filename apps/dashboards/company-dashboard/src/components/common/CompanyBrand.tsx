type Props = {
  name: string;
  logo?: string | null;
};

function companyInitial(name: string) {
  const trimmed = name.trim();
  return trimmed ? Array.from(trimmed)[0] : "";
}

export function CompanyBrand({ name, logo }: Props) {
  const src = logo?.trim();
  const initial = companyInitial(name);

  return (
    <div className="company-brand">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="company-brand-logo" src={src} alt="" />
      ) : (
        <span className="brand-mark" aria-hidden="true">
          {initial}
        </span>
      )}
      <strong className="company-brand-name">{name}</strong>
    </div>
  );
}
