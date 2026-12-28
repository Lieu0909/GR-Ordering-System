const SCENES: Record<string, { bg: string; mid: string; dark: string; kind: "chicken" | "noodle" | "rice" | "drink" }> = {
  "soy-chicken": { bg: "#8a3b12", mid: "#d97706", dark: "#431407", kind: "chicken" },
  "white-chicken": { bg: "#d6c2a8", mid: "#f5efe6", dark: "#a8a29e", kind: "chicken" },
  "roast-chicken": { bg: "#9a3412", mid: "#ea580c", dark: "#431407", kind: "chicken" },
  "chicken-wing": { bg: "#7c2d12", mid: "#c2410c", dark: "#431407", kind: "chicken" },
  "chicken-feet": { bg: "#a16207", mid: "#eab308", dark: "#713f12", kind: "chicken" },
  "wanton-dry": { bg: "#854d0e", mid: "#facc15", dark: "#422006", kind: "noodle" },
  "wanton-soup": { bg: "#b45309", mid: "#fde68a", dark: "#78350f", kind: "noodle" },
  "wanton-bowl": { bg: "#c2410c", mid: "#fdba74", dark: "#7c2d12", kind: "noodle" },
  "chicken-rice": { bg: "#a16207", mid: "#fde047", dark: "#713f12", kind: "rice" },
  "steamed-rice": { bg: "#cbd5e1", mid: "#f8fafc", dark: "#64748b", kind: "rice" },
  "soy-rice": { bg: "#92400e", mid: "#f59e0b", dark: "#451a03", kind: "rice" },
  "lemon-tea": { bg: "#3f6212", mid: "#facc15", dark: "#1a2e05", kind: "drink" },
  "hot-tea": { bg: "#7c2d12", mid: "#fdba74", dark: "#431407", kind: "drink" },
  "iced-tea": { bg: "#0c4a6e", mid: "#7dd3fc", dark: "#082f49", kind: "drink" },
};

export function DishVisual({
  image,
  imageUrl,
  label,
}: {
  image: string;
  imageUrl?: string;
  label: string;
}) {
  const uploaded = imageUrl || (image.startsWith("data:image/") || image.startsWith("blob:") || /^https?:\/\//.test(image) ? image : "");
  if (uploaded) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img className="dish-visual" src={uploaded} alt={label} />
    );
  }

  const scene = SCENES[image] ?? SCENES["soy-chicken"];

  return (
    <svg
      className="dish-visual"
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
    >
      <rect width="320" height="200" fill={scene.bg} />
      <ellipse cx="160" cy="210" rx="180" ry="70" fill={scene.dark} opacity="0.28" />
      {scene.kind === "drink" ? (
        <>
          <rect x="118" y="28" width="84" height="144" rx="18" fill={scene.mid} />
          <rect x="130" y="42" width="60" height="28" rx="10" fill="#fff" opacity="0.35" />
          <rect x="196" y="78" width="28" height="16" rx="8" fill={scene.dark} />
          {image === "lemon-tea" ? <circle cx="160" cy="108" r="16" fill="#fde047" /> : null}
        </>
      ) : scene.kind === "noodle" ? (
        <>
          <ellipse cx="160" cy="128" rx="118" ry="52" fill="#fff7ed" />
          <ellipse cx="160" cy="118" rx="96" ry="40" fill={scene.mid} />
          <path d="M78 118c28-36 136-36 164 0" fill="none" stroke={scene.dark} strokeWidth="8" />
          <path d="M88 130c30-28 114-28 144 0" fill="none" stroke="#fff" strokeWidth="7" opacity="0.55" />
          <circle cx="132" cy="112" r="14" fill="#fff7ed" />
          <circle cx="176" cy="108" r="14" fill="#fff7ed" />
        </>
      ) : scene.kind === "rice" ? (
        <>
          <ellipse cx="160" cy="132" rx="120" ry="50" fill="#fffbeb" />
          <ellipse cx="160" cy="118" rx="88" ry="36" fill={scene.mid} />
          <ellipse cx="160" cy="108" rx="54" ry="22" fill="#fff" opacity="0.35" />
        </>
      ) : (
        <>
          <ellipse cx="160" cy="128" rx="124" ry="54" fill={scene.mid} />
          <ellipse cx="132" cy="108" rx="36" ry="22" fill="#fff" opacity="0.22" />
          <path d="M214 96c28 8 42 34 28 52" fill="none" stroke={scene.dark} strokeWidth="14" strokeLinecap="round" />
          <ellipse cx="168" cy="136" rx="70" ry="22" fill={scene.dark} opacity="0.25" />
        </>
      )}
    </svg>
  );
}
