const PALETTES: Record<string, [string, string, string]> = {
  "soy-chicken": ["#f6d7a8", "#c2410c", "#7c2d12"],
  "white-chicken": ["#f8efe2", "#e7e5e4", "#a8a29e"],
  "roast-chicken": ["#f3c98b", "#b45309", "#7c2d12"],
  "chicken-wing": ["#f5d0a9", "#c2410c", "#9a3412"],
  "chicken-feet": ["#fde68a", "#d97706", "#92400e"],
  "wanton-dry": ["#fde68a", "#ca8a04", "#854d0e"],
  "wanton-soup": ["#fef3c7", "#f59e0b", "#b45309"],
  "wanton-bowl": ["#ffedd5", "#fb923c", "#c2410c"],
  "chicken-rice": ["#fef9c3", "#eab308", "#a16207"],
  "steamed-rice": ["#f8fafc", "#e2e8f0", "#94a3b8"],
  "soy-rice": ["#fde68a", "#b45309", "#7c2d12"],
  "lemon-tea": ["#fef08a", "#84cc16", "#3f6212"],
  "hot-tea": ["#fed7aa", "#c2410c", "#7c2d12"],
  "iced-tea": ["#bae6fd", "#0284c7", "#0c4a6e"],
};

function Plate({ fill }: { fill: string }) {
  return (
    <>
      <ellipse cx="80" cy="86" rx="48" ry="14" fill="#000" opacity="0.08" />
      <ellipse cx="80" cy="78" rx="46" ry="16" fill="#fff" />
      <ellipse cx="80" cy="76" rx="38" ry="12" fill={fill} opacity="0.35" />
    </>
  );
}

export function DishVisual({ image, label }: { image: string; label: string }) {
  const [base, mid, dark] = PALETTES[image] ?? ["#fed7aa", "#fb923c", "#9a3412"];
  const drink = image.includes("tea");
  const noodle = image.includes("wanton");
  const rice = image.includes("rice");

  return (
    <svg className="dish-visual" viewBox="0 0 160 120" role="img" aria-label={label}>
      <rect width="160" height="120" rx="18" fill={base} />
      {drink ? (
        <>
          <rect x="58" y="24" width="44" height="70" rx="12" fill={mid} />
          <rect x="64" y="32" width="32" height="16" rx="6" fill="#fff" opacity="0.4" />
          <rect x="98" y="48" width="18" height="10" rx="5" fill={dark} />
          {image === "lemon-tea" ? <circle cx="80" cy="62" r="8" fill="#fde047" /> : null}
        </>
      ) : (
        <>
          <Plate fill={mid} />
          {noodle ? (
            <>
              <path d="M48 70c10-18 54-18 64 0" fill="none" stroke={dark} strokeWidth="4" />
              <path d="M52 76c12-14 44-14 56 0" fill="none" stroke={mid} strokeWidth="4" />
              <circle cx="70" cy="68" r="7" fill="#fff7ed" />
              <circle cx="90" cy="66" r="7" fill="#fff7ed" />
            </>
          ) : rice ? (
            <>
              <ellipse cx="80" cy="68" rx="28" ry="16" fill="#fffbeb" />
              <ellipse cx="80" cy="64" rx="18" ry="10" fill={mid} />
            </>
          ) : (
            <>
              <ellipse cx="78" cy="64" rx="26" ry="16" fill={mid} />
              <ellipse cx="70" cy="58" rx="10" ry="7" fill="#fff" opacity="0.28" />
              <path d="M96 58c10 2 16 10 12 16" fill="none" stroke={dark} strokeWidth="5" strokeLinecap="round" />
            </>
          )}
        </>
      )}
    </svg>
  );
}
