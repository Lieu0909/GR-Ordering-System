type Props = {
  active: number;
  inactive: number;
  suspended: number;
  labels: { active: string; inactive: string; suspended: string };
};

export function RingChart({ active, inactive, suspended, labels }: Props) {
  const total = Math.max(active + inactive + suspended, 1);
  const activePct = (active / total) * 100;
  const inactivePct = (inactive / total) * 100;
  const suspendedPct = (suspended / total) * 100;
  const gradient = `conic-gradient(
    var(--success-color) 0 ${activePct}%,
    var(--warning-color) ${activePct}% ${activePct + inactivePct}%,
    var(--error-color) ${activePct + inactivePct}% ${activePct + inactivePct + suspendedPct}%
  )`;

  return (
    <div className="ring-chart-wrap">
      <div className="ring-chart" style={{ background: gradient }} aria-hidden="true">
        <div className="ring-chart-hole">
          <strong>{active + inactive + suspended}</strong>
        </div>
      </div>
      <ul className="ring-legend">
        <li>
          <span className="dot dot-active" /> {labels.active}: {active}
        </li>
        <li>
          <span className="dot dot-inactive" /> {labels.inactive}: {inactive}
        </li>
        {suspended > 0 ? (
          <li>
            <span className="dot dot-suspended" /> {labels.suspended}: {suspended}
          </li>
        ) : null}
      </ul>
    </div>
  );
}
