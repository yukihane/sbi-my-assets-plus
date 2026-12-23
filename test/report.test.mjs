import test from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../src/analytics.ts";
import { csvRows } from "../src/csv.ts";
import { dailyCsv } from "../src/report.ts";

const history = [
  { date: "2026-01-03", yen: 100000 },
  { date: "2026-01-10", yen: 89000 },
  { date: "2026-01-12", yen: null },
  { date: "2026-01-17", yen: 92000 }
];
const coverage = { start: "2026-01-03", end: "2026-01-17" };

test("CSVは評価日ごとに累計と損益を円単位で保存し、0円・負数・欠測を区別する", () => {
  const { points } = analyze(history, [
    { date: "2026-01-04", yen: 5000, kind: "deposit" },
    { date: "2026-01-06", yen: 15000, kind: "withdrawal" }
  ], coverage);
  const csv = dailyCsv(points);
  assert.ok(csv.startsWith("\uFEFF評価日,"));
  assert.equal(csv.split("\r\n").length, 6);
  assert.deepEqual(csvRows(csv), [
    ["評価日", "資産評価額", "入出金を除いた資産額", "入出金調整後の基準額", "累積運用損益",
      "累計外部入金", "累計外部出金", "累計純入金", "暫定資産額（分類済みの入出金のみ）", "状態"],
    ["2026-01-03", "100000", "100000", "100000", "0", "0", "0", "0", "", "集計済み"],
    ["2026-01-10", "89000", "99000", "90000", "-1000", "5000", "15000", "-10000", "", "集計済み"],
    ["2026-01-12", "", "", "90000", "", "5000", "15000", "-10000", "", "評価額欠測"],
    ["2026-01-17", "92000", "102000", "90000", "2000", "5000", "15000", "-10000", "", "集計済み"]
  ]);
});

test("CSVは未分類時の暫定資産額を別列に出し、履歴不足なら評価額だけを残す", () => {
  const { points } = analyze(history, [
    { date: "2026-01-05", yen: 1000, kind: "deposit" },
    { date: "2026-01-06", yen: 2000, kind: "unknown" }
  ], { ...coverage, end: "2026-01-12" });
  const rows = csvRows(dailyCsv(points));
  assert.deepEqual(rows[2], ["2026-01-10", "89000", "", "", "", "", "", "", "88000", "未分類"]);
  assert.deepEqual(rows[4], ["2026-01-17", "92000", "", "", "", "", "", "", "", "履歴不足"]);
});
