import { describe, expect, it } from "vitest";
import { periodFrom, today } from "./period";

describe("periodFrom", () => {
  const today = new Date(2026, 11, 19);
  it("7일은 BE 기본이라 보내지 않는다", () => expect(periodFrom(7, today)).toBeUndefined());
  it("30일은 오늘 포함 30일", () => expect(periodFrom(30, today)).toBe("2026-11-20"));
  it("90일은 달을 넘겨 센다", () => expect(periodFrom(90, today)).toBe("2026-09-21"));
});

describe("기간 지정 칸 채우기", () => {
  const now = new Date(2026, 11, 19);
  it("7일도 날짜로 받을 수 있다", () => expect(periodFrom(7, now, true)).toBe("2026-12-13"));
  it("오늘", () => expect(today(now)).toBe("2026-12-19"));
});
