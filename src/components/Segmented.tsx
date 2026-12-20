import { useThemeStore } from "@common/stores/themeStore";

/** 붙은 단추 묶음에서 하나 고르기 (높이 32 · 검색 줄 칸과 같은 높이). 고른 칸은 연한 파랑. */
export function Segmented<V extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
  height = 32,
  itemWidth,
}: {
  options: { value: V; label: string }[];
  value: V;
  onChange: (v: V) => void;
  ariaLabel: string;
  height?: number;
  itemWidth?: number;
}) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  return (
    <div role="group" aria-label={ariaLabel} style={{ display: "inline-flex", flexShrink: 0, height, border: `1px solid ${c.borderStrong}`, borderRadius: theme.radius.md, overflow: "hidden", boxSizing: "border-box" }}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            style={{
              width: itemWidth,
              padding: itemWidth ? 0 : "0 12px",
              border: "none",
              borderLeft: i > 0 ? `1px solid ${c.borderStrong}` : "none",
              background: on ? c.primarySoft : c.surface,
              color: on ? c.primarySoftText : c.textSecondary,
              fontWeight: 500,
              fontSize: theme.fontSize.base,
              fontFamily: theme.fontFamily,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
