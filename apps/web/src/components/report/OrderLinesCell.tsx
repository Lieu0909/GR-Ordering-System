"use client";

import type { ReportOrderLine } from "@/types";
import { collapsedOrderSummary, formatOrderLine } from "@/utils/orderLines";

type Props = {
  lines: ReportOrderLine[];
  expanded: boolean;
  onToggle: () => void;
};

export function OrderLinesCell({ lines, expanded, onToggle }: Props) {
  return (
    <div className="order-lines">
      <button className="order-lines-toggle" type="button" onClick={onToggle} aria-expanded={expanded}>
        {expanded ? "▴" : `${collapsedOrderSummary(lines)} ▾`}
      </button>
      {expanded ? (
        <ul>
          {lines.map((line, index) => (
            <li key={`${line.name}-${index}`}>
              <span>{formatOrderLine(line.name, line.quantity)}</span>
              {line.options.map((option) => (
                <small key={option}>- {option}</small>
              ))}
              {line.remarks.trim() ? <small>- {line.remarks}</small> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
