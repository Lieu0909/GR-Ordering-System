export function NavIcon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    pos: "M4 7h16v10H4zM8 7V5h8v2",
    list: "M5 7h14M5 12h14M5 17h14",
    report: "M6 18V9m6 9V5m6 13v-7",
    menu: "M5 6h14v12H5zM8 10h8M8 14h5",
    settings: "M12 8.5A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 0 0 12 8.5zM12 3v2m0 14v2M3 12h2m14 0h2",
    sliders: "M5 8h14M5 16h14M9 8v0M15 16v0",
    dashboard: "M4 13h7V4H4zm9 7h7V4h-7zM4 20h7v-5H4z",
    more: "M6 12h.01M12 12h.01M18 12h.01",
  };

  return (
    <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name] ?? paths.pos} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
