/** 로그 기간 단추 — 최근 N일(오늘 포함) 또는 기간 지정. 7일은 BE 기본과 같아 시작일을 보내지 않는다. */
export type Period = 7 | 30 | 90 | "custom";

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** 오늘 (YYYY-MM-DD) */
export function today(now: Date = new Date()): string {
  return ymd(now);
}

/**
 * 최근 days 일의 시작일(YYYY-MM-DD). BE 와 같이 오늘을 포함한다(7일 = 오늘 - 6일).
 * 7일은 BE 기본이라 보내지 않는다(undefined) — 날짜 칸을 채울 때만 always 로 받는다.
 */
export function periodFrom(days: 7 | 30 | 90, now: Date = new Date(), always = false): string | undefined {
  if (days === 7 && !always) return undefined;
  return ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1)));
}
