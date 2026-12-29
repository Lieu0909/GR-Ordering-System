type Props = {
  name: string;
  logo?: string | null;
};

export function CompanyBrand({ name, logo }: Props) {
  const src = logo?.trim();

  return (
    <div className="company-brand">
      {src ? (
        <img className="company-brand-logo" src={src} alt="" />
      ) : (
        <span className="brand-mark" aria-hidden="true">
          鸡
        </span>
      )}
      <strong className="company-brand-name">{name}</strong>
    </div>
  );
}
