import apiClient from "@common/services/apiClient";
import type { Page } from "@common/types/pagination";
import type { DaemonPolicies, LogFilters, Meta, PolicyEdits, Row } from "../types";

const BASE = "/api/log";

export async function getLogMeta(): Promise<Meta> {
  return (await apiClient.get<Meta>(`${BASE}/logs/meta`)).data;
}

export async function getTableMeta(): Promise<Meta> {
  return (await apiClient.get<Meta>(`${BASE}/tables/meta`)).data;
}

export async function listLogs(table: string, f: LogFilters, cursor?: string, snapshotIdx?: number, size = 50): Promise<Page<Row>> {
  const res = await apiClient.get<Page<Row>>(`${BASE}/logs/${table}`, { params: { ...f, cursor, snapshot_idx: snapshotIdx, size } });
  return res.data;
}

/** filters: q(글자 칸 부분 일치) + 숫자 칸 일치 조건(예 vender, enable) */
export async function listRows(
  table: string,
  filters: Record<string, string | number | undefined>,
  cursor?: string,
  snapshotIdx?: number,
  size = 50,
): Promise<Page<Row>> {
  const res = await apiClient.get<Page<Row>>(`${BASE}/tables/${table}`, { params: { ...filters, cursor, snapshot_idx: snapshotIdx, size } });
  return res.data;
}

/** group 은 표의 묶음 — 경로가 권한을 가른다 (policies: 정책 변경, rulesets: 룰셋 변경) */
const path = (group: "policy" | "ruleset", table: string) => `${BASE}/${group === "policy" ? "policies" : "rulesets"}/${table}`;

export async function createRow(group: "policy" | "ruleset", table: string, body: Record<string, unknown>): Promise<Row> {
  return (await apiClient.post<Row>(path(group, table), body)).data;
}

export async function updateRow(group: "policy" | "ruleset", table: string, id: number, body: Record<string, unknown>): Promise<Row> {
  return (await apiClient.put<Row>(`${path(group, table)}/${id}`, body)).data;
}

export async function deleteRow(group: "policy" | "ruleset", table: string, id: number): Promise<void> {
  await apiClient.delete(`${path(group, table)}/${id}`);
}

export async function listDaemonPolicies(): Promise<DaemonPolicies> {
  return (await apiClient.get(`${BASE}/daemon-policies`)).data;
}

export async function updateDaemonPolicies(changes: PolicyEdits): Promise<DaemonPolicies> {
  return (await apiClient.put(`${BASE}/daemon-policies`, { changes })).data;
}
