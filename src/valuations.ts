import type { Valuation } from "./analytics.ts";

export function readValuations(data: unknown): Valuation[] {
  const key = "balancesWithoutIdeco";
  const rows: unknown = data !== null && typeof data === "object" && Object.hasOwn(data, key)
    ? (data as Record<string, unknown>)[key] : undefined;
  if (!Array.isArray(rows)) {
    throw new Error("iDeCoを除いた評価額を取得できませんでした。");
  }

  const dates = new Set<string>();
  const points = rows.map((row: unknown): Valuation => {
    if (!Array.isArray(row) || row.length !== 2) throw new Error(`${key} の行形式を確認してください。`);
    const [timestamp, yen] = row;
    if (!Number.isSafeInteger(timestamp) || timestamp < 1e12 || timestamp >= 1e13) {
      throw new Error("評価日のタイムスタンプが不正です。");
    }
    if (yen !== null && !Number.isSafeInteger(yen)) throw new Error("評価額が円単位の整数ではありません。");
    // The timestamp labels the Japanese calendar day, not the intraday valuation cutoff.
    const date = new Date(timestamp + 9 * 3600_000).toISOString().slice(0, 10);
    if (dates.has(date)) throw new Error("同じ評価日のデータが複数あります。");
    dates.add(date);
    return { date, yen };
  });
  return points.sort((a, b) => a.date.localeCompare(b.date));
}
