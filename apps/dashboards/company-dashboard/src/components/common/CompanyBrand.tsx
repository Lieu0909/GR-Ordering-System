type Props = {
  name: string;
  logo?: string | null;
};

export function CompanyBrand({ name, logo }: Props) {
  const src = logo?.trim();

  return (
    <div className="company-brand">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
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
