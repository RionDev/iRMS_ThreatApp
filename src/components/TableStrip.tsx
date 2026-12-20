import { useThemeStore } from "@common/stores/themeStore";
import type { ReactNode } from "react";
import { MONO } from "./cells";

/**
 * 표 카드 안 검색 줄 아래 띠(40px) — 보고 있는 표 이름(`photon-db.<표>`)을 늘 보여 주고,
 * 겹치면 안 되는 칸 · 표의 주의 사항을 같이 적는다.
 */
export function TableStrip({ name, unique, children }: { name: string; unique?: string[]; children?: ReactNode }) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  return (
    <div
      data-guide="table-name"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "16px",
        height: "40px",
        padding: "0 16px",
        boxSizing: "border-box",
        flexShrink: 0,
        borderBottom: `1px solid ${c.border}`,
        background: c.tableHead,
        fontSize: theme.fontSize.sm,
        color: c.textSecondary,
        whiteSpace: "nowrap",
        overflow: "hidden",
      }}
    >
      <span style={{ ...MONO, color: c.text }}>photon-db.{name}</span>
      {unique && unique.length > 0 && (
        <span>
          <span style={{ color: c.textMuted }}>겹치면 안 되는 칸</span> <span style={{ ...MONO, color: c.text }}>{unique.join(" + ")}</span>
        </span>
      )}
      {children}
    </div>
  );
}
