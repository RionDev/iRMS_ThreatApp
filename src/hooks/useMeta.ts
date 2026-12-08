import { useEffect, useState } from "react";
import { getLogMeta, getTableMeta } from "../services/logService";
import type { Meta } from "../types";
import { loadFailText } from "../utils/error";

const cache: Partial<Record<"log" | "rule", Promise<Meta>>> = {};

/** 표 정의 · lookup. 묶음(로그 / 정책 · 룰셋)마다 한 번만 받는다. 실패하면 다음 화면에서 다시 받는다. */
export function useMeta(group: "log" | "rule") {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    const p = (cache[group] ??= group === "log" ? getLogMeta() : getTableMeta());
    p.then(
      (m) => alive && setMeta(m),
      (e: unknown) => {
        delete cache[group];
        if (alive) setError(loadFailText(e));
      },
    );
    return () => {
      alive = false;
    };
  }, [group]);
  return { meta, error };
}
