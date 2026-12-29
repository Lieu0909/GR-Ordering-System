import { colorPalette, dishScenes } from "@/styles/colorPalette";

const DISH = colorPalette.light;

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

  const scene = dishScenes[image as keyof typeof dishScenes] ?? dishScenes["soy-chicken"];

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
          <rect x="130" y="42" width="60" height="28" rx="10" fill={DISH["dish-highlight-color"]} opacity="0.35" />
          <rect x="196" y="78" width="28" height="16" rx="8" fill={scene.dark} />
          {image === "lemon-tea" ? <circle cx="160" cy="108" r="16" fill={DISH["dish-lemon-color"]} /> : null}
        </>
      ) : scene.kind === "noodle" ? (
        <>
          <ellipse cx="160" cy="128" rx="118" ry="52" fill={DISH["dish-plate-color"]} />
          <ellipse cx="160" cy="118" rx="96" ry="40" fill={scene.mid} />
          <path d="M78 118c28-36 136-36 164 0" fill="none" stroke={scene.dark} strokeWidth="8" />
          <path d="M88 130c30-28 114-28 144 0" fill="none" stroke={DISH["dish-highlight-color"]} strokeWidth="7" opacity="0.55" />
          <circle cx="132" cy="112" r="14" fill={DISH["dish-plate-color"]} />
          <circle cx="176" cy="108" r="14" fill={DISH["dish-plate-color"]} />
        </>
      ) : scene.kind === "rice" ? (
        <>
          <ellipse cx="160" cy="132" rx="120" ry="50" fill={DISH["dish-rice-plate-color"]} />
          <ellipse cx="160" cy="118" rx="88" ry="36" fill={scene.mid} />
          <ellipse cx="160" cy="108" rx="54" ry="22" fill={DISH["dish-highlight-color"]} opacity="0.35" />
        </>
      ) : (
        <>
          <ellipse cx="160" cy="128" rx="124" ry="54" fill={scene.mid} />
          <ellipse cx="132" cy="108" rx="36" ry="22" fill={DISH["dish-highlight-color"]} opacity="0.22" />
          <path d="M214 96c28 8 42 34 28 52" fill="none" stroke={scene.dark} strokeWidth="14" strokeLinecap="round" />
          <ellipse cx="168" cy="136" rx="70" ry="22" fill={scene.dark} opacity="0.25" />
        </>
      )}
    </svg>
  );
}
