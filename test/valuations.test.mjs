import assert from "node:assert/strict";
import test from "node:test";
import { readValuations } from "../src/valuations.ts";
import { analyze } from "../src/analytics.ts";

const first = Date.parse("2040-01-01T00:00:00+09:00");
const second = first + 7 * 86400_000;

test("評価日を日本時間で整列し、ゼロ円と欠測を区別する", () => {
  const history = readValuations({
    balancesWithoutIdeco: [[second, null], [first, 0]]
  });
  assert.deepEqual(history, [{ date: "2040-01-01", yen: 0 }, { date: "2040-01-08", yen: null }]);
  assert.ok(analyze(history, [], null).points.every(p => p.profit === null && p.status === "no-history"));
});

test("iDeCoを除き預り金を含む系列だけを使用する", () => {
  const data = {
    balances: [[first, 9000]], balancesWithoutDeposit: [[first, 7000]],
    balancesWithoutIdeco: [[first, 6000]], balancesWithoutDepositAndIdeco: [[first, 4000]]
  };
  assert.equal(readValuations(data)[0].yen, 6000);
  delete data.balancesWithoutIdeco;
  assert.throws(() => readValuations(data), /iDeCoを除いた評価額/);
});

test("スキーマ変更、秒単位の時刻、不正金額、重複日は受け付けない", () => {
  for (const data of [null, {}, { balances: [] },
    { balancesWithoutIdeco: [[first]] }, { balancesWithoutIdeco: [[first / 1000, 123]] },
    { balancesWithoutIdeco: [[first, "123"]] }, { balancesWithoutIdeco: [[first, 0], [first + 1, 0]] }]) {
    assert.throws(() => readValuations(data));
  }
  assert.deepEqual(readValuations({ balancesWithoutIdeco: [] }), []);
});
