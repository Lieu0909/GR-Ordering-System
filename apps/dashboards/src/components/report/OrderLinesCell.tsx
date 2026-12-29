"use client";

import { useApp } from "@/context/AppContext";
import type { ReportOrderLine } from "@/types";
import { REPORT_PREVIEW_LINES, flattenOrderLines } from "@/utils/orderLines";

type Props = {
  lines: ReportOrderLine[];
  expanded: boolean;
  onToggle: () => void;
};

export function OrderLinesCell({ lines, expanded, onToggle }: Props) {
  const { locale, translate } = useApp();
  const flat = flattenOrderLines(lines, locale);
  const canExpand = flat.length > REPORT_PREVIEW_LINES;
  const visible = canExpand && !expanded ? flat.slice(0, REPORT_PREVIEW_LINES) : flat;
  const hiddenCount = flat.length - REPORT_PREVIEW_LINES;

  return (
    <div className="order-lines">
      <ul>
        {visible.map((line, index) => (
          <li key={`${line.text}-${index}`} className={line.kind === "detail" ? "is-detail" : ""}>
            <span>{line.kind === "detail" ? line.text.replace(/^•\s*/, "") : line.text}</span>
          </li>
        ))}
      </ul>
      {canExpand ? (
        <button className="order-lines-toggle" type="button" onClick={onToggle} aria-expanded={expanded}>
          {expanded
            ? `${translate("report.showLess")} ▴`
            : `${translate("report.moreLines", { count: hiddenCount })} ▾`}
        </button>
      ) : null}
    </div>
  );
}
