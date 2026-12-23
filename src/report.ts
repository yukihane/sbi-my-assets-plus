import type { Point } from "./analytics.ts";

export const statusText = {
  ok: "集計済み", "no-history": "履歴不足", "missing-value": "評価額欠測", unclassified: "未分類"
};

export function netDeposits({ deposits, withdrawals }: Point) {
  return deposits !== null && withdrawals !== null ? deposits - withdrawals : null;
}

export function dailyCsv(points: readonly Point[]) {
  const headers = [
    "評価日", "資産評価額", "入出金を除いた資産額", "入出金調整後の基準額", "累積運用損益",
    "累計外部入金", "累計外部出金", "累計純入金", "暫定資産額（分類済みの入出金のみ）", "状態"
  ];
  // Only validated ISO dates, integer amounts and fixed labels. Null amounts become empty cells.
  const rows = points.map(p => [
    p.date, p.value, p.adjustedValue, p.baseline, p.profit,
    p.deposits, p.withdrawals, netDeposits(p), p.provisionalAdjustedValue, statusText[p.status]
  ].join(","));
  return "\uFEFF" + [headers.join(","), ...rows].join("\r\n") + "\r\n";
}
